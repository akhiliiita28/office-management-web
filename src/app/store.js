import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';

export const store = configureStore({
  reducer: {
    // Slices (like authSlice, userSlice) will be added here
    auth: authReducer,
  },
});