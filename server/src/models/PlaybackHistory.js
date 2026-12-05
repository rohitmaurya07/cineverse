import mongoose from 'mongoose';

const playbackHistorySchema = new mongoose.Schema(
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
    backdropPath: {
      type: String,
      default: '',
    },
    season: {
      type: Number,
      default: null,
    },
    episode: {
      type: Number,
      default: null,
    },
    episodeTitle: {
      type: String,
      default: '',
    },
    currentPosition: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalDuration: {
      type: Number,
      default: 0,
      min: 0,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    lastWatchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Prevent duplicate history entries for the same user, content, and episode
playbackHistorySchema.index(
  { userId: 1, tmdbId: 1, mediaType: 1, season: 1, episode: 1 },
  { unique: true }
);

export const PlaybackHistory = mongoose.model('PlaybackHistory', playbackHistorySchema);
