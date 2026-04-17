import { useState } from 'react';

interface Props {
  domain?: string;
  name: string;
  size?: number;
  className?: string;
}

export default function CompanyLogo({ domain, name, size = 40, className = '' }: Props) {
  const [failed, setFailed] = useState(false);
  const initial = name.charAt(0).toUpperCase();
  const showFallback = !domain || failed;

  if (showFallback) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl bg-brand-gradient text-white shadow-card ${className}`}
        style={{ width: size, height: size }}
      >
        <span className="font-display text-lg font-bold" style={{ fontSize: size * 0.42 }}>
          {initial}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-xl border border-line bg-white shadow-sm ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={`https://logo.clearbit.com/${domain}?size=${size * 2}`}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain p-1.5"
      />
    </div>
  );
}
