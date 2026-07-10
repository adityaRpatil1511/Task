import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { EmployeeState, User, Pagination } from '../../types';

const initialState: EmployeeState = {
  employees: [],
  activeEmployees: [],
  employeeDetail: null,
  isLoading: false,
  error: null,
  pagination: null,
};

const employeeSlice = createSlice({
  name: 'employee',
  initialState,
  reducers: {
    employeeStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    employeeFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchEmployeesSuccess: (
      state,
      action: PayloadAction<{ data: User[]; pagination: Pagination }>
    ) => {
      state.employees = action.payload.data;
      state.pagination = action.payload.pagination;
      state.isLoading = false;
    },
    fetchActiveEmployeesSuccess: (
      state,
      action: PayloadAction<Pick<User, 'id' | 'name' | 'email' | 'department' | 'designation'>[]>
    ) => {
      state.activeEmployees = action.payload;
      state.isLoading = false;
    },
    fetchEmployeeDetailSuccess: (state, action: PayloadAction<User>) => {
      state.employeeDetail = action.payload;
      state.isLoading = false;
    },
    createEmployeeSuccess: (state, action: PayloadAction<User>) => {
      state.employees = [action.payload, ...state.employees];
      state.isLoading = false;
    },
    updateEmployeeSuccess: (state, action: PayloadAction<User>) => {
      state.employees = state.employees.map((emp) =>
        emp.id === action.payload.id ? action.payload : emp
      );
      if (state.employeeDetail?.id === action.payload.id) {
        state.employeeDetail = action.payload;
      }
      state.isLoading = false;
    },
    deleteEmployeeSuccess: (state, action: PayloadAction<string>) => {
      state.employees = state.employees.filter((emp) => emp.id !== action.payload);
      state.isLoading = false;
    },
    clearEmployeeDetail: (state) => {
      state.employeeDetail = null;
    },
  },
});

export const {
  employeeStart,
  employeeFailure,
  fetchEmployeesSuccess,
  fetchActiveEmployeesSuccess,
  fetchEmployeeDetailSuccess,
  createEmployeeSuccess,
  updateEmployeeSuccess,
  deleteEmployeeSuccess,
  clearEmployeeDetail,
} = employeeSlice.actions;

export default employeeSlice.reducer;
