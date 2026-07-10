import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { NotificationState, Notification } from '../../types';

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    notificationStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    notificationFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchNotificationsSuccess: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
      state.isLoading = false;
    },
    fetchUnreadCountSuccess: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload;
      state.isLoading = false;
    },
    markAsReadSuccess: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.map((n) =>
        n.id === action.payload ? { ...n, isRead: true } : n
      );
      state.unreadCount = Math.max(0, state.unreadCount - 1);
      state.isLoading = false;
    },
    markAllAsReadSuccess: (state) => {
      state.notifications = state.notifications.map((n) => ({ ...n, isRead: true }));
      state.unreadCount = 0;
      state.isLoading = false;
    },
    deleteNotificationSuccess: (state, action: PayloadAction<string>) => {
      const deleted = state.notifications.find((n) => n.id === action.payload);
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
      if (deleted && !deleted.isRead) {
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
      state.isLoading = false;
    },
    addNewNotification: (state, action: PayloadAction<Notification>) => {
      state.notifications = [action.payload, ...state.notifications];
      state.unreadCount += 1;
    },
  },
});

export const {
  notificationStart,
  notificationFailure,
  fetchNotificationsSuccess,
  fetchUnreadCountSuccess,
  markAsReadSuccess,
  markAllAsReadSuccess,
  deleteNotificationSuccess,
  addNewNotification,
} = notificationSlice.actions;

export default notificationSlice.reducer;
