import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, ChevronRight, Server } from 'lucide-react';
import { apiRequest } from '../services/api';
import { savePlaybackProgress } from '../store/slices/historySlice';
import { VideoPlayer } from '../components/VideoPlayer';
import { EpisodeCard } from '../components/EpisodeCard';
import { SeasonSelector } from '../components/SeasonSelector';
import { ErrorState } from '../components/ErrorState';
import { getMediaTitle, getReleaseYear } from '../utils/tmdb';

export function WatchPage({ mediaType }) {
  const { id, season, episode } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const preferredAudioLanguage = useSelector((state) => state.auth.preferredAudioLanguage);
  const historyItems = useSelector((state) => state.history.items);

  const seasonNum = mediaType === 'tv' ? Math.max(1, Number(season) || 1) : null;
  const episodeNum = mediaType === 'tv' ? Math.max(1, Number(episode) || 1) : null;

  const [details, setDetails] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('vidnest');
  const [bundle, setBundle] = useState(null);
  const [activeSubtitleUrl, setActiveSubtitleUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const savedEntry = historyItems.find(
    (entry) =>
      entry.tmdbId === Number(id) &&
      entry.mediaType === mediaType &&
      (mediaType === 'movie' ||
        (entry.season === seasonNum && entry.episode === episodeNum))
  );

  useEffect(() => {
    apiRequest('/api/playback/providers')
      .then((res) => setProviders(res.providers || []))
      .catch(() => setProviders([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    apiRequest(`/api/media/${mediaType}/${id}`)
      .then(async (meta) => {
        if (cancelled) return;
        setDetails(meta);

        if (mediaType === 'tv') {
          try {
            const seasonData = await apiRequest(`/api/media/tv/${id}/season/${seasonNum}`);
            if (!cancelled) setEpisodes(seasonData.episodes || []);
          } catch {
            if (!cancelled) setEpisodes([]);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mediaType, id, seasonNum]);

  useEffect(() => {
    if (!details) return undefined;
    let cancelled = false;

    const title = getMediaTitle(details);
    const year = getReleaseYear(details);
    const qs = new URLSearchParams({
      provider: selectedProvider,
      title,
      year,
    });
    if (mediaType === 'tv') {
      qs.set('season', String(seasonNum));
      qs.set('episode', String(episodeNum));
    }

    apiRequest(`/api/playback/resolve/${mediaType}/${id}?${qs.toString()}`)
      .then((res) => {
        if (!cancelled) setBundle(res);
      })
      .catch(() => {
        if (!cancelled) setBundle(null);
      });

    // Record initial watch history entry for authenticated users
    if (user) {
      const currentEp = episodes.find((e) => e.episode_number === episodeNum);
      dispatch(
        savePlaybackProgress({
          tmdbId: Number(id),
          mediaType,
          title,
          posterPath: details.poster_path || '',
          backdropPath: details.backdrop_path || '',
          season: seasonNum,
          episode: episodeNum,
          episodeTitle: currentEp?.name || '',
          currentPosition: savedEntry?.currentPosition || 1,
          totalDuration: savedEntry?.totalDuration || 0,
        })
      );
    }

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [details, selectedProvider, mediaType, id, seasonNum, episodeNum]);

  const handleProgress = useCallback(
    (currentPosition, totalDuration) => {
      if (!user || !details) return;
      const currentEp = episodes.find((e) => e.episode_number === episodeNum);
      dispatch(
        savePlaybackProgress({
          tmdbId: Number(id),
          mediaType,
          title: getMediaTitle(details),
          posterPath: details.poster_path || '',
          backdropPath: details.backdrop_path || '',
          season: seasonNum,
          episode: episodeNum,
          episodeTitle: currentEp?.name || '',
          currentPosition,
          totalDuration,
        })
      );
    },
    [user, details, episodes, episodeNum, dispatch, id, mediaType, seasonNum]
  );

  async function handleSelectSubtitleFile(fileId) {
    try {
      const data = await apiRequest('/api/playback/subtitles/download', {
        method: 'POST',
        body: JSON.stringify({ fileId }),
      });
      if (data?.link) setActiveSubtitleUrl(data.link);
    } catch {
      // ignore if subtitle link fails
    }
  }

  if (loading) {
    return <div className="aspect-video w-full animate-pulse rounded-xl bg-[#181818]" />;
  }

  if (error || !details) {
    return (
      <ErrorState
        title="Unable to load player"
        message={error || 'Title metadata unavailable'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const title = getMediaTitle(details);
  const currentEp = episodes.find((e) => e.episode_number === episodeNum);
  const nextEp = episodes.find((e) => e.episode_number === (episodeNum || 1) + 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={`/${mediaType}/${id}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181818] px-3 py-1.5 text-xs font-medium text-[#f1f1f1] hover:bg-[#242424]"
          >
            <ArrowLeft className="h-4 w-4" />
            Details
          </Link>
          <div>
            <h1 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">
              {title}
              {mediaType === 'tv' && ` — S${seasonNum} E${episodeNum}`}
            </h1>
            {currentEp?.name && (
              <p className="text-xs text-[#aaaaaa]">{currentEp.name}</p>
            )}
          </div>
        </div>

        {mediaType === 'tv' && nextEp && (
          <button
            type="button"
            onClick={() => navigate(`/watch/tv/${id}/${seasonNum}/${nextEp.episode_number}`)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#f2542d] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#e04822]"
          >
            Next Episode (E{nextEp.episode_number})
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>

      <VideoPlayer
        bundle={bundle}
        title={title}
        initialPosition={savedEntry?.currentPosition || 0}
        preferredAudioLanguage={preferredAudioLanguage}
        onProgress={handleProgress}
        onSelectSubtitleFile={handleSelectSubtitleFile}
        activeSubtitleUrl={activeSubtitleUrl}
      />

      {/* Provider selector */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#222222] bg-[#141414] p-3">
        <span className="inline-flex items-center gap-1.5 px-1 text-xs font-medium text-[#aaaaaa]">
          <Server className="h-3.5 w-3.5 text-[#f2542d]" />
          Sources:
        </span>
        {providers.map((p) => {
          const active = selectedProvider === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedProvider(p.id)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-[#f2542d] text-white'
                  : 'bg-[#1f1f1f] text-[#cccccc] hover:bg-[#2a2a2a]'
              }`}
            >
              {p.name}
            </button>
          );
        })}
      </div>

      {/* TV Episode Navigation */}
      {mediaType === 'tv' && (
        <section className="space-y-4 pt-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-[#f1f1f1]">Episodes</h2>
            <SeasonSelector
              seasons={details.seasons || []}
              selectedSeason={seasonNum}
              onSelectSeason={(nextSeason) => navigate(`/watch/tv/${id}/${nextSeason}/1`)}
            />
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {episodes.map((ep) => (
              <EpisodeCard
                key={ep.id || ep.episode_number}
                showId={id}
                seasonNumber={seasonNum}
                episode={ep}
                isActive={ep.episode_number === episodeNum}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
