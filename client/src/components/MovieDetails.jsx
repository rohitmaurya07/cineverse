import { MediaDetailsView } from './MediaDetailsView';

export function MovieDetails({ details, availability, youtubeTrailerId }) {
  return (
    <MediaDetailsView
      details={details}
      mediaType="movie"
      availability={availability}
      youtubeTrailerId={youtubeTrailerId}
    />
  );
}
