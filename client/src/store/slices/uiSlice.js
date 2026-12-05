import { createSlice } from '@reduxjs/toolkit';

const SEARCH_HISTORY_KEY = 'cineverse_search_history';

function loadSearchHistory() {
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSearchHistory(items) {
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarCollapsed: false,
    mobileSearchOpen: false,
    searchHistory: loadSearchHistory(),
    toast: null,
  },
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileSearchOpen(state, action) {
      state.mobileSearchOpen = Boolean(action.payload);
    },
    addSearchHistory(state, action) {
      const term = String(action.payload || '').trim();
      if (!term) return;
      const filtered = state.searchHistory.filter(
        (item) => item.toLowerCase() !== term.toLowerCase()
      );
      state.searchHistory = [term, ...filtered].slice(0, 10);
      saveSearchHistory(state.searchHistory);
    },
    removeSearchHistoryItem(state, action) {
      state.searchHistory = state.searchHistory.filter((item) => item !== action.payload);
      saveSearchHistory(state.searchHistory);
    },
    clearSearchHistory(state) {
      state.searchHistory = [];
      saveSearchHistory([]);
    },
    showToast(state, action) {
      state.toast = {
        id: Date.now(),
        message: action.payload.message,
        type: action.payload.type || 'info',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const {
  toggleSidebar,
  setMobileSearchOpen,
  addSearchHistory,
  removeSearchHistoryItem,
  clearSearchHistory,
  showToast,
  clearToast,
} = uiSlice.actions;

export default uiSlice.reducer;
