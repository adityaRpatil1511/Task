import api from './api';
import { AppDispatch } from '../app/store';
import {
  employeeStart,
  employeeFailure,
  fetchEmployeesSuccess,
  fetchActiveEmployeesSuccess,
  fetchEmployeeDetailSuccess,
  createEmployeeSuccess,
  updateEmployeeSuccess,
  deleteEmployeeSuccess,
  clearEmployeeDetail,
} from '../redux/slices/employeeSlice';

export { clearEmployeeDetail };

export const getEmployees = (params: any) => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    const response = await api.get('/employees', { params });
    dispatch(
      fetchEmployeesSuccess({
        data: response.data.data,
        pagination: response.data.pagination,
      })
    );
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch employees';
    dispatch(employeeFailure(message));
  }
};

export const getActiveEmployees = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    const response = await api.get('/employees/active');
    dispatch(fetchActiveEmployeesSuccess(response.data.data));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch active employees';
    dispatch(employeeFailure(message));
  }
};

export const getEmployeeById = (id: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    const response = await api.get(`/employees/${id}`);
    dispatch(fetchEmployeeDetailSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to fetch employee details';
    dispatch(employeeFailure(message));
    throw new Error(message);
  }
};

export const createEmployee = (employeeData: any) => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    const response = await api.post('/employees', employeeData);
    dispatch(createEmployeeSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to create employee';
    dispatch(employeeFailure(message));
    throw new Error(message);
  }
};

export const updateEmployee = (id: string, employeeData: any) => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    const response = await api.put(`/employees/${id}`, employeeData);
    dispatch(updateEmployeeSuccess(response.data.data));
    return response.data.data;
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to update employee';
    dispatch(employeeFailure(message));
    throw new Error(message);
  }
};

export const deleteEmployee = (id: string) => async (dispatch: AppDispatch) => {
  try {
    dispatch(employeeStart());
    await api.delete(`/employees/${id}`);
    dispatch(deleteEmployeeSuccess(id));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to delete employee';
    dispatch(employeeFailure(message));
    throw new Error(message);
  }
};
