// Test SMTP Configuration
// Jalankan: node test-email.js

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'YOUR_EMAIL@gmail.com', // Ganti dengan email Anda
    pass: 'YOUR_APP_PASSWORD'      // Ganti dengan App Password Gmail
  }
});

async function testEmail() {
  try {
    const info = await transporter.sendMail({
      from: '"BangunKarya" <YOUR_EMAIL@gmail.com>',
      to: 'test@example.com', // Ganti dengan email test Anda
      subject: 'Test Email OTP',
      text: 'Kode OTP Anda: 123456',
      html: '<b>Kode OTP Anda: 123456</b>'
    });

    console.log('✅ Email berhasil dikirim!');
    console.log('Message ID:', info.messageId);
  } catch (error) {
    console.error('❌ Error mengirim email:', error);
  }
}

testEmail();
