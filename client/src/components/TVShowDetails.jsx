import { MediaDetailsView } from './MediaDetailsView';
import { SeasonSelector } from './SeasonSelector';
import { EpisodeCard } from './EpisodeCard';

export function TVShowDetails({
  details,
  availability,
  youtubeTrailerId,
  selectedSeason,
  onSelectSeason,
  episodes,
  episodesLoading,
}) {
  return (
    <MediaDetailsView
      details={details}
      mediaType="tv"
      availability={availability}
      youtubeTrailerId={youtubeTrailerId}
    >
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">Episodes</h2>
          <SeasonSelector
            seasons={details.seasons || []}
            selectedSeason={selectedSeason}
            onSelectSeason={onSelectSeason}
          />
        </div>

        {episodesLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-[#181818]" />
            ))}
          </div>
        ) : episodes.length === 0 ? (
          <p className="text-sm text-[#aaaaaa]">No episodes found for this season.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {episodes.map((ep) => (
              <EpisodeCard
                key={ep.id || ep.episode_number}
                showId={details.id}
                seasonNumber={selectedSeason}
                episode={ep}
              />
            ))}
          </div>
        )}
      </section>
    </MediaDetailsView>
  );
}
