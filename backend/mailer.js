const nodemailer = require("nodemailer");
require("dotenv").config();

// -- Transporter ------------------------------------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// -- HTML Email Template ----------------------------------------
function bookingConfirmationTemplate({ user_name, event_name, event_date, event_city, phone_number }) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>Booking Confirmation</title>
    <style>
      body { margin: 0; padding: 0; background: #f4f2fb; font-family: Arial, sans-serif; }
      .wrapper { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 8px 32px rgba(108,43,217,0.12); }
      .header { background: linear-gradient(135deg, #f5c518 0%, #ffaa00 60%, #f97316 100%); padding: 36px 32px; text-align: center; }
      .header h1 { margin: 0; font-size: 28px; color: #1a1200; letter-spacing: -0.5px; }
      .header p { margin: 8px 0 0; font-size: 14px; color: rgba(26,18,0,0.7); }
      .body { padding: 36px 32px; }
      .greeting { font-size: 18px; font-weight: 700; color: #1a1200; margin-bottom: 8px; }
      .subtext { font-size: 14px; color: #666; line-height: 1.6; margin-bottom: 28px; }
      .details-card { background: #faf8ff; border: 1.5px solid #e0d8f5; border-radius: 12px; padding: 20px 24px; margin-bottom: 28px; }
      .details-card h3 { margin: 0 0 16px; font-size: 15px; color: #6c2bd9; text-transform: uppercase; letter-spacing: 0.5px; }
      .detail-row { display: flex; justify-content: space-between; gap: 16px; padding: 8px 0; border-bottom: 1px solid #ede8fa; font-size: 14px; }
      .detail-row:last-child { border-bottom: none; }
      .detail-label { color: #888; font-weight: 600; }
      .detail-value { color: #1a1200; font-weight: 700; text-align: right; }
      .badge { display: inline-block; background: linear-gradient(135deg, #f5c518, #ffaa00); color: #1a1200; font-weight: 700; font-size: 13px; padding: 6px 18px; border-radius: 50px; margin-bottom: 28px; }
      .note { font-size: 13px; color: #999; line-height: 1.6; }
      .footer { background: #1a1200; padding: 24px 32px; text-align: center; }
      .footer p { margin: 0; font-size: 12px; color: rgba(255,255,255,0.5); }
      .footer strong { color: #f5c518; }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <div class="header">
        <h1>Booking Confirmed!</h1>
        <p>Speaking Souls Events</p>
      </div>
      <div class="body">
        <p class="greeting">Hey ${user_name}!</p>
        <p class="subtext">Your seat has been reserved. We are thrilled to have you join us. Here is a summary of your booking:</p>
        <span class="badge">Reservation Confirmed</span>
        <div class="details-card">
          <h3>Booking Details</h3>
          <div class="detail-row"><span class="detail-label">Event</span><span class="detail-value">${event_name}</span></div>
          <div class="detail-row"><span class="detail-label">Date</span><span class="detail-value">${event_date}</span></div>
          <div class="detail-row"><span class="detail-label">City</span><span class="detail-value">${event_city}</span></div>
          <div class="detail-row"><span class="detail-label">Name</span><span class="detail-value">${user_name}</span></div>
          <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">${phone_number}</span></div>
        </div>
        <p class="note">Please carry this email or your phone number to the venue for verification.<br/>For any queries, reach out to us at aditivashisht20211@gmail.com</p>
      </div>
      <div class="footer">
        <p>2025 <strong>Speaking Souls</strong> - All rights reserved</p>
        <p style="margin-top:6px;">You received this because you made a reservation on our platform.</p>
      </div>
    </div>
  </body>
  </html>
  `;
}

// -- Send Confirmation Mail -------------------------------------
async function sendBookingConfirmation({ to, user_name, event_name, event_date, event_city, phone_number }) {
  const mailOptions = {
    from: `"Speaking Souls Events" <${process.env.EMAIL_USER}>`,
    to,
    subject: `Booking Confirmed - ${event_name}`,
    html: bookingConfirmationTemplate({ user_name, event_name, event_date, event_city, phone_number }),
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Confirmation email sent to ${to} - Message ID: ${info.messageId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to send confirmation email:", error.message);
    return { success: false, error: error.message };
  }
}

module.exports = { sendBookingConfirmation };
