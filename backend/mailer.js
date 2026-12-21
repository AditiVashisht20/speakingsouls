const nodemailer = require("nodemailer");
require("dotenv").config();

// Debug
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS exists:", !!process.env.EMAIL_PASS);
console.log("EMAIL_PASS length:", process.env.EMAIL_PASS?.length);

// --------------------------------------------------
// Gmail Transporter
// --------------------------------------------------

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// --------------------------------------------------
// Test SMTP connection
// --------------------------------------------------

transporter.verify((error, success) => {
  if (error) {
    console.error("❌ SMTP connection failed:");
    console.error(error);
  } else {
    console.log("✅ SMTP connection successful!");
  }
});

// --------------------------------------------------
// HTML Email Template
// --------------------------------------------------

// "2026-12-25" -> "25-12-2026" (same date format as the website).
const toDMY = (value) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || '').trim());
  return m ? `${m[3]}-${m[2]}-${m[1]}` : value;
};

function bookingConfirmationTemplate({
  user_name,
  event_name,
  event_date,
  event_city,
  phone_number,
}) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">

      <h2 style="text-align: center;">
        Booking Confirmed 🎉
      </h2>

      <p>Hi <strong>${user_name}</strong>,</p>

      <p>
        Your booking has been successfully confirmed for:
      </p>

      <div style="padding: 15px; border: 1px solid #ddd; border-radius: 8px;">

        <p>
          <strong>Event:</strong> ${event_name}
        </p>

        <p>
          <strong>Date:</strong> ${toDMY(event_date)}
        </p>

        <p>
          <strong>City:</strong> ${event_city}
        </p>

        <p>
          <strong>Phone:</strong> ${phone_number}
        </p>

      </div>

      <p>
        We look forward to seeing you at the event!
      </p>

      <p>
        Regards,<br>
        <strong>Speaking Souls Events</strong>
      </p>

    </div>
  `;
}

// --------------------------------------------------
// Send Confirmation Email
// --------------------------------------------------

async function sendBookingConfirmation({
  to,
  user_name,
  event_name,
  event_date,
  event_city,
  phone_number,
}) {
  const mailOptions = {
    from: `"Speaking Souls Events" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: `Booking Confirmed - ${event_name}`,

    html: bookingConfirmationTemplate({
      user_name,
      event_name,
      event_date,
      event_city,
      phone_number,
    }),
  };

  try {
    const info = await transporter.sendMail(mailOptions);

    console.log(
      `✅ Confirmation email sent to ${to} - Message ID: ${info.messageId}`
    );

    return {
      success: true,
    };
  } catch (error) {
    console.error("❌ Failed to send confirmation email:");
    console.error(error);

    return {
      success: false,
      error: error.message,
    };
  }
}

module.exports = {
  sendBookingConfirmation,
};