const nodemailer = require("nodemailer");
const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM } = require("./env");

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: EMAIL_PORT === 465, // true for 465, false for other ports
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASSWORD,
  },
});

/**
 * Send password reset email
 * @param {string} to - Recipient email
 * @param {string} resetToken - Reset token
 * @param {string} userName - User's name
 */
const sendPasswordResetEmail = async (to, resetToken, userName) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  
  const mailOptions = {
    from: EMAIL_FROM,
    to: to,
    subject: "Password Reset Request",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
          .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background-color: #4CAF50; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
            margin: 20px 0;
          }
          .token-box {
            background-color: #fff;
            border: 2px dashed #4CAF50;
            padding: 15px;
            text-align: center;
            font-size: 18px;
            font-weight: bold;
            letter-spacing: 2px;
            margin: 20px 0;
          }
          .footer { text-align: center; margin-top: 20px; color: #777; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>We received a request to reset your password. You can reset your password using the token below:</p>
            
            <div class="token-box">
              ${resetToken}
            </div>
            
            <p><strong>This token will expire in 15 minutes.</strong></p>
            
            <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
            
            <p>For security reasons, this link will expire after one use.</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Inventory Management System. All rights reserved.</p>
            <p>This is an automated email. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Password reset email sent to ${to}`);
    
    // If using Ethereal, log the preview URL
    if (EMAIL_HOST === 'smtp.ethereal.email') {
      console.log('');
      console.log('📧 ===== ETHEREAL EMAIL =====');
      console.log('Preview URL:', nodemailer.getTestMessageUrl(info));
      console.log('Reset Token:', resetToken);
      console.log('============================');
      console.log('');
    }
    
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send password reset email");
  }
};

/**
 * Send welcome email
 * @param {string} to - Recipient email
 * @param {string} userName - User's name
 */
const sendWelcomeEmail = async (to, userName) => {
  const mailOptions = {
    from: EMAIL_FROM,
    to: to,
    subject: "Welcome to Inventory Management System",
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { background-color: #f9f9f9; padding: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome!</h1>
          </div>
          <div class="content">
            <p>Hello ${userName},</p>
            <p>Welcome to the Inventory Management System! Your account has been successfully created.</p>
            <p>You can now log in and start using the system.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${to}`);
    
    // If using Ethereal, log the preview URL
    if (EMAIL_HOST === 'smtp.ethereal.email') {
      console.log('📧 Ethereal Preview URL:', nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.error("Error sending welcome email:", error);
    // Don't throw error for welcome email - it's not critical
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendWelcomeEmail,
  transporter
};
