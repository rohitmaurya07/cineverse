import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatSeconds } from '../utils/tmdb';
import {
  detectAudioCapabilities,
  extractHlsAudioTracks,
  extractNativeVideoAudioTracks,
  findMatchingAudioTrack,
  parseVidRiftAudioState,
  switchAudioTrack,
} from '../utils/audioController';
import { SubtitleSelector } from './SubtitleSelector';
import { QualitySelector } from './QualitySelector';
import { AudioLanguageSelector } from './AudioLanguageSelector';

export function VideoPlayer({
  bundle,
  title,
  initialPosition = 0,
  preferredAudioLanguage = '',
  onProgress,
  onSelectSubtitleFile,
  activeSubtitleUrl,
}) {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const hlsRef = useRef(null);
  const iframeRef = useRef(null);
  const embedOriginRef = useRef('');
  const autoAppliedAudioRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialPosition || 0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(false);
  const [selectedSubtitleId, setSelectedSubtitleId] = useState('');
  const [hlsQualities, setHlsQualities] = useState([]);
  const [selectedQuality, setSelectedQuality] = useState('');
  const [audioTracks, setAudioTracks] = useState([]);
  const [selectedAudio, setSelectedAudio] = useState('');
  const [nativeAudioMode, setNativeAudioMode] = useState('');
  const [playerError, setPlayerError] = useState(null);

  const source = bundle?.source;
  const isEmbed = source?.type === 'embed';
  const streamUrl = selectedQuality || source?.streamUrl;
  const audioCapability = detectAudioCapabilities(bundle, audioTracks.length);

  // Reset audio state whenever the active provider or source changes
  useEffect(() => {
    setAudioTracks([]);
    setSelectedAudio('');
    setNativeAudioMode('');
    embedOriginRef.current = '';
    autoAppliedAudioRef.current = false;
  }, [bundle?.provider?.id, source?.embedUrl, streamUrl, preferredAudioLanguage]);

  // Automatically select preferred audio language once genuine tracks are verified
  useEffect(() => {
    if (
      autoAppliedAudioRef.current ||
      !preferredAudioLanguage ||
      !audioCapability.supported ||
      audioTracks.length === 0
    ) {
      return;
    }

    autoAppliedAudioRef.current = true;
    const matched = findMatchingAudioTrack(audioTracks, preferredAudioLanguage);
    if (!matched || matched.id === selectedAudio) {
      return;
    }

    const mode = isEmbed ? audioCapability.mode : nativeAudioMode;
    let targetOrigin = embedOriginRef.current || '*';
    if (isEmbed && !embedOriginRef.current && source?.embedUrl) {
      try {
        targetOrigin = new URL(source.embedUrl).origin;
      } catch {
        targetOrigin = '*';
      }
    }

    const ok = switchAudioTrack({
      mode,
      trackId: matched.id,
      tracks: audioTracks,
      iframeEl: iframeRef.current,
      targetOrigin,
      hls: hlsRef.current,
      video: videoRef.current,
    });

    if (ok) {
      setSelectedAudio(matched.id);
    }
  }, [
    preferredAudioLanguage,
    audioCapability.supported,
    audioCapability.mode,
    audioTracks,
    selectedAudio,
    isEmbed,
    nativeAudioMode,
    source?.embedUrl,
  ]);

  // Listen for provider-specific postMessage audio state (e.g. VidRift)
  useEffect(() => {
    if (!isEmbed || !audioCapability.supported || audioCapability.mode !== 'vidrift-postmessage') {
      return undefined;
    }

    function handleMessage(event) {
      if (iframeRef.current?.contentWindow && event.source !== iframeRef.current.contentWindow) {
        return;
      }
      const parsed = parseVidRiftAudioState(event.data, event.origin, audioCapability.origins);
      if (!parsed) return;

      embedOriginRef.current = event.origin;
      setAudioTracks(parsed.tracks);
      if (parsed.selectedTrack) {
        setSelectedAudio(parsed.selectedTrack);
      }
    }

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isEmbed, audioCapability.supported, audioCapability.mode, audioCapability.origins]);

  useEffect(() => {
    setPlayerError(null);
    if (!source?.supported || isEmbed || !streamUrl || !videoRef.current) return undefined;

    const video = videoRef.current;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const syncNativeAudioTracks = () => {
      const { tracks, selectedTrack } = extractNativeVideoAudioTracks(video);
      if (tracks.length > 0) {
        setAudioTracks(tracks);
        setSelectedAudio(selectedTrack);
        setNativeAudioMode('html5');
      }
    };

    if (source.type === 'hls' && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      const syncHlsAudio = () => {
        const { tracks, selectedTrack } = extractHlsAudioTracks(hls);
        if (tracks.length > 0) {
          setAudioTracks(tracks);
          setSelectedAudio(selectedTrack);
          setNativeAudioMode('hls');
        }
      };

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        const levels = (data.levels || []).map((lvl, idx) => ({
          index: idx,
          label: lvl.height ? `${lvl.height}p` : `Level ${idx + 1}`,
        }));
        setHlsQualities(levels);
        syncHlsAudio();
        if (initialPosition > 0 && video.duration > initialPosition) {
          video.currentTime = initialPosition;
        }
      });

      hls.on(Hls.Events.AUDIO_TRACKS_UPDATED, syncHlsAudio);
      hls.on(Hls.Events.AUDIO_TRACK_SWITCHED, (_event, data) => {
        if (data && typeof data.id === 'number') {
          setSelectedAudio(String(data.id));
        }
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setPlayerError('Stream playback error occurred. Try switching providers.');
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    }

    video.src = streamUrl;
    const handleLoaded = () => {
      syncNativeAudioTracks();
      if (initialPosition > 0 && video.duration > initialPosition) {
        video.currentTime = initialPosition;
      }
    };
    video.addEventListener('loadedmetadata', handleLoaded);

    const nativeList = video.audioTracks;
    if (nativeList && typeof nativeList.addEventListener === 'function') {
      nativeList.addEventListener('addtrack', syncNativeAudioTracks);
      nativeList.addEventListener('removetrack', syncNativeAudioTracks);
      nativeList.addEventListener('change', syncNativeAudioTracks);
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoaded);
      if (nativeList && typeof nativeList.removeEventListener === 'function') {
        nativeList.removeEventListener('addtrack', syncNativeAudioTracks);
        nativeList.removeEventListener('removetrack', syncNativeAudioTracks);
        nativeList.removeEventListener('change', syncNativeAudioTracks);
      }
    };
  }, [streamUrl, source?.supported, source?.type, isEmbed, initialPosition]);

  // Periodic progress reporting
  useEffect(() => {
    if (!onProgress || isEmbed) return undefined;
    const interval = setInterval(() => {
      const video = videoRef.current;
      if (video && video.duration > 0 && !video.paused) {
        onProgress(video.currentTime, video.duration);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [onProgress, isEmbed]);

  // Keyboard shortcuts
  useEffect(() => {
    if (isEmbed) return undefined;
    function onKeyDown(e) {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      const video = videoRef.current;
      if (!video) return;

      if (e.code === 'Space' || e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (video.paused) video.play();
        else video.pause();
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l') {
        e.preventDefault();
        video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') {
        e.preventDefault();
        video.currentTime = Math.max(0, video.currentTime - 10);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        video.muted = !video.muted;
        setMuted(video.muted);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEmbed]);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
      if (onProgress && video.duration > 0) {
        onProgress(video.currentTime, video.duration);
      }
    }
  }

  function toggleFullscreen() {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  }

  if (!source?.supported) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-[#2a2a2a] bg-[#141414] p-6 text-center">
        <p className="text-sm font-medium text-[#f1f1f1]">
          {source?.reason || 'Playback source unavailable for this provider'}
        </p>
        <p className="mt-1 text-xs text-[#aaaaaa]">
          Select another provider from the source bar below.
        </p>
      </div>
    );
  }

  function handleSelectAudioTrack(trackId) {
    autoAppliedAudioRef.current = true;
    const mode = isEmbed ? audioCapability.mode : nativeAudioMode;
    let targetOrigin = embedOriginRef.current || '*';
    if (isEmbed && !embedOriginRef.current && source?.embedUrl) {
      try {
        targetOrigin = new URL(source.embedUrl).origin;
      } catch {
        targetOrigin = '*';
      }
    }

    const ok = switchAudioTrack({
      mode,
      trackId,
      tracks: audioTracks,
      iframeEl: iframeRef.current,
      targetOrigin,
      hls: hlsRef.current,
      video: videoRef.current,
    });

    if (ok) {
      setSelectedAudio(trackId);
    }
  }

  function handleEmbedLoad() {
    if (audioCapability.supported && audioCapability.mode === 'vidrift-postmessage') {
      try {
        iframeRef.current?.contentWindow?.postMessage({ type: 'vidrift:get-state' }, '*');
      } catch {
        // Ignore cross-origin postMessage errors if iframe is not ready
      }
    }
  }

  if (isEmbed) {
    const showEmbedAudioBar = audioCapability.supported && audioTracks.length > 0;

    return (
      <div className="space-y-2">
        <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#222222] bg-black">
          <iframe
            ref={iframeRef}
            src={source.embedUrl}
            title={title}
            onLoad={handleEmbedLoad}
            allowFullScreen
            allow="autoplay; encrypted-media; picture-in-picture"
            className="h-full w-full"
          />
        </div>

        {showEmbedAudioBar && (
          <div className="flex items-center justify-end rounded-xl border border-[#222222] bg-[#141414] px-3 py-2">
            <AudioLanguageSelector
              supported={audioCapability.supported}
              reason={audioCapability.reason}
              tracks={audioTracks}
              selectedTrack={selectedAudio}
              onSelect={handleSelectAudioTrack}
            />
          </div>
        )}
      </div>
    );
  }

  const qualities =
    hlsQualities.length > 0
      ? hlsQualities
      : (bundle?.qualities?.qualities || []);

  const qualitySupported = hlsQualities.length > 0 || Boolean(bundle?.qualities?.supported);
  const audioSupported = audioCapability.supported && audioTracks.length > 0;

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-xl border border-[#222222] bg-black"
    >
      <div className="relative aspect-video w-full bg-black">
        <video
          ref={videoRef}
          onClick={togglePlay}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={() => setCurrentTime(videoRef.current?.currentTime || 0)}
          onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
          onError={() => setPlayerError('Failed to load video stream.')}
          playsInline
          crossOrigin="anonymous"
          className="h-full w-full cursor-pointer object-contain"
        >
          {subtitlesEnabled && activeSubtitleUrl && (
            <track
              kind="subtitles"
              src={activeSubtitleUrl}
              default
              label="Subtitles"
            />
          )}
        </video>

        {playerError && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4 text-center text-sm text-[#f2542d]">
            {playerError}
          </div>
        )}
      </div>

      {/* Custom HTML5 / HLS controls */}
      <div className="space-y-2 border-t border-[#1f1f1f] bg-[#141414] px-3 py-2.5">
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={(e) => {
            const next = Number(e.target.value);
            if (videoRef.current) videoRef.current.currentTime = next;
            setCurrentTime(next);
          }}
          aria-label="Seek"
          className="h-1.5 w-full cursor-pointer accent-[#f2542d]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? 'Pause' : 'Play'}
              className="rounded-md p-1.5 text-[#f1f1f1] hover:bg-[#242424]"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => {
                if (!videoRef.current) return;
                videoRef.current.muted = !muted;
                setMuted(!muted);
              }}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="rounded-md p-1.5 text-[#f1f1f1] hover:bg-[#242424]"
            >
              {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={muted ? 0 : volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                setMuted(v === 0);
                if (videoRef.current) {
                  videoRef.current.volume = v;
                  videoRef.current.muted = v === 0;
                }
              }}
              aria-label="Volume"
              className="hidden w-20 accent-[#f2542d] sm:block"
            />

            <span className="text-xs tabular-nums text-[#aaaaaa]">
              {formatSeconds(currentTime)} / {formatSeconds(duration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SubtitleSelector
              supported={Boolean(bundle?.subtitles?.supported)}
              reason={bundle?.subtitles?.reason}
              tracks={bundle?.subtitles?.tracks || []}
              selectedTrackId={selectedSubtitleId}
              enabled={subtitlesEnabled}
              onToggle={() => setSubtitlesEnabled((prev) => !prev)}
              onSelectTrack={(fileId) => {
                setSelectedSubtitleId(fileId);
                setSubtitlesEnabled(Boolean(fileId));
                if (fileId && onSelectSubtitleFile) onSelectSubtitleFile(fileId);
              }}
            />

            <QualitySelector
              supported={qualitySupported}
              reason={bundle?.qualities?.reason}
              qualities={qualities}
              selectedQuality={selectedQuality}
              onSelect={(val) => {
                if (hlsRef.current && !Number.isNaN(Number(val))) {
                  hlsRef.current.currentLevel = Number(val);
                } else {
                  setSelectedQuality(val);
                }
              }}
            />

            <AudioLanguageSelector
              supported={audioSupported}
              reason={audioCapability.reason}
              tracks={audioTracks}
              selectedTrack={selectedAudio}
              onSelect={handleSelectAudioTrack}
            />

            <select
              value={playbackRate}
              onChange={(e) => {
                const rate = Number(e.target.value);
                setPlaybackRate(rate);
                if (videoRef.current) videoRef.current.playbackRate = rate;
              }}
              aria-label="Playback speed"
              className="h-7 rounded-md border border-[#333333] bg-[#181818] px-2 text-xs text-[#f1f1f1] focus:outline-none"
            >
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map((r) => (
                <option key={r} value={r}>
                  {r}x
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="rounded-md p-1.5 text-[#f1f1f1] hover:bg-[#242424]"
            >
              {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
