import nodemailer from 'nodemailer';

// Create email transporter
const createEmailTransporter = async () => {
  try {
    // For development, create a test account
    if (process.env.DEV_MODE === 'development') {
      const testAccount = await nodemailer.createTestAccount();
      console.log('🔧 Test email account created:');
      console.log('   Email:', testAccount.user);
      console.log('   Password:', testAccount.pass);
      console.log('   Preview URL: (will show after sending)');
      
      return nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }
    
    // For production, use Gmail
    return nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  } catch (error) {
    console.error('Failed to create email transporter:', error);
    throw error;
  }
};

// Send email function
export const sendEmail = async (to, subject, htmlContent) => {
  try {
    const transporter = await createEmailTransporter();
    
    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@agrimart.com',
      to: to,
      subject: subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
    
    // In development, show preview URL
    if (process.env.DEV_MODE === 'development' && nodemailer.getTestMessageUrl(info)) {
      console.log('📧 Email preview URL:', nodemailer.getTestMessageUrl(info));
    }
    
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, message: error.message };
  }
};

// Send OTP email template
export const sendOTPEmail = async (email, otp) => {
  const subject = 'ArovaStore - OTP Verification';
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #2c3e50; text-align: center;">ArovaStore - OTP Verification</h2>
      <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="font-size: 16px; color: #333;">Hello,</p>
        <p style="font-size: 16px; color: #333;">Your One-Time Password (OTP) for ArovaStore is:</p>
        <div style="text-align: center; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; color: #27ae60; background-color: #e8f5e8; padding: 15px 25px; border-radius: 5px; display: inline-block;">${otp}</span>
        </div>
        <p style="font-size: 14px; color: #666;">This OTP will expire in 10 minutes.</p>
        <p style="font-size: 14px; color: #666;">If you didn't request this OTP, please ignore this email.</p>
      </div>
      <div style="text-align: center; margin-top: 30px;">
        <p style="font-size: 12px; color: #999;">© 2024 ArovaStore. All rights reserved.</p>
        <p style="font-size: 12px; color: #999;">Your farm-to-table solution</p>
      </div>
    </div>
  `;
  
  return await sendEmail(email, subject, htmlContent);
};
