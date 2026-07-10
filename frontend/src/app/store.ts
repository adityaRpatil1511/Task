import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../redux/slices/authSlice';
import taskReducer from '../redux/slices/taskSlice';
import employeeReducer from '../redux/slices/employeeSlice';
import notificationReducer from '../redux/slices/notificationSlice';
import reportReducer from '../redux/slices/reportSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    task: taskReducer,
    employee: employeeReducer,
    notification: notificationReducer,
    report: reportReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
