import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '../../types';
import { getTokens, clearTokens, setTokens } from '../../services/api';

const defaultAdminUser: User = {
  id: 'admin-default',
  name: 'Admin User',
  email: 'admin@taskmanager.com',
  role: 'ADMIN',
  department: 'Administration',
  designation: 'System Administrator',
  status: 'ACTIVE',
  createdAt: new Date().toISOString(),
};

const initialState: AuthState = {
  user: defaultAdminUser,
  accessToken: 'bypass-auth-token',
  refreshToken: 'bypass-refresh-token',
  isLoading: false,
  error: null,
  rememberMe: true,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    authStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    authSuccess: (
      state,
      action: PayloadAction<{ user: User; accessToken: string; refreshToken: string; rememberMe: boolean }>
    ) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.rememberMe = action.payload.rememberMe;
      state.isLoading = false;
      state.error = null;

      // Save tokens in API storage
      setTokens(action.payload.accessToken, action.payload.refreshToken, action.payload.rememberMe);
    },
    authFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = defaultAdminUser;
      state.accessToken = 'bypass-auth-token';
      state.refreshToken = 'bypass-refresh-token';
      state.rememberMe = false;
      state.isLoading = false;
      state.error = null;
      clearTokens();
    },
    updateUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
    },
    setRememberMe: (state, action: PayloadAction<boolean>) => {
      state.rememberMe = action.payload;
      localStorage.setItem('rememberMe', action.payload ? 'true' : 'false');
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    initializeAuth: (state, action: PayloadAction<User | null>) => {
      const { accessToken, refreshToken } = getTokens();
      const remember = localStorage.getItem('rememberMe') === 'true';

      state.accessToken = accessToken || 'bypass-auth-token';
      state.refreshToken = refreshToken || 'bypass-refresh-token';
      state.rememberMe = remember;

      if (action.payload) {
        state.user = action.payload;
      } else {
        state.user = defaultAdminUser;
      }
    },
  },
});

export const {
  authStart,
  authSuccess,
  authFailure,
  logout,
  updateUser,
  setRememberMe,
  clearAuthError,
  initializeAuth,
} = authSlice.actions;

export default authSlice.reducer;
