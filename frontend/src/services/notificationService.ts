import api from './api';
import { AppDispatch } from '../app/store';
import {
  notificationStart,
  notificationFailure,
  fetchNotificationsSuccess,
  fetchUnreadCountSuccess,
  markAsReadSuccess,
  markAllAsReadSuccess,
  deleteNotificationSuccess,
} from '../redux/slices/notificationSlice';

export const getNotifications = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(notificationStart());
    const response = await api.get('/notifications');
    dispatch(fetchNotificationsSuccess(response.data.data));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch notifications';
    dispatch(notificationFailure(message));
  }
};

export const getUnreadCount = () => async (dispatch: AppDispatch) => {
  try {
    const response = await api.get('/notifications/unread-count');
    dispatch(fetchUnreadCountSuccess(response.data.data.count));
  } catch (error: any) {
    console.error('Unread count fetch error:', error);
  }
};

export const markAsRead = (id: string) => async (dispatch: AppDispatch) => {
  try {
    await api.put(`/notifications/${id}/read`);
    dispatch(markAsReadSuccess(id));
  } catch (error: any) {
    console.error('Mark as read error:', error);
  }
};

export const markAllAsRead = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(notificationStart());
    await api.put('/notifications/read-all');
    dispatch(markAllAsReadSuccess());
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to mark notifications read';
    dispatch(notificationFailure(message));
  }
};

export const deleteNotification = (id: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(notificationStart());
    await api.delete(`/notifications/${id}`);
    dispatch(deleteNotificationSuccess(id));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to clear notification';
    dispatch(notificationFailure(message));
  }
};
