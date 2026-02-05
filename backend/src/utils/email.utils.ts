import nodemailer from "nodemailer";

import dotenv from "dotenv";
dotenv.config();

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// Create transporter once and reuse it
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Singleton transporter instance
const transporter = createTransporter();

// Send generic email
export const sendEmail = async (options: EmailOptions): Promise<void> => {
  const mailOptions = {
    from: `${process.env.EMAIL_FROM_NAME} <${process.env.EMAIL_FROM}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  };

  await transporter.sendMail(mailOptions);
};

// Send verification email
export const sendVerificationEmail = async (
  email: string,
  token: string,
): Promise<void> => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; }
        .content { padding: 30px; background-color: #f9f9f9; }
        .button { 
          display: inline-block; 
          padding: 12px 24px; 
          background-color: #4F46E5; 
          color: white; 
          text-decoration: none; 
          border-radius: 5px; 
          font-weight: bold;
        }
        .footer { margin-top: 20px; text-align: center; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email Address</h1>
        </div>
        <div class="content">
          <p>Hello,</p>
          <p>Thank you for registering! Please verify your email address by clicking the button below:</p>
          <p style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" class="button">Verify Email Address</a>
          </p>
          <p>Or copy and paste this link into your browser:</p>
          <p style="word-break: break-all; background-color: #eee; padding: 10px; border-radius: 5px;">
            ${verificationUrl}
          </p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create an account, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${process.env.APP_NAME}. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `Verify your email address by visiting: ${verificationUrl}`;

  await sendEmail({
    to: email,
    subject: "Verify Your Email Address",
    html,
    text,
  });
};

// Send password reset email
export const sendPasswordResetEmail = async (
  email: string,
  token: string,
): Promise<void> => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #4F46E5; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0;">Password Reset Request</h1>
      </div>
      <div style="padding: 30px; background-color: #f9f9f9;">
        <p>Hello,</p>
        <p>You requested a password reset. Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
            Reset Password
          </a>
        </div>
        <p>Or copy and paste this link into your browser:</p>
        <div style="word-break: break-all; background-color: #eee; padding: 10px; border-radius: 5px; margin: 20px 0;">
          ${resetUrl}
        </div>
        <p>This link will expire in 10 minutes.</p>
        <p>If you didn't request this password reset, please ignore this email.</p>
      </div>
      <div style="margin-top: 20px; text-align: center; color: #666; font-size: 12px;">
        <p>© ${new Date().getFullYear()} ${process.env.APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  const text = `Reset your password by visiting: ${resetUrl}`;

  await sendEmail({
    to: email,
    subject: "Password Reset Request",
    html,
    text,
  });
};

// Optional: Send welcome email (after verification)
export const sendWelcomeEmail = async (
  email: string,
  name: string,
): Promise<void> => {
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #10B981; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0;">Welcome to ${process.env.APP_NAME}!</h1>
      </div>
      <div style="padding: 30px; background-color: #f9f9f9;">
        <p>Hi ${name},</p>
        <p>Congratulations! Your email has been verified successfully.</p>
        <p>You now have full access to all features of ${process.env.APP_NAME}.</p>
        <p>If you have any questions, feel free to contact our support team.</p>
        <p>Happy exploring!</p>
      </div>
      <div style="margin-top: 20px; text-align: center; color: #666; font-size: 12px;">
        <p>© ${new Date().getFullYear()} ${process.env.APP_NAME}. All rights reserved.</p>
      </div>
    </div>
  `;

  await sendEmail({
    to: email,
    subject: `Welcome to ${process.env.APP_NAME}!`,
    html,
  });
};
