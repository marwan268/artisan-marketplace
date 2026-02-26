import nodemailer from "nodemailer";

import dotenv from "dotenv";
dotenv.config();

export type FrontendApp = "store" | "dashboard";
type EmailProvider = "smtp" | "brevo" | "resend";

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

const toBool = (value?: string) => value?.trim().toLowerCase() === "true";
const normalizeUrl = (url: string) => url.trim().replace(/\/+$/, "");
const EMAIL_REQUEST_TIMEOUT_MS = Number(process.env.EMAIL_REQUEST_TIMEOUT_MS || "10000");

const resolveEmailProvider = (): EmailProvider => {
  const configured = process.env.EMAIL_PROVIDER?.trim().toLowerCase();

  if (!configured || configured === "auto") {
    if (process.env.BREVO_API_KEY) return "brevo";
    if (process.env.RESEND_API_KEY) return "resend";
    return "smtp";
  }

  if (configured === "smtp" || configured === "brevo" || configured === "resend") {
    return configured;
  }

  throw new Error(
    `Unsupported EMAIL_PROVIDER value "${process.env.EMAIL_PROVIDER}". Use smtp, brevo, resend, or auto.`,
  );
};

const getFrontendBaseUrl = (app: FrontendApp): string => {
  const defaultStoreUrl = "http://localhost:5173";
  const defaultDashboardUrl = "http://localhost:5174";
  const legacyUrl = process.env.FRONTEND_URL;

  if (app === "dashboard") {
    return normalizeUrl(
      process.env.DASHBOARD_FRONTEND_URL || legacyUrl || defaultDashboardUrl,
    );
  }

  return normalizeUrl(process.env.STORE_FRONTEND_URL || legacyUrl || defaultStoreUrl);
};

const buildFrontendUrl = (app: FrontendApp, path: string) =>
  `${getFrontendBaseUrl(app)}${path.startsWith("/") ? path : `/${path}`}`;

const createTransporter = () => {
  const port = Number(process.env.EMAIL_PORT || "587");
  const secure = process.env.EMAIL_SECURE ? toBool(process.env.EMAIL_SECURE) : port === 465;
  const service = process.env.EMAIL_SERVICE;

  if (!service && !process.env.EMAIL_HOST) {
    throw new Error(
      "Missing SMTP configuration. Set EMAIL_HOST (or EMAIL_SERVICE) when EMAIL_PROVIDER=smtp.",
    );
  }

  const auth = {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD,
  };

  if (service) {
    return nodemailer.createTransport({
      service,
      auth,
      connectionTimeout: EMAIL_REQUEST_TIMEOUT_MS,
      greetingTimeout: EMAIL_REQUEST_TIMEOUT_MS,
      socketTimeout: EMAIL_REQUEST_TIMEOUT_MS * 2,
    });
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port,
    secure,
    auth,
    connectionTimeout: EMAIL_REQUEST_TIMEOUT_MS,
    greetingTimeout: EMAIL_REQUEST_TIMEOUT_MS,
    socketTimeout: EMAIL_REQUEST_TIMEOUT_MS * 2,
  });
};

let transporter: nodemailer.Transporter | null = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
};

const sendJsonPost = async (
  url: string,
  headers: Record<string, string>,
  body: Record<string, unknown>,
) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), EMAIL_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      throw new Error(
        `Email provider request failed (${response.status} ${response.statusText})${
          details ? `: ${details}` : ""
        }`,
      );
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Email provider request timed out after ${EMAIL_REQUEST_TIMEOUT_MS}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

// Send generic email
export const sendEmail = async (options: EmailOptions): Promise<void> => {
  const fromName = process.env.EMAIL_FROM_NAME || process.env.APP_NAME || "Artisan Marketplace";
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USERNAME;
  const provider = resolveEmailProvider();

  if (!fromAddress) {
    throw new Error("Missing sender email. Set EMAIL_FROM or EMAIL_USERNAME.");
  }

  if (provider === "smtp") {
    const mailOptions = {
      from: `${fromName} <${fromAddress}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    };

    await getTransporter().sendMail(mailOptions);
    return;
  }

  if (provider === "brevo") {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      throw new Error("Missing BREVO_API_KEY for EMAIL_PROVIDER=brevo");
    }

    const url = process.env.BREVO_API_URL || "https://api.brevo.com/v3/smtp/email";

    await sendJsonPost(
      url,
      { "api-key": apiKey },
      {
        sender: { name: fromName, email: fromAddress },
        to: [{ email: options.to }],
        subject: options.subject,
        htmlContent: options.html,
        ...(options.text ? { textContent: options.text } : {}),
      },
    );
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("Missing RESEND_API_KEY for EMAIL_PROVIDER=resend");
  }

  const url = process.env.RESEND_API_URL || "https://api.resend.com/emails";

  await sendJsonPost(
    url,
    { Authorization: `Bearer ${apiKey}` },
    {
      from: `${fromName} <${fromAddress}>`,
      to: [options.to],
      subject: options.subject,
      html: options.html,
      ...(options.text ? { text: options.text } : {}),
    },
  );
};

// Send verification email
export const sendVerificationEmail = async (
  email: string,
  token: string,
  frontendApp: FrontendApp = "store",
): Promise<void> => {
  const verificationUrl = buildFrontendUrl(
    frontendApp,
    `/verify-email/${encodeURIComponent(token)}`,
  );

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
          color: #ffffff !important;
          -webkit-text-fill-color: #ffffff !important;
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
            <a href="${verificationUrl}" class="button" style="color:#ffffff !important; -webkit-text-fill-color:#ffffff !important; text-decoration:none;">Verify Email Address</a>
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
  frontendApp: FrontendApp = "store",
): Promise<void> => {
  const resetUrl = buildFrontendUrl(
    frontendApp,
    `/reset-password/${encodeURIComponent(token)}`,
  );

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
      <div style="background-color: #4F46E5; color: white; padding: 20px; text-align: center;">
        <h1 style="margin: 0;">Password Reset Request</h1>
      </div>
      <div style="padding: 30px; background-color: #f9f9f9;">
        <p>Hello,</p>
        <p>You requested a password reset. Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color:#ffffff !important; -webkit-text-fill-color:#ffffff !important; text-decoration: none; border-radius: 5px; font-weight: bold;">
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
