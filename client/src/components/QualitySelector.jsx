export function QualitySelector({ supported, reason, qualities = [], selectedQuality, onSelect }) {
  if (!supported || qualities.length === 0) {
    return (
      <span className="text-xs text-[#888888]" title={reason}>
        Quality: {reason || 'Auto'}
      </span>
    );
  }

  return (
    <select
      value={selectedQuality}
      onChange={(e) => onSelect(e.target.value)}
      aria-label="Video quality"
      className="h-7 rounded-md border border-[#333333] bg-[#181818] px-2 text-xs text-[#f1f1f1] focus:outline-none"
    >
      {qualities.map((q) => (
        <option key={q.label} value={q.url ?? q.index}>
          {q.label}
        </option>
      ))}
    </select>
  );
}
