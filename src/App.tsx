import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import PassphraseGate from './components/PassphraseGate';
import Dashboard from './pages/Dashboard';
import Investments from './pages/Investments';
import InvestmentDetail from './pages/InvestmentDetail';
import PortfolioPage from './pages/Portfolio';
import Ideas from './pages/Ideas';
import IdeaDetail from './pages/IdeaDetail';
import News from './pages/News';
import portfolioEnc from './data/portfolio.enc.json';
import ideasEnc from './data/ideas.enc.json';
import ratingsEnc from './data/ratings.enc.json';
import { decryptPayload, type EncPayload } from './lib/crypto';
import type { IdeaList, Portfolio, RatingList } from './types';
import { DataContext } from './state/DataContext';
import Arena from './pages/Arena';

const SESSION_KEY = 'tetherpoint.passphrase.v1';

export default function App() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [ideas, setIdeas] = useState<IdeaList | null>(null);
  const [ratings, setRatings] = useState<RatingList | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const tryDecrypt = async (pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const [p, i, r] = await Promise.all([
        decryptPayload<Portfolio>(portfolioEnc as EncPayload, pass),
        decryptPayload<IdeaList>(ideasEnc as EncPayload, pass),
        decryptPayload<RatingList>(ratingsEnc as EncPayload, pass),
      ]);
      setPortfolio(p);
      setIdeas(i);
      setRatings(r);
      sessionStorage.setItem(SESSION_KEY, pass);
    } catch {
      setError('That passphrase didn’t work. Try again.');
      setPortfolio(null);
      setIdeas(null);
      setRatings(null);
      sessionStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cached = sessionStorage.getItem(SESSION_KEY);
    if (cached) void tryDecrypt(cached);
  }, []);

  if (!portfolio || !ideas || !ratings) {
    return <PassphraseGate onSubmit={tryDecrypt} error={error} loading={loading} />;
  }

  return (
    <DataContext.Provider value={{ portfolio, ideas, ratings }}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="investments" element={<Investments />} />
          <Route path="investments/:slug" element={<InvestmentDetail />} />
          <Route path="portfolio" element={<PortfolioPage />} />
          <Route path="ideas" element={<Ideas />} />
          <Route path="ideas/:slug" element={<IdeaDetail />} />
          <Route path="arena" element={<Arena />} />
          <Route path="news" element={<News />} />
          <Route path="*" element={<Dashboard />} />
        </Route>
      </Routes>
    </DataContext.Provider>
  );
}
