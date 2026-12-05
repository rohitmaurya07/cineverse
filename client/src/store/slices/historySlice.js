import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../../services/api';

export const fetchHistory = createAsyncThunk('history/fetch', async (_, { rejectWithValue }) => {
  try {
    const data = await apiRequest('/api/history');
    return data.items || [];
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const savePlaybackProgress = createAsyncThunk(
  'history/saveProgress',
  async (payload, { rejectWithValue }) => {
    try {
      const data = await apiRequest('/api/history', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.item;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteHistoryItem = createAsyncThunk(
  'history/deleteOne',
  async (id, { rejectWithValue }) => {
    try {
      await apiRequest(`/api/history/${id}`, { method: 'DELETE' });
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const clearAllHistory = createAsyncThunk('history/clearAll', async (_, { rejectWithValue }) => {
  try {
    await apiRequest('/api/history', { method: 'DELETE' });
    return true;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const historySlice = createSlice({
  name: 'history',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearLocalHistory(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(savePlaybackProgress.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated) return;
        const idx = state.items.findIndex((i) => i._id === updated._id);
        if (idx !== -1) {
          state.items.splice(idx, 1);
        }
        state.items.unshift(updated);
      })
      .addCase(deleteHistoryItem.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i._id !== action.payload);
      })
      .addCase(clearAllHistory.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { clearLocalHistory } = historySlice.actions;
export default historySlice.reducer;
