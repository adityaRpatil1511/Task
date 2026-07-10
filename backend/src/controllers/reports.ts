import { Request, Response, NextFunction } from 'express';
import { reportService } from '../services/reportService';

export class ReportsController {
  async getCompletedReport(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.getCompletedTasksReport();
      return res.status(200).json({ success: true, data });
    } catch (error: any) {
      next(error);
    }
  }

  async getPendingReport(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.getPendingTasksReport();
      return res.status(200).json({ success: true, data });
    } catch (error: any) {
      next(error);
    }
  }

  async getEmployeeReport(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await reportService.getEmployeeWiseReport();
      return res.status(200).json({ success: true, data });
    } catch (error: any) {
      next(error);
    }
  }

  async exportCSV(req: Request, res: Response, next: NextFunction) {
    try {
      const { type } = req.query; // 'all', 'pending', 'completed'
      const csv = await reportService.exportToCSV(type as string);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=tasks_report_${type || 'all'}.csv`);
      return res.status(200).send(csv);
    } catch (error: any) {
      next(error);
    }
  }

  async exportExcel(req: Request, res: Response, next: NextFunction) {
    try {
      const { type } = req.query; // 'all', 'pending', 'completed'
      const buffer = await reportService.exportToExcel(type as string);

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename=tasks_report_${type || 'all'}.xlsx`);
      return res.status(200).send(buffer);
    } catch (error: any) {
      next(error);
    }
  }
}
export const reportsController = new ReportsController();
