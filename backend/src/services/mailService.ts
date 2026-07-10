import { transporter } from '../config/mail';
import { config } from '../config/env';

export class MailService {
  private async sendEmail(to: string, subject: string, html: string) {
    try {
      if (!config.smtp.user) {
        console.warn(`SMTP user is not configured. Email to "${to}" was logged instead: Subject: "${subject}"`);
        return;
      }

      await transporter.sendMail({
        from: config.smtp.from,
        to,
        subject,
        html,
      });
      console.log(`Email successfully sent to ${to}: ${subject}`);
    } catch (error) {
      console.error(`Failed to send email to ${to}:`, error);
    }
  }

  async sendTaskAssignedEmail(employeeEmail: string, employeeName: string, taskTitle: string, dueDate: Date) {
    const formattedDate = new Date(dueDate).toLocaleDateString();
    const subject = `New Task Assigned: ${taskTitle}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #4f46e5; margin-bottom: 20px;">Task Assignment Notification</h2>
        <p>Hello <strong>${employeeName}</strong>,</p>
        <p>A new task has been assigned to you in the Employee Task Management System:</p>
        <div style="background-color: #f3f4f6; padding: 15px; border-left: 4px solid #4f46e5; border-radius: 4px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #1f2937;">${taskTitle}</h3>
          <p style="margin-bottom: 0; color: #4b5563;"><strong>Due Date:</strong> ${formattedDate}</p>
        </div>
        <p>Please log in to your dashboard to view details and update progress.</p>
        <div style="margin-top: 30px; text-align: center;">
          <a href="${config.frontendUrl}" style="background-color: #4f46e5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
        </div>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-top: 30px;" />
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">This is an automated notification, please do not reply to this email.</p>
      </div>
    `;
    await this.sendEmail(employeeEmail, subject, html);
  }

  async sendTaskDueTomorrowEmail(employeeEmail: string, employeeName: string, taskTitle: string, dueDate: Date) {
    const formattedDate = new Date(dueDate).toLocaleDateString();
    const subject = `URGENT: Task Due Tomorrow - ${taskTitle}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #dc2626; margin-bottom: 20px;">Upcoming Task Deadline</h2>
        <p>Hello <strong>${employeeName}</strong>,</p>
        <p>This is a reminder that the following task assigned to you is due <strong>tomorrow</strong>:</p>
        <div style="background-color: #fef2f2; padding: 15px; border-left: 4px solid #dc2626; border-radius: 4px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #991b1b;">${taskTitle}</h3>
          <p style="margin-bottom: 0; color: #b91c1c;"><strong>Due Date:</strong> ${formattedDate}</p>
        </div>
        <p>Please ensure all deliverables are updated in the system.</p>
        <div style="margin-top: 30px; text-align: center;">
          <a href="${config.frontendUrl}" style="background-color: #dc2626; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
        </div>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-top: 30px;" />
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">This is an automated notification, please do not reply to this email.</p>
      </div>
    `;
    await this.sendEmail(employeeEmail, subject, html);
  }

  async sendTaskCompletedEmail(adminEmail: string, adminName: string, employeeName: string, taskTitle: string) {
    const subject = `Task Completed: ${taskTitle}`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #10b981; margin-bottom: 20px;">Task Completed Notification</h2>
        <p>Hello <strong>${adminName}</strong>,</p>
        <p><strong>${employeeName}</strong> has completed the following task:</p>
        <div style="background-color: #ecfdf5; padding: 15px; border-left: 4px solid #10b981; border-radius: 4px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #065f46;">${taskTitle}</h3>
          <p style="margin-bottom: 0; color: #047857;"><strong>Status:</strong> COMPLETED</p>
        </div>
        <p>You can check the dashboard for attachments or logs related to this task.</p>
        <div style="margin-top: 30px; text-align: center;">
          <a href="${config.frontendUrl}" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
        </div>
        <hr style="border: 0; border-top: 1px solid #e0e0e0; margin-top: 30px;" />
        <p style="font-size: 12px; color: #9ca3af; text-align: center;">This is an automated notification, please do not reply to this email.</p>
      </div>
    `;
    await this.sendEmail(adminEmail, subject, html);
  }
}
export const mailService = new MailService();
