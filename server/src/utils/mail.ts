import * as SibApiV3Sdk from "sib-api-v3-sdk";
import logger from "./logger";
import config from "../config/env";

const senderName = "Reyu Jewels";

const client = SibApiV3Sdk.ApiClient.instance;
const apiKeyAuth = client.authentications["api-key"];
apiKeyAuth.apiKey = config.brevo.apiKey;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

export const sendEmail = async (to: string, subject: string, htmlContent: string) => {
  if (!config.brevo.apiKey) {
    logger.warn("BREVO_API_KEY is not set. Email not sent.");
    return;
  }

  const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
  sendSmtpEmail.subject = subject;
  sendSmtpEmail.htmlContent = htmlContent;
  sendSmtpEmail.sender = { name: senderName, email: config.brevo.senderEmail };
  sendSmtpEmail.to = [{ email: to }];

  try {
    await apiInstance.sendTransacEmail(sendSmtpEmail);
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    logger.error("Error sending email via Brevo:", error);
    throw error;
  }
};

export const sendOtpEmail = async (to: string, otp: string) => {
  const subject = "Verification OTP - Reyu Jewels";
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
      <h2 style="color: #333;">Welcome to Reyu Jewels</h2>
      <p>Use the following OTP to verify your account:</p>
      <h1 style="color: #007bff; letter-spacing: 5px;">${otp}</h1>
      <p>This OTP is valid for 10 minutes. If you did not request this, please ignore this email.</p>
    </div>
  `;
  await sendEmail(to, subject, htmlContent);
};

export const sendResetPasswordEmail = async (to: string, resetLink: string) => {
  const subject = "Reset Your Password - Reyu Jewels";
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
      <h2 style="color: #333;">Password Reset Request</h2>
      <p>Click the button below to reset your password:</p>
      <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: #fff; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>This link is valid for 1 hour. If you did not request a password reset, please ignore this email.</p>
    </div>
  `;
  await sendEmail(to, subject, htmlContent);
};

export const sendOrderDetailsEmail = async (to: string, sale: any) => {
  const subject = `Order Confirmation - ${sale.orderId}`;

  const itemsHtml = sale.items.map((item: any) => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 14px;">${item.diamond?.data?.stoneId || 'N/A'}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 14px;">${item.diamond?.data?.shape || 'N/A'}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 14px;">${item.diamond?.data?.carat || 'N/A'}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 14px;">$${(item.pricePerCarat || 0).toLocaleString()}</td>
      <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 14px;">$${(item.finalPrice || 0).toLocaleString()}</td>
    </tr>
  `).join('');

  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #1a1a1a; color: #ffffff; padding: 30px 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 28px; letter-spacing: 1px;">ORDER CONFIRMED</h1>
        <p style="margin: 10px 0 0; opacity: 0.8; font-size: 16px;">Thank you for choosing Reyu Jewels</p>
      </div>
      
      <div style="padding: 30px 20px; color: #333;">
        <div style="margin-bottom: 30px; display: flex; justify-content: space-between; border-bottom: 2px solid #f4f4f4; padding-bottom: 15px;">
          <div style="flex: 1;">
            <strong style="color: #666; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Order ID</strong><br>
            <span style="font-size: 20px; font-weight: bold; color: #1a1a1a;">${sale.orderId}</span>
          </div>
          <div style="flex: 1; text-align: right;">
            <strong style="color: #666; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">Date</strong><br>
            <span style="font-size: 16px;">${new Date(sale.soldAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr style="background-color: #f9f9f9; text-align: left;">
              <th style="padding: 12px 10px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Stone ID</th>
              <th style="padding: 12px 10px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Shape</th>
              <th style="padding: 12px 10px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Carat</th>
              <th style="padding: 12px 10px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">$/Ct</th>
              <th style="padding: 12px 10px; font-size: 11px; color: #888; text-transform: uppercase; letter-spacing: 1px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div style="text-align: right; margin-top: 20px; padding: 20px; background-color: #1a1a1a; color: #ffffff; border-radius: 8px;">
          <p style="margin: 0; font-size: 12px; color: #aaa; text-transform: uppercase; letter-spacing: 1px;">Total Amount Paid</p>
          <h2 style="margin: 5px 0 0; font-size: 32px; font-weight: bold;">$${(sale.totalAmount || 0).toLocaleString()}</h2>
        </div>

        <div style="margin-top: 40px; text-align: center;">
          <p style="font-size: 15px; color: #555; line-height: 1.6;">
            We are preparing your order for shipment. You will receive another email with tracking details once your package is on its way.
          </p>
          <div style="margin-top: 20px;">
            <a href="${config.clientUrl}/user/orders" 
               style="display: inline-block; padding: 14px 30px; background-color: #1a1a1a; color: #ffffff; text-decoration: none; border-radius: 4px; font-weight: 600; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">
              View Order Details
            </a>
          </div>
        </div>
      </div>
      
      <div style="background-color: #f4f4f4; padding: 30px 20px; text-align: center; font-size: 12px; color: #777; line-height: 1.5;">
        <p style="margin: 0;">&copy; ${new Date().getFullYear()} Reyu Jewels. All rights reserved.</p>
        <p style="margin: 5px 0 0;">123 Jewel Street, Luxury City, Diamond District</p>
        <p style="margin: 10px 0 0; font-style: italic;">This is an automated message regarding your order. Please do not reply directly to this email.</p>
      </div>
    </div>
  `;
  await sendEmail(to, subject, htmlContent);
};

export const sendContactUserEmail = async (to: string, fullName: string) => {
  const subject = "Feedback Received - Reyu Jewels";
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #1a1a1a; color: #ffffff; padding: 30px 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">WE'VE RECEIVED YOUR MESSAGE</h1>
      </div>
      
      <div style="padding: 30px 20px; color: #333; line-height: 1.6;">
        <p>Dear ${fullName},</p>
        <p>Thank you for reaching out to Reyu Jewels. We have received your feedback/message and it has been forwarded to our support team.</p>
        <p>Our team will review your inquiry and get back to you as soon as possible.</p>
        
        <div style="margin-top: 30px; padding: 20px; background-color: #f9f9f9; border-radius: 8px; border-left: 4px solid #1a1a1a;">
          <p style="margin: 0; font-style: italic; color: #555;">
            "Your feedback is valuable to us as we strive to provide the best possible experience for our customers."
          </p>
        </div>

        <p style="margin-top: 30px;">Best regards,<br><strong>The Reyu Jewels Team</strong></p>
      </div>
      
      <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 12px; color: #777;">
        <p style="margin: 0;">&copy; ${new Date().getFullYear()} Reyu Jewels. All rights reserved.</p>
      </div>
    </div>
  `;
  await sendEmail(to, subject, htmlContent);
};

export const sendContactAdminEmail = async (contactData: any) => {
  const adminEmail = config.brevo.adminEmail;
  const subject = `New Contact Request - ${contactData.fullName}`;
  const htmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #d32f2f; color: #ffffff; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 20px; letter-spacing: 1px;">NEW CONTACT MESSAGE</h1>
      </div>
      
      <div style="padding: 30px 20px; color: #333;">
        <p>A new contact request has been submitted on the platform.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold; width: 30%;">Full Name</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${contactData.fullName}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Email</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${contactData.email}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-weight: bold;">Phone</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee;">${contactData.phoneNo}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; vertical-align: top;">Message</td>
            <td style="padding: 10px;">${contactData.message}</td>
          </tr>
        </table>
        
        <div style="margin-top: 30px; text-align: center;">
          <a href="${config.clientUrl}/admin/contacts" 
             style="display: inline-block; padding: 12px 25px; background-color: #1a1a1a; color: #ffffff; text-decoration: none; border-radius: 4px; font-weight: bold;">
            View in Admin Panel
          </a>
        </div>
      </div>
    </div>
  `;
  await sendEmail(adminEmail, subject, htmlContent);
};
