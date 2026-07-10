import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../app/store';
import {
  getNotifications,
  getUnreadCount,
  markAsRead as markAsReadService,
  markAllAsRead as markAllAsReadService,
  deleteNotification as deleteNotificationService,
} from '../services/notificationService';
import { useCallback } from 'react';

export const useNotification = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { notifications, unreadCount, isLoading, error } = useSelector(
    (state: RootState) => state.notification
  );

  const fetchNotifications = useCallback(() => {
    dispatch(getNotifications());
  }, [dispatch]);

  const fetchUnreadCount = useCallback(() => {
    dispatch(getUnreadCount());
  }, [dispatch]);

  const markRead = useCallback(
    (id: string) => {
      dispatch(markAsReadService(id));
    },
    [dispatch]
  );

  const markAllRead = useCallback(() => {
    dispatch(markAllAsReadService());
  }, [dispatch]);

  const clearNotification = useCallback(
    (id: string) => {
      dispatch(deleteNotificationService(id));
    },
    [dispatch]
  );

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markRead,
    markAllRead,
    clearNotification,
  };
};
