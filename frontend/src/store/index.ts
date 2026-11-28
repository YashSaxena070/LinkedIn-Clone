import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import networkCacheReducer from './slices/networkCacheSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    networkCache: networkCacheReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

