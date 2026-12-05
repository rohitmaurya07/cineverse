export function GenreFilter({ genres = [], selectedGenre, onChange }) {
  return (
    <select
      value={selectedGenre}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Filter by genre"
      className="h-9 rounded-lg border border-[#2c2c2c] bg-[#181818] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
    >
      <option value="">All Genres</option>
      {genres.map((g) => (
        <option key={g.id} value={g.id}>
          {g.name}
        </option>
      ))}
    </select>
  );
}
