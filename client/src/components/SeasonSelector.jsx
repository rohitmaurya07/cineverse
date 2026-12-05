export function SeasonSelector({ seasons = [], selectedSeason, onSelectSeason }) {
  const validSeasons = seasons.filter((s) => s.season_number > 0);
  if (validSeasons.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {validSeasons.map((season) => {
        const active = season.season_number === selectedSeason;
        return (
          <button
            key={season.id || season.season_number}
            type="button"
            onClick={() => onSelectSeason(season.season_number)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
              active
                ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424] hover:text-white'
            }`}
          >
            Season {season.season_number}
          </button>
        );
      })}
    </div>
  );
}
