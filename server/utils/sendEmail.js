import SibApiV3Sdk from "sib-api-v3-sdk";

const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications["api-key"];
apiKey.apiKey = process.env.BREVO_API_KEY;

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

export const sendOTPEmail = async (email, otp) => {
  const sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();
  sendSmtpEmail.to = [{ email }];
  sendSmtpEmail.sender = { email: process.env.BREVO_USER, name: "Vista Realty" };
  sendSmtpEmail.subject = "Password Reset OTP";
  sendSmtpEmail.htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
      <div style="background: #7065F0; padding: 30px; text-align: center;">
        <h1 style="color: white; margin: 0;">Vista Realty</h1>
      </div>
      <div style="padding: 40px 30px;">
        <h2 style="color: #111827;">Password Reset Request</h2>
        <p style="color: #6B7280;">Use the OTP below to reset your password.</p>
        <div style="background: #F3F4F6; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
          <h1 style="letter-spacing: 12px; color: #7065F0; font-size: 36px; margin: 0;">${otp}</h1>
        </div>
        <p style="color: #6B7280;">Expires in <strong>10 minutes</strong>. If you didn't request this, ignore this email.</p>
      </div>
      <div style="background: #F9FAFB; padding: 20px; text-align: center;">
        <p style="color: #9CA3AF; font-size: 12px;">© 2026 Vista Realty. All rights reserved.</p>
      </div>
    </div>
  `;
  await apiInstance.sendTransacEmail(sendSmtpEmail);
};
