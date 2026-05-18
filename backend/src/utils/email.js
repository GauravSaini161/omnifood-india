const nodemailer = require('nodemailer');
const logger = require('./logger');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
    logger.info(`Email sent to ${to}`);
  } catch (err) {
    logger.error(`Email error: ${err.message}`);
  }
};

const welcomeEmail = (name, email) =>
  sendEmail({
    to: email,
    subject: 'Welcome to Omnifood 🥗',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#e2e8f0;padding:40px;border-radius:16px">
      <h1 style="color:#22c55e">Welcome, ${name}! 🎉</h1>
      <p>Thanks for joining Omnifood. Your healthy meal journey starts now.</p>
      <a href="${process.env.FRONTEND_URL}" style="display:inline-block;background:#22c55e;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px">Start Exploring →</a>
    </div>`,
  });

const orderConfirmEmail = (name, email, orderId, total) =>
  sendEmail({
    to: email,
    subject: `Order Confirmed #${orderId} 🥗`,
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#e2e8f0;padding:40px;border-radius:16px">
      <h1 style="color:#22c55e">Order Confirmed!</h1>
      <p>Hi ${name}, your order <strong>#${orderId}</strong> for <strong>$${total}</strong> is being prepared.</p>
      <p style="color:#94a3b8">Estimated delivery: 25–35 minutes</p>
    </div>`,
  });

const contactAckEmail = (name, email) =>
  sendEmail({
    to: email,
    subject: 'We received your message — Omnifood',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#e2e8f0;padding:40px;border-radius:16px">
      <h1 style="color:#22c55e">Thanks, ${name}!</h1>
      <p>We received your message and will get back to you within 24 hours.</p>
    </div>`,
  });

const resetPasswordEmail = (name, email, resetURL) =>
  sendEmail({
    to: email,
    subject: 'Reset your Omnifood password',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#0f172a;color:#e2e8f0;padding:40px;border-radius:16px">
      <h1 style="color:#22c55e">Password Reset</h1>
      <p>Hi ${name}, click the button below to reset your password. This link expires in 15 minutes.</p>
      <a href="${resetURL}" style="display:inline-block;background:#22c55e;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-top:16px">Reset Password →</a>
      <p style="color:#64748b;font-size:12px;margin-top:24px">If you didn't request this, ignore this email.</p>
    </div>`,
  });

module.exports = { sendEmail, welcomeEmail, orderConfirmEmail, contactAckEmail, resetPasswordEmail };
