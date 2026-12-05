import { Languages } from 'lucide-react';

export function AudioLanguageSelector({ supported, reason, tracks = [], selectedTrack, onSelect }) {
  if (!supported || tracks.length === 0) {
    return null;
  }

  const isSingleTrack = tracks.length === 1;

  return (
    <div
      className="inline-flex items-center gap-1.5"
      title={isSingleTrack ? 'Only one audio track available' : reason || 'Select audio language'}
    >
      <Languages className="h-3.5 w-3.5 text-[#aaaaaa]" aria-hidden="true" />
      <select
        value={selectedTrack}
        onChange={(e) => onSelect(e.target.value)}
        disabled={isSingleTrack}
        aria-label="Audio language"
        className="h-7 rounded-md border border-[#333333] bg-[#181818] px-2 text-xs text-[#f1f1f1] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        {tracks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label || t.language}
          </option>
        ))}
      </select>
    </div>
  );
}
