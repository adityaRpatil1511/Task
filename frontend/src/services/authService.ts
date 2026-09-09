import api, { clearTokens, getTokens } from './api';
import { AppDispatch } from '../app/store';
import {
  authStart,
  authSuccess,
  authFailure,
  logout as logoutAction,
  initializeAuth,
} from '../redux/slices/authSlice';

export const login = (credentials: any, rememberMe: boolean) => async (dispatch: AppDispatch) => {
  try {
    dispatch(authStart());
    const response = await api.post('/auth/login', credentials);
    const { user, accessToken, refreshToken } = response.data.data;

    dispatch(
      authSuccess({
        user,
        accessToken,
        refreshToken,
        rememberMe,
      })
    );
    return user;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Login failed. Invalid credentials.';
    dispatch(authFailure(message));
    throw new Error(message);
  }
};

export const register = (userData: any) => async (dispatch: AppDispatch) => {
  try {
    dispatch(authStart());
    const response = await api.post('/auth/register', userData);
    const { data } = response.data;
    dispatch(authFailure('')); // reset error on success
    return data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Registration failed.';
    dispatch(authFailure(message));
    throw new Error(message);
  }
};

export const logout = () => async (dispatch: AppDispatch) => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    console.error('Logout error on server:', error);
  } finally {
    dispatch(logoutAction());
  }
};

export const checkAuthStatus = () => async (dispatch: AppDispatch) => {
  const { accessToken, refreshToken } = getTokens();
  if (!accessToken && !refreshToken) {
    dispatch(initializeAuth(null));
    return;
  }
  try {
    const response = await api.get('/auth/me');
    const user = response.data.data;
    dispatch(initializeAuth(user));
    return user;
  } catch (error) {
    dispatch(initializeAuth(null));
    clearTokens();
  }
};
