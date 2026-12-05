import { Subtitles } from 'lucide-react';

export function SubtitleSelector({
  supported,
  reason,
  tracks = [],
  selectedTrackId,
  enabled,
  onToggle,
  onSelectTrack,
}) {
  if (!supported) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-[#888888]" title={reason}>
        <Subtitles className="h-3.5 w-3.5" />
        <span>Subtitles: {reason || 'Unavailable'}</span>
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
          enabled ? 'bg-[#f2542d] text-white' : 'bg-[#222222] text-[#cccccc] hover:bg-[#2c2c2c]'
        }`}
      >
        <Subtitles className="h-3.5 w-3.5" />
        <span>CC {enabled ? 'On' : 'Off'}</span>
      </button>

      {tracks.length > 0 && (
        <select
          value={selectedTrackId}
          onChange={(e) => onSelectTrack(e.target.value)}
          aria-label="Subtitle language"
          className="h-7 rounded-md border border-[#333333] bg-[#181818] px-2 text-xs text-[#f1f1f1] focus:outline-none"
        >
          <option value="">Select subtitle</option>
          {tracks.map((t) => (
            <option key={t.id || t.fileId} value={t.fileId || t.id}>
              {t.language?.toUpperCase()} — {t.release}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
