import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import { login as loginService, logout as logoutService, register as registerService, checkAuthStatus } from '../services/authService';
import { clearAuthError, setRememberMe as setRememberMeAction } from '../redux/slices/authSlice';
import { useCallback } from 'react';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, accessToken, isLoading, error, rememberMe } = useSelector(
    (state: RootState) => state.auth
  );

  const login = useCallback(
    async (credentials: any, remember: boolean) => {
      return dispatch(loginService(credentials, remember));
    },
    [dispatch]
  );

  const register = useCallback(
    async (userData: any) => {
      return dispatch(registerService(userData));
    },
    [dispatch]
  );

  const logout = useCallback(async () => {
    return dispatch(logoutService());
  }, [dispatch]);

  const verifyAuth = useCallback(async () => {
    return dispatch(checkAuthStatus());
  }, [dispatch]);

  const clearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const setRememberMe = useCallback(
    (remember: boolean) => {
      dispatch(setRememberMeAction(remember));
    },
    [dispatch]
  );

  return {
    user,
    accessToken,
    isAuthenticated: !!accessToken,
    isAdmin: user?.role === 'ADMIN',
    isLoading,
    error,
    rememberMe,
    login,
    register,
    logout,
    verifyAuth,
    clearError,
    setRememberMe,
  };
};
