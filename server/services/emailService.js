const { createTransporter, isMailerConfigured } = require('../config/mailer');

const sendEmail = async ({ to, subject, html, text }) => {
  if (!isMailerConfigured()) {
    console.info(`[Email skipped — SMTP credentials not configured] To: ${to} | Subject: ${subject}`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  try {
    const transporter = createTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      html,
      text,
    });
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email send error:', err.message);
    return { sent: false, reason: err.message };
  }
};

module.exports = { sendEmail };
