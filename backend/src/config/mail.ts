import nodemailer from 'nodemailer';
import { config } from './env';

export const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465, // true for 465, false for other ports
  auth: {
    user: config.smtp.user,
    pass: config.smtp.pass,
  },
});

// Verify connection configuration
if (process.env.NODE_ENV !== 'test' && config.smtp.user) {
  transporter.verify((error, success) => {
    if (error) {
      console.error('SMTP Connection error:', error);
    } else {
      console.log('SMTP Server is ready to send messages');
    }
  });
}
