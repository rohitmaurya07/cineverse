import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';

export const fetchWatchlist = createAsyncThunk('watchlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const data = await apiRequest('/api/watchlist');
    return data.items || [];
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const upsertWatchlistItem = createAsyncThunk(
  'watchlist/upsert',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await apiRequest('/api/watchlist', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return {
        tmdbId: Number(payload.tmdbId),
        mediaType: payload.mediaType,
        item: data.item,
        removed: Boolean(data.removed),
      };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeWatchlistItem = createAsyncThunk(
  'watchlist/remove',
  async ({ tmdbId, mediaType }, { rejectWithValue }) => {
    try {
      await apiRequest(`/api/watchlist/${mediaType}/${tmdbId}`, { method: 'DELETE' });
      return { tmdbId: Number(tmdbId), mediaType };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const watchlistSlice = createSlice({
  name: 'watchlist',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearWatchlist(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWatchlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWatchlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchWatchlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(upsertWatchlistItem.fulfilled, (state, action) => {
        const { tmdbId, mediaType, item, removed } = action.payload;
        const idx = state.items.findIndex(
          (entry) => entry.tmdbId === tmdbId && entry.mediaType === mediaType
        );
        if (removed || !item) {
          if (idx !== -1) state.items.splice(idx, 1);
        } else if (idx !== -1) {
          state.items[idx] = item;
        } else {
          state.items.unshift(item);
        }
      })
      .addCase(removeWatchlistItem.fulfilled, (state, action) => {
        const { tmdbId, mediaType } = action.payload;
        state.items = state.items.filter(
          (entry) => !(entry.tmdbId === tmdbId && entry.mediaType === mediaType)
        );
      });
  },
});

export const { clearWatchlist } = watchlistSlice.actions;
export default watchlistSlice.reducer;
