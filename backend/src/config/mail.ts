import nodemailer from 'nodemailer';
import config from './app';

export const transporter = nodemailer.createTransport({
  host: config.mail.host,
  port: config.mail.port,
  secure: config.mail.port === 465, // True for 465, false for other ports
  auth: {
    user: config.mail.user,
    pass: config.mail.pass,
  },
});

export const mailConfig = {
  from: config.mail.from,
  transporter,
};

export default mailConfig;
