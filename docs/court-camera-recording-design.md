# Court Camera Recording — System Design

**Goal:** a member books a court, plays, and afterwards can watch, trim and download video of
their session from their phone, without any staff involvement and without anyone having to
remember to press "record".

**Assumption on court type.** "Paddle tennis" means three different things depending on who's
asking — US paddle/POP tennis (50×20 ft), platform tennis (30×60 ft deck, 12 ft screens, played
outdoors in winter), and padel (20×10 m glass box). The software design is identical for all
three; only camera count, mounting and environmental spec change. Placement for each is in
§6. If you tell me which one, I'll collapse that section to a single recommendation.

---

## 1. The core design decision: record always, clip on demand

The obvious design — member presses "start recording", app records, member presses "stop" — is
the wrong one. It fails in the ways that matter:

- Nobody remembers to press start, and the best point of the day is always the unrecorded one.
- Start/stop is a failure surface: a dropped request means a lost session with no recovery.
- It makes "save the last 30 seconds" — the single most-used feature in every commercial court
  camera product — impossible.

**Instead: the camera records continuously to a local recorder, and the app only ever asks for a
time range.** Recording is a dumb, always-on background process. Everything the member does is
*clip extraction* against a rolling buffer.

This buys you:

- **Retroactive capture.** A courtside "save that point" button grabs the previous 30 seconds.
- **No lost sessions.** If the app, the internet or the cloud is down, footage is still on disk
  at the court; extraction just happens later.
- **Cheap bandwidth.** Only the clips a member actually asks for leave the property. A club
  with a 20 Mbps uplink can run this; continuous cloud upload of 8 camera streams cannot.
- **A short, defensible retention window.** Raw footage auto-expires off the buffer (§8).

The rolling buffer is the product. The app is a trimming UI on top of it.

---

## 2. Architecture

```
  COURT                          CLUBHOUSE                    CLOUD                   MEMBER
┌──────────┐   RTSP/PoE   ┌────────────────────┐   HTTPS   ┌──────────────┐        ┌─────────┐
│ Camera A ├─────────────►│  Recorder box      │  outbound │  API         │◄──────►│  PWA    │
│ Camera B ├─────────────►│  • segmenter       ├──────────►│  Postgres    │        │ (phone) │
└──────────┘              │  • 30-day buffer   │  poll/WS  │  Job queue   │        └────┬────┘
   PoE switch             │  • clip agent      │◄──────────┤  Object store │             │
                          └────────────────────┘  jobs     └──────┬───────┘             │
                                                          presigned URL ─────────────────┘
```

**Everything from the club is outbound-only.** No port forwarding, no inbound firewall rules, no
VPN for the club to maintain. The recorder box opens a persistent WebSocket (or long-polls) to
the cloud API and receives clip jobs over it. This is the difference between an install a club
manager can live with and one that needs an IT contractor on speed dial.

### 2.1 Edge: the recorder box

One small fanless PC in the clubhouse rack (Intel N100-class, 16 GB RAM, 2×8 TB HDD). Runs:

- **Segmenter** — one `ffmpeg` process per camera, pulling the main RTSP stream and writing
  fixed-length fragmented-MP4 segments with `-c copy` (no transcode, near-zero CPU):

  ```
  ffmpeg -rtsp_transport tcp -i rtsp://cam-1/main \
         -c copy -an -f segment -segment_time 2 -reset_timestamps 1 \
         -strftime 1 /var/buffer/court1-a/%Y%m%d/%H%M%S.mp4
  ```

  **Set the camera's GOP/keyframe interval equal to the segment length (2 s).** Then every
  segment starts on a keyframe, and extracting a clip is `concat` + `-c copy` — instant, no
  re-encode, no quality loss. Without keyframe-aligned segments you re-encode every clip and
  your CPU budget explodes. This is the one configuration detail that decides whether the whole
  system is cheap or expensive.

- **Janitor** — deletes segments older than the retention window, and enforces a disk high-water
  mark so the buffer degrades gracefully instead of filling the disk.

- **Clip agent** — receives a job `{camera, start, end, quality}`, concatenates the covering
  segments, trims, optionally transcodes down for mobile, uploads straight to object storage
  with a presigned PUT, and reports back. Frame-accurate trims re-encode only the first and last
  segment ("smart cut") and copy the middle.

- **Preview relay** — exposes each camera's *substream* (640×360, ~500 kbps) as low-latency HLS
  for the in-app live view. Never expose the main stream to the app.

`go2rtc` or Frigate can stand in for the segmenter and preview relay if you'd rather configure
than write; both handle RTSP restream, substreams and continuous recording. Frigate also gives
you motion/object detection free, which matters for §9.

### 2.2 Cloud

Deliberately small — it holds identity, bookings and clip metadata, and brokers jobs. It never
sees raw footage.

| Piece | Recommendation | Why |
|---|---|---|
| API | Node 22 + TypeScript (Fastify) | Same language as your existing site; one skillset |
| DB | Postgres (Neon/Supabase/RDS) | Bookings, clips, audit log |
| Object store | **Cloudflare R2** | **Zero egress fees.** Members downloading 1.5 GB sessions is the whole cost model; S3 egress at $0.09/GB would dominate the bill. R2 is S3-API compatible |
| Queue | Postgres table + `SKIP LOCKED`, or SQS | Job volume is tens per day; don't over-build |
| CDN / delivery | R2 public bucket + signed URLs | 15-minute TTL |
| Auth | Magic-link email, or SSO against the booking system | Members will not install an app or remember a password |
| Notify | Email + Web Push | "Your clip is ready" |

**Host the app as a PWA, not a native app.** Members will scan a QR code on the court fence and
expect video. An App Store download between them and the footage kills adoption. A PWA does
everything needed here — camera preview, download to Photos, push notifications, add-to-home-screen.

---

## 3. Data model

```sql
member       (id, email, name, status, consent_at, consent_version)
court        (id, name, kind)                      -- kind: platform | padel | paddle
camera       (id, court_id, position, rtsp_url, substream_url, online_at)
booking      (id, court_id, starts_at, ends_at, source, external_id)
booking_player (booking_id, member_id, role)       -- who may see this session's footage
session      (id, booking_id, court_id, starts_at, ends_at, state)
clip         (id, session_id, camera_id, requested_by, start_ts, end_ts,
              kind, quality, state, storage_key, bytes, duration_s,
              created_at, expires_at)
clip_share   (id, clip_id, token, expires_at, revoked_at)
access_log   (id, actor_id, clip_id, action, ip, at)   -- append-only
```

`booking_player` is the access-control spine: **a member can only request footage from a court,
during a window, on which they were a listed player.** Everything else falls out of that one
rule. Clip visibility defaults to all players on the booking, so doubles partners and opponents
all get the video without anyone re-sharing it.

Bookings sync from whatever the club already runs — CourtReserve, PlayByPoint, Skedda, Club
Automation — via their API or a nightly CSV/iCal pull. **Do not build a booking system.** If the
club has none, treat "tap in at the court" as the booking: a member scans the court QR, which
opens a 90-minute session claim on that court, and anyone else who scans within it joins.

---

## 4. API surface

```
POST /auth/magic-link                 { email }
GET  /me/sessions?from=&to=           → past + upcoming sessions for this member
GET  /sessions/:id                    → cameras, time bounds, existing clips
GET  /sessions/:id/preview.m3u8       → live substream HLS (only while session active)
POST /sessions/:id/clips              { cameraId, startTs, endTs, quality }  → 202 + clipId
POST /sessions/:id/clips/instant      { cameraId, lookbackSeconds: 30 }      → 202 + clipId
GET  /clips/:id                       → { state, progress, downloadUrl?, expiresAt }
POST /clips/:id/share                 → { url, expiresAt }     (revocable)
DELETE /clips/:id
GET  /clips/:id/download              → 302 to presigned URL, logged

# edge agent, mutual-TLS or device token
WS   /agent/:deviceId                 → job push, heartbeat, disk + camera health
```

Every clip request is validated against `booking_player` **and** clamped to the session window
plus a 5-minute grace at each end. A member cannot request footage of the group before them by
passing arbitrary timestamps — this is the obvious attack and it's a one-line server-side clamp.

---

## 5. Member experience

**On court.** A QR code on the fence post opens the PWA at today's session for that court. One
big button: **"Save last 30 seconds."** Tap it after a good point, keep playing. Optionally add
a physical weatherproof button courtside (Zigbee/LoRa to the recorder box) mapped to the same
action — far better than a phone in a pocket, and the feature people actually show their friends.

**After the match.** A push/email: *"Your Court 2 session is ready — 3 saved points."* The
session screen shows:

- a scrubbable timeline of the session, with saved points marked;
- **auto-detected rallies** as suggested clips (§9) — motion-gated, so the timeline isn't 90
  minutes of flat nothing;
- trim handles to pull any custom range;
- three export choices: **Highlight** (single point, 1080p, ~50 MB), **Full session** (720p,
  ~1.5 GB for 90 min), **Both angles side-by-side** (padel/platform, phase 2).

**Download and share.** Presigned URL straight from R2 to the phone, 15-minute TTL. Share links
are separate tokens with their own expiry and a revoke button, so a shared link can be killed
without deleting the clip.

**Latency expectation to set:** a 30-second highlight is ready in under a minute (copy-only, ~50 MB
upload). A full 90-minute session takes 10–20 minutes depending on the club's uplink — queue it,
notify when done, don't make anyone watch a spinner.

---

## 6. Camera placement

One camera per court is the budget answer and it is genuinely worse; the far baseline is tiny and
lobs leave frame. **Two cameras, one behind each baseline, is the right default** — it's what
every commercial padel system does, and it lets you switch or split-screen by which end play is at.

| Court type | Mount | Notes |
|---|---|---|
| **Padel** (20×10 m glass) | 3.5–4 m up on the back wall centre-line, one each end, tilted down ~20° | Mount *outside* the glass and above the mesh line if possible. Glass reflections and courtside floodlights are the enemy — a hood and off-centre placement beat any amount of software correction |
| **Platform tennis** (30×60 ft deck) | On the screen support posts at the deck corners, or centred above the screen at each end, ~3.5 m | The 12 ft screens will be in shot; accept it. Cold and snow are the real constraint — see §7 |
| **US paddle / POP** (50×20 ft) | Centred behind each baseline on the fence, 3.5–4 m | Simplest of the three |

Aim for the full court **plus ~2 m of run-off** in frame at the near end. Cover elevation with a
short test: mount a camera on a pole at the proposed height for one session and look at the
footage before running any cable.

---

## 7. Camera recommendation

### Non-negotiable spec

| Requirement | Target | Why it matters here |
|---|---|---|
| **Open RTSP / ONVIF** | Required | The whole design depends on pulling a raw stream. **This rules out Nest, Ring, Arlo, Blink and most consumer cloud cameras** — they only talk to their own app. Verify RTSP on the exact model, not the product line |
| **Frame rate** | ≥30 fps at working resolution | Fast ball, fast bodies. 30 fps at 4 MP beats 15 fps at 8 MP every time. Many "4K" cameras quietly drop to 15–25 fps at full res — check the fps-at-resolution row of the datasheet, not the headline |
| **Resolution** | 4 MP (2688×1520) | Enough to see the ball on a phone. 4K mostly buys you storage cost |
| **Lens** | ~2.8 mm / 105–110° horizontal | Whole court from one mount point. Varifocal (2.7–12 mm) is worth the premium — you will want to adjust framing after install |
| **PoE** | 802.3af | One cable for power and data. Do not run mains to a fence post |
| **Dual stream** | Main + substream | Substream feeds live preview; main feeds the buffer |
| **WDR** | ≥120 dB true WDR | Sunlit half / shaded half is the standard court lighting condition and it destroys cheap sensors |
| **Low light** | Usable colour at ~0.01 lux, or good IR | Evening play under floodlights |
| **Environmental** | IP66/67, IK08 | Outdoor, and paddles/balls hit things |
| **Temperature** | −30 °C with built-in heater **for platform tennis** | Platform tennis is a *winter* sport. Most cameras spec −30 °C but only heated models actually cold-start there. Skip this and you lose the season you most wanted to film |
| **Audio** | Prefer a model you can disable, or with no mic | See §8 — turn audio off |

### Tiers

**Recommended — Axis M2036-LE** (or M2035-LE), ~$300–400/camera.
Bullet, PoE, true WDR, built-in IR, ONVIF/RTSP, wide temperature range with heater, and Axis's
firmware and support lifecycle are genuinely better than the budget tier. For an outdoor
installation you're going to leave alone for five years, this is the one I'd put on courts —
especially platform tennis, where the cold-start behaviour is the differentiator.

**Value — Dahua IPC-HFW3441T-ZAS / Amcrest equivalent**, ~$150–250/camera.
4 MP, motorised varifocal (remote reframing without a ladder — worth a lot), 30 fps, real WDR,
solid RTSP. The pragmatic choice for a 4-court club. Use the Amcrest-badged OEM variants if
Dahua/Hikvision procurement is a policy problem for your club, which for some US clubs it is.

**Budget — Reolink RLC-811A / RLC-833A**, ~$100–150/camera.
Works, RTSP is open, PoE, IP66. Compromises: frame rate drops at full resolution, WDR is weaker,
and cold-weather performance is not in the same class. Fine for a covered or indoor court, fine
for a pilot. I would not put these on an unheated outdoor winter deck.

**Panoramic alternative — Axis M4327-P or a multi-sensor** (~$700–900).
Single mount point covering the full court, one cable, one stream to manage. Costs about what two
bullets cost, and dewarping eats some effective resolution, but the install is much simpler if
cabling to both ends is the expensive part. Worth pricing against the two-camera option once you
have a cabling quote.

### The build-vs-buy question, honestly

Turnkey sports-camera systems exist — **Pixellot Air**, **Veo Cam 3**, **Hudl Focus**, and the
camera products bundled with **Playtomic** — and many padel clubs run them. They give you AI
auto-framing, automatic highlight reels and a member app on day one.

Buy them if: you want this live next month, one or two courts, and you're content that the
vendor's app *is* the member experience.

Build this design if: you want it integrated with your own booking and membership, you don't want
a per-court monthly subscription forever, you want to own the footage and its retention policy,
and you want more than two courts. Rough five-year picture for **4 courts**:

| | Build | Turnkey |
|---|---|---|
| Hardware | 8 cameras ≈ $2,400, recorder box ≈ $700, PoE switch + enclosure ≈ $400 | ~$1,000–2,000/court |
| Install (cabling, low-voltage contractor) | $1,500–4,000 — **the biggest single line item, and the one to get quoted first** | Similar |
| Cloud running cost | ~$40–80/month (R2 storage + small VM; egress $0) | — |
| Subscription | $0 | ~$100–200/court/month = **$4,800–9,600/year** |
| Build effort | ~6–10 weeks to a solid v1 | None |

The subscription line is what decides it. Above two courts, building pays for itself inside the
first year; below that, buying is the rational choice.

---

## 8. Privacy, consent and retention — decide this before you buy a camera

This is the part that sinks club camera projects, and it's cheap to get right up front.

- **Record no audio.** Video in a semi-public club area is lightly regulated almost everywhere;
  *audio* recording of conversations can be a two-party-consent wiretap offence in a dozen US
  states, and is treated far more seriously under GDPR. There is no upside — nobody wants the
  audio of their own match. Disable the mic in camera firmware **and** pass `-an` in the
  segmenter so it can't come back through a firmware reset.

- **Signage at every court entrance and in the locker rooms**, naming the club as data
  controller and how to contact it. In the EU/UK this is a legal requirement, not a courtesy.

- **Consent at membership sign-up and for guests**, versioned (`consent_version` above) so you
  can show what someone agreed to and when. Guests sign at the desk or tap through on the QR flow.

- **An opt-out that actually works.** A member who doesn't want to be filmed needs a real option:
  courts without cameras, or a "cameras off for this booking" flag that disarms the segmenter for
  that window. Offer it, log it, honour it.

- **Retention.** Raw buffer: **30 days, hard-deleted** by the janitor. Saved clips: **90 days**,
  then expired via `expires_at` and an object-store lifecycle rule, with an email warning a week
  out. Short retention is both the privacy answer and the cost answer.

- **Access is per-booking, logged, append-only.** Staff admin access should be rare, named, and
  land in the same `access_log`. "Who watched this" must be answerable.

- **No face recognition, no biometrics, no player identification from video.** Illinois BIPA
  (and Texas CUBI, and GDPR Art. 9) turn this from a feature into a liability with statutory
  damages per person. Identify players from the *booking*, never from the footage.

- **Minors.** Junior programmes need parental consent and, realistically, footage that only the
  parent's account can reach.

- Get the club's insurer and, if you're in the EU/UK, whoever handles your GDPR obligations to
  read the retention and access policy before install. One afternoon, and it ends the argument at
  the board meeting permanently.

---

## 9. Phase 2 — the things worth building second

- **Automatic rally detection.** Motion energy per 2-second segment is enough to segment a match
  into rallies with no ML at all; Frigate's object detection on a Coral TPU makes it solid. Output:
  a session auto-split into ~60 clips of actual play, which makes the timeline usable and turns
  "find that point" from scrubbing into tapping.
- **Auto highlight reel.** Longest five rallies, concatenated, one tap to share. Cheap once you
  have rally detection, and the most-shared artefact the system will produce.
- **Dual-angle export** — side-by-side or auto-switched by which end the ball is at.
- **Scoreboard overlay** if the club runs a scoring app worth integrating.
- **Ball tracking / analytics.** Real work, real value for coaching, and the natural upsell to a
  coaching tier. Not v1.

---

## 10. Suggested rollout

| Phase | Scope | Outcome |
|---|---|---|
| **0 — Pilot, 2 weeks** | One camera, one court, recorder box, manual clip extraction over SSH | Proves framing, lighting, cold-weather behaviour and storage rate on *your* courts before you buy eight cameras. Do not skip this |
| **1 — MVP, 4–6 weeks** | Two cameras on one court, booking sync, PWA with session list + trim + download, "save last 30s" | A real member can get a real clip. Ship to a friendly group of members, not the whole club |
| **2 — Rollout, 3–4 weeks** | Remaining courts, courtside QR + physical button, push notifications, admin + health dashboard | All courts live |
| **3 — Delight** | Rally detection, auto highlights, dual angle | The features people join the club for |

Two things to do before writing any code: **get a cabling quote** (it's the largest and most
variable cost, and it can change the camera decision toward the single panoramic mount), and
**confirm which booking system the club runs and whether it has an API** (it determines the
access-control spine in §3, and if there's no API the QR tap-in flow becomes phase-1 scope
rather than a fallback).
