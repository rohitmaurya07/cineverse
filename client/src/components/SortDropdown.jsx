export function SortDropdown({ value, onChange, mediaType = 'movie' }) {
  const dateField = mediaType === 'tv' ? 'first_air_date.desc' : 'primary_release_date.desc';

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Sort results"
      className="h-9 rounded-lg border border-[#2c2c2c] bg-[#181818] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
    >
      <option value="popularity.desc">Most Popular</option>
      <option value="vote_average.desc">Highest Rated</option>
      <option value={dateField}>Release Date (Newest)</option>
    </select>
  );
}
