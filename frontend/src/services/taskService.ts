import api from './api';
import { AppDispatch } from '../app/store';
import {
  taskStart,
  taskFailure,
  fetchTasksSuccess,
  fetchTaskDetailSuccess,
  fetchStatsSuccess,
  createTaskSuccess,
  updateTaskSuccess,
  deleteTaskSuccess,
  deleteAttachmentSuccess,
  clearTaskDetail,
} from '../redux/slices/taskSlice';

export { clearTaskDetail };

export const getTasks = (params: any) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.get('/tasks', { params });
    dispatch(
      fetchTasksSuccess({
        data: response.data.data,
        pagination: response.data.pagination,
      })
    );
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch tasks';
    dispatch(taskFailure(message));
  }
};

export const getTaskById = (id: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.get(`/tasks/${id}`);
    dispatch(fetchTaskDetailSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch task details';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};

export const getDashboardStats = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.get('/tasks/stats');
    dispatch(fetchStatsSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch dashboard stats';
    dispatch(taskFailure(message));
  }
};

export const createTask = (formData: FormData) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.post('/tasks', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    dispatch(createTaskSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to create task';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};

export const updateTask = (id: string, formData: FormData) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.put(`/tasks/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    dispatch(updateTaskSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to update task';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};

export const updateTaskStatus = (id: string, status: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    const response = await api.put(`/tasks/${id}`, { status });
    dispatch(updateTaskSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to update status';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};

export const deleteTask = (id: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    await api.delete(`/tasks/${id}`);
    dispatch(deleteTaskSuccess(id));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to delete task';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};

export const deleteAttachment = (taskId: string, attachmentId: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(taskStart());
    await api.delete(`/tasks/attachments/${attachmentId}`);
    dispatch(deleteAttachmentSuccess({ taskId, attachmentId }));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to delete attachment';
    dispatch(taskFailure(message));
    throw new Error(message);
  }
};
