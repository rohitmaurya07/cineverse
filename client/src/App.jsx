import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { restoreSession } from './store/slices/authSlice';
import { fetchWatchlist } from './store/slices/watchlistSlice';
import { fetchHistory } from './store/slices/historySlice';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { TrendingPage } from './pages/TrendingPage';
import { SearchPage } from './pages/SearchPage';
import { DetailsPage } from './pages/DetailsPage';
import { WatchlistPage } from './pages/WatchlistPage';
import { HistoryPage } from './pages/HistoryPage';
import { ContinueWatchingPage } from './pages/ContinueWatchingPage';
import { WatchPage } from './pages/WatchPage';
import { AuthPage } from './pages/AuthPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      dispatch(fetchWatchlist());
      dispatch(fetchHistory());
    }
  }, [user, dispatch]);

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/movies" element={<CatalogPage mediaType="movie" />} />
          <Route path="/tv" element={<CatalogPage mediaType="tv" />} />
          <Route path="/trending" element={<TrendingPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/movie/:id" element={<DetailsPage mediaType="movie" />} />
          <Route path="/tv/:id" element={<DetailsPage mediaType="tv" />} />
          <Route path="/watch/movie/:id" element={<WatchPage mediaType="movie" />} />
          <Route path="/watch/tv/:id/:season/:episode" element={<WatchPage mediaType="tv" />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/continue-watching" element={<ContinueWatchingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
