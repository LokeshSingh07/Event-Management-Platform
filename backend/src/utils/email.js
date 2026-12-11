const nodemailer = require('nodemailer');

const sendRegistrationEmail = async ({ to, participantName, eventName, eventDate, venue, registrationId, ticketCategory }) => {
  if (!to) return;

  const subject = `Registration Confirmed: ${eventName}`;
  const text = [
    `Hello ${participantName || 'Participant'},`,
    '',
    `Your registration for "${eventName}" is confirmed!`,
    `Registration ID: ${registrationId}`,
    `Ticket Category: ${ticketCategory}`,
    `Date: ${new Date(eventDate).toDateString()}`,
    `Venue: ${venue}`,
    '',
    'Thank you for registering!',
  ].join('\n');

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('--- Confirmation Email (SMTP not configured, logged locally) ---');
    console.log(`To: ${to}\nSubject: ${subject}\n${text}`);
    console.log('----------------------------------------------------------------');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    });
  } catch (err) {
    console.error('Failed to send confirmation email:', err.message);
  }
};

module.exports = { sendRegistrationEmail };