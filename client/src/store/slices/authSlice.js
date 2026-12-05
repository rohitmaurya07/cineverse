import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest, setAccessToken } from '../../services/api';

const PREFERRED_AUDIO_KEY = 'cineverse_preferred_audio_language';

function loadLocalPreferredAudio() {
  try {
    return localStorage.getItem(PREFERRED_AUDIO_KEY) || '';
  } catch {
    return '';
  }
}

function saveLocalPreferredAudio(lang) {
  try {
    if (lang) {
      localStorage.setItem(PREFERRED_AUDIO_KEY, lang);
    } else {
      localStorage.removeItem(PREFERRED_AUDIO_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export const restoreSession = createAsyncThunk('auth/restoreSession', async (_, { rejectWithValue }) => {
  try {
    const data = await apiRequest('/api/auth/refresh', { method: 'POST' });
    setAccessToken(data.accessToken);
    return data.user;
  } catch (err) {
    setAccessToken(null);
    return rejectWithValue(err.message);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    setAccessToken(data.accessToken);
    return data.user;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAccessToken(data.accessToken);
    return data.user;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await apiRequest('/api/auth/logout', { method: 'POST' });
  } finally {
    setAccessToken(null);
  }
});

export const updateUserPreferences = createAsyncThunk(
  'auth/updatePreferences',
  async ({ preferredAudioLanguage }, { getState, rejectWithValue }) => {
    const normalized = typeof preferredAudioLanguage === 'string' ? preferredAudioLanguage.trim() : '';
    const { user } = getState().auth;

    if (!user) {
      saveLocalPreferredAudio(normalized);
      return { preferredAudioLanguage: normalized, synced: false };
    }

    try {
      const data = await apiRequest('/api/auth/preferences', {
        method: 'PATCH',
        body: JSON.stringify({ preferredAudioLanguage: normalized }),
      });
      saveLocalPreferredAudio(data.user?.preferredAudioLanguage || '');
      return { user: data.user, preferredAudioLanguage: data.user?.preferredAudioLanguage || '', synced: true };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    preferredAudioLanguage: loadLocalPreferredAudio(),
    initialized: false,
    loading: false,
    savingPreferences: false,
    error: null,
  },
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.preferredAudioLanguage = action.payload?.preferredAudioLanguage ?? state.preferredAudioLanguage;
        saveLocalPreferredAudio(state.preferredAudioLanguage);
        state.initialized = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.preferredAudioLanguage = action.payload?.preferredAudioLanguage ?? '';
        saveLocalPreferredAudio(state.preferredAudioLanguage);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Login failed';
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.preferredAudioLanguage = action.payload?.preferredAudioLanguage ?? '';
        saveLocalPreferredAudio(state.preferredAudioLanguage);
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Registration failed';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(updateUserPreferences.pending, (state) => {
        state.savingPreferences = true;
      })
      .addCase(updateUserPreferences.fulfilled, (state, action) => {
        state.savingPreferences = false;
        if (action.payload.user) {
          state.user = action.payload.user;
        }
        state.preferredAudioLanguage = action.payload.preferredAudioLanguage;
      })
      .addCase(updateUserPreferences.rejected, (state) => {
        state.savingPreferences = false;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
