import { transporter } from '../config/mailer.js';
import { env } from '../config/env.js';

export const sendWelcomeEmail = async ({ email, name }) => {
  const info = await transporter.sendMail({
    from: `"BarbaeQ" <${env.EMAIL_USER}>`,
    to: email,
    subject: 'Welcome to BarbaeQ!',
    html: `
      <div style="font-family: Arial;">
        <h2>Welcome, ${name}!</h2>
        <p>Thank you for registering with us.</p>
        <p>We're glad to have you onboard.</p>
      </div>
    `,
  });

  console.log('Email sent:', info.messageId);

  return info;
};

export const sendOtpEmail = async ({ email, name, otp }) => {
  const info = await transporter.sendMail({
    from: `"BarbaeQ" <${env.EMAIL_USER}>`,
    to: email,
    subject: 'Your BarbaeQ Verification Code',
    html: `
      <div style="font-family: Arial;">
        <h2>Verify your email, ${name || 'User'}</h2>
        <p>Use the 6-digit OTP below to complete your registration. It expires in 5 minutes.</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">${otp}</p>
      </div>
    `,
  });

  console.log('OTP email sent:', info.messageId);

  return info;
};

export const sendPasswordResetOtpEmail = async ({ email, name, otp }) => {
  const info = await transporter.sendMail({
    from: `"BarbaeQ" <${env.EMAIL_USER}>`,
    to: email,
    subject: 'Reset Your BarbaeQ Password',
    html: `
      <div style="font-family: Arial;">
        <h2>Password Reset Request, ${name || 'User'}</h2>
        <p>Use the 6-digit OTP below to reset your BarbaeQ account password. It expires in 5 minutes.</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">${otp}</p>
        <p style="color: #666; font-size: 13px;">If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `,
  });

  console.log('Password reset OTP email sent:', info.messageId);

  return info;
};
