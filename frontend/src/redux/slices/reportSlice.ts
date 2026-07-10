import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ReportState, Task } from '../../types';

const initialState: ReportState = {
  completedTasks: [],
  pendingTasks: [],
  employeeWiseTasks: [],
  isLoading: false,
  error: null,
};

const reportSlice = createSlice({
  name: 'report',
  initialState,
  reducers: {
    reportStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    reportFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchCompletedReportSuccess: (state, action: PayloadAction<Task[]>) => {
      state.completedTasks = action.payload;
      state.isLoading = false;
    },
    fetchPendingReportSuccess: (state, action: PayloadAction<Task[]>) => {
      state.pendingTasks = action.payload;
      state.isLoading = false;
    },
    fetchEmployeeReportSuccess: (state, action: PayloadAction<any[]>) => {
      state.employeeWiseTasks = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  reportStart,
  reportFailure,
  fetchCompletedReportSuccess,
  fetchPendingReportSuccess,
  fetchEmployeeReportSuccess,
} = reportSlice.actions;

export default reportSlice.reducer;
