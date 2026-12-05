import mongoose from 'mongoose';

const watchlistItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tmdbId: {
      type: Number,
      required: true,
    },
    mediaType: {
      type: String,
      enum: ['movie', 'tv'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    posterPath: {
      type: String,
      default: '',
    },
    releaseYear: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
    },
    inWatchlist: {
      type: Boolean,
      default: true,
    },
    isFavourite: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

watchlistItemSchema.index({ userId: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

export const WatchlistItem = mongoose.model('WatchlistItem', watchlistItemSchema);
