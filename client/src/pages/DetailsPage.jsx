import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { MovieDetails } from '../components/MovieDetails';
import { TVShowDetails } from '../components/TVShowDetails';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';

export function DetailsPage({ mediaType }) {
  const { id } = useParams();

  const [details, setDetails] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [youtubeTrailerId, setYoutubeTrailerId] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadDetails() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest(`/api/media/${mediaType}/${id}`);
      setDetails(data);

      const firstValidSeason = (data.seasons || []).find((s) => s.season_number > 0)?.season_number || 1;
      setSelectedSeason(firstValidSeason);

      // Fetch Watchmode availability in parallel (graceful if not configured)
      apiRequest(`/api/media/${mediaType}/${id}/availability`)
        .then(setAvailability)
        .catch(() => setAvailability(null));

      // Fallback YouTube Data API trailer search if TMDB didn't return one
      const hasTmdbTrailer = (data.videos?.results || []).some(
        (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
      );
      if (!hasTmdbTrailer) {
        const title = data.title || data.name || '';
        const year = (data.release_date || data.first_air_date || '').slice(0, 4);
        apiRequest(
          `/api/media/${mediaType}/${id}/trailer?title=${encodeURIComponent(title)}&year=${year}`
        )
          .then((yt) => setYoutubeTrailerId(yt?.videoId || null))
          .catch(() => setYoutubeTrailerId(null));
      } else {
        setYoutubeTrailerId(null);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    window.scrollTo({ top: 0 });
    loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaType, id]);

  useEffect(() => {
    if (mediaType !== 'tv' || !details) return;
    let cancelled = false;
    setEpisodesLoading(true);

    apiRequest(`/api/media/tv/${id}/season/${selectedSeason}`)
      .then((data) => {
        if (!cancelled) setEpisodes(data.episodes || []);
      })
      .catch(() => {
        if (!cancelled) setEpisodes([]);
      })
      .finally(() => {
        if (!cancelled) setEpisodesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mediaType, id, selectedSeason, details]);

  if (loading) return <LoadingSkeleton variant="details" />;
  if (error) return <ErrorState title="Could not load title details" message={error} onRetry={loadDetails} />;
  if (!details) return null;

  if (mediaType === 'tv') {
    return (
      <TVShowDetails
        details={details}
        availability={availability}
        youtubeTrailerId={youtubeTrailerId}
        selectedSeason={selectedSeason}
        onSelectSeason={setSelectedSeason}
        episodes={episodes}
        episodesLoading={episodesLoading}
      />
    );
  }

  return (
    <MovieDetails
      details={details}
      availability={availability}
      youtubeTrailerId={youtubeTrailerId}
    />
  );
}
