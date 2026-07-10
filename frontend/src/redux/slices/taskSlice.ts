import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TaskState, Task, Pagination } from '../../types';

const initialState: TaskState = {
  tasks: [],
  taskDetail: null,
  isLoading: false,
  error: null,
  pagination: null,
  stats: null,
};

const taskSlice = createSlice({
  name: 'task',
  initialState,
  reducers: {
    taskStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    taskFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchTasksSuccess: (
      state,
      action: PayloadAction<{ data: Task[]; pagination: Pagination }>
    ) => {
      state.tasks = action.payload.data;
      state.pagination = action.payload.pagination;
      state.isLoading = false;
    },
    fetchTaskDetailSuccess: (state, action: PayloadAction<Task>) => {
      state.taskDetail = action.payload;
      state.isLoading = false;
    },
    fetchStatsSuccess: (state, action: PayloadAction<any>) => {
      state.stats = action.payload;
      state.isLoading = false;
    },
    createTaskSuccess: (state, action: PayloadAction<Task>) => {
      state.tasks = [action.payload, ...state.tasks];
      state.isLoading = false;
    },
    updateTaskSuccess: (state, action: PayloadAction<Task>) => {
      state.tasks = state.tasks.map((task) =>
        task.id === action.payload.id ? action.payload : task
      );
      if (state.taskDetail?.id === action.payload.id) {
        state.taskDetail = action.payload;
      }
      state.isLoading = false;
    },
    deleteTaskSuccess: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((task) => task.id !== action.payload);
      state.isLoading = false;
    },
    deleteAttachmentSuccess: (state, action: PayloadAction<{ taskId: string; attachmentId: string }>) => {
      if (state.taskDetail && state.taskDetail.id === action.payload.taskId) {
        state.taskDetail.attachments = state.taskDetail.attachments.filter(
          (att) => att.id !== action.payload.attachmentId
        );
      }
      state.isLoading = false;
    },
    clearTaskDetail: (state) => {
      state.taskDetail = null;
    },
  },
});

export const {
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
} = taskSlice.actions;

export default taskSlice.reducer;
