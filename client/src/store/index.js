import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import watchlistReducer from './slices/watchlistSlice';
import historyReducer from './slices/historySlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    watchlist: watchlistReducer,
    history: historyReducer,
    ui: uiReducer,
  },
});
