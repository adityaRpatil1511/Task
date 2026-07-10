import { Request, Response, NextFunction } from 'express';
import { employeeService } from '../services/employeeService';

export class EmployeesController {
  async createEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await employeeService.createEmployee(req.body);
      return res.status(201).json({
        success: true,
        message: 'Employee created successfully',
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async updateEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await employeeService.updateEmployee(id, req.body);
      return res.status(200).json({
        success: true,
        message: 'Employee updated successfully',
        data: result,
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async deleteEmployee(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await employeeService.deleteEmployee(id);
      return res.status(200).json({
        success: true,
        message: 'Employee deleted successfully',
      });
    } catch (error: any) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  async getEmployeeById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await employeeService.getEmployeeById(id);
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return res.status(404).json({ success: false, message: error.message });
    }
  }

  async listEmployees(req: Request, res: Response, next: NextFunction) {
    try {
      const { search, department, designation, status, page, limit, sortBy, sortOrder } = req.query;

      const result = await employeeService.listEmployees({
        search: search as string,
        department: department as string,
        designation: designation as string,
        status: status as string,
        page: page ? parseInt(page as string, 10) : 1,
        limit: limit ? parseInt(limit as string, 10) : 10,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      });

      return res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error: any) {
      next(error);
    }
  }

  async getActiveEmployees(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await employeeService.getActiveEmployeesList();
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      next(error);
    }
  }
}
export const employeesController = new EmployeesController();
