import api from './api';
import { AppDispatch } from '../app/store';
import {
  reportStart,
  reportFailure,
  fetchCompletedReportSuccess,
  fetchPendingReportSuccess,
  fetchEmployeeReportSuccess,
} from '../redux/slices/reportSlice';

export const getCompletedReport = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(reportStart());
    const response = await api.get('/reports/completed');
    dispatch(fetchCompletedReportSuccess(response.data.data));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to load completed report';
    dispatch(reportFailure(message));
  }
};

export const getPendingReport = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(reportStart());
    const response = await api.get('/reports/pending');
    dispatch(fetchPendingReportSuccess(response.data.data));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to load pending report';
    dispatch(reportFailure(message));
  }
};

export const getEmployeeReport = () => async (dispatch: AppDispatch) => {
  try {
    dispatch(reportStart());
    const response = await api.get('/reports/employee');
    dispatch(fetchEmployeeReportSuccess(response.data.data));
  } catch (error: any) {
    const message = error.response?.data?.message || 'Failed to load employee report';
    dispatch(reportFailure(message));
  }
};

export const exportReportCSV = (type: string) => async (_dispatch: AppDispatch) => {
  try {
    const response = await api.get('/reports/export/csv', {
      params: { type },
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `tasks_report_${type || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error: any) {
    console.error('Failed to export CSV:', error);
    throw new Error('Failed to export CSV report');
  }
};

export const exportReportExcel = (type: string) => async (_dispatch: AppDispatch) => {
  try {
    const response = await api.get('/reports/export/excel', {
      params: { type },
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(
      new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
    );
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `tasks_report_${type || 'all'}.xlsx`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error: any) {
    console.error('Failed to export Excel:', error);
    throw new Error('Failed to export Excel report');
  }
};
