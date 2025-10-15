// src/utils/emailTransporter.ts
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const createTransporter = () => {
  const { EMAIL_USER, EMAIL_PASS } = process.env;

  if (!EMAIL_USER) {
    throw new Error('Missing environment variable: EMAIL_USER');
  }
  if (!EMAIL_PASS) {
    throw new Error('Missing environment variable: EMAIL_PASS');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
  });
};
