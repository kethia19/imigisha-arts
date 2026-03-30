import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendPasswordResetEmail(email, otp, fullName) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Imigisha Arts <onboarding@resend.dev>',
      to: [email],
      subject: 'Reset Your Imigisha Arts Password',
      html: `
        <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 40px 28px; background: #faf8f5; border-radius: 12px;">
          <h1 style="color: #2d5016; font-size: 22px; margin-bottom: 6px;">Imigisha Arts</h1>
          <p style="color: #888; font-size: 13px; margin-bottom: 28px;">Empowering African Women Artists</p>
          <hr style="border: none; border-top: 1px solid #e8dfd3; margin-bottom: 28px;" />
          <p style="color: #333; font-size: 15px;">Hello ${fullName},</p>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">Use the code below to reset your password. It expires in 10 minutes.</p>
          <div style="text-align: center; margin: 28px 0;">
            <span style="display: inline-block; background: #2d5016; color: #fff; font-size: 30px; letter-spacing: 8px; padding: 14px 28px; border-radius: 8px; font-weight: bold;">${otp}</span>
          </div>
          <p style="color: #888; font-size: 12px; text-align: center;">If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });
    if (error) { console.error('Resend error:', error); return false; }
    return true;
  } catch (error) {
    console.error('Email send failed:', error);
    return false;
  }
}

export async function sendOTPEmail(email, otp, fullName) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Imigisha Arts <onboarding@resend.dev>',
      to: [email],
      subject: 'Verify Your Imigisha Arts Account',
      html: `
        <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; padding: 40px 28px; background: #faf8f5; border-radius: 12px;">
          <h1 style="color: #2d5016; font-size: 22px; margin-bottom: 6px;">✦ Imigisha Arts</h1>
          <p style="color: #888; font-size: 13px; margin-bottom: 28px;">Empowering African Women Artists</p>
          <hr style="border: none; border-top: 1px solid #e8dfd3; margin-bottom: 28px;" />
          <p style="color: #333; font-size: 15px;">Hello ${fullName},</p>
          <p style="color: #555; font-size: 14px; line-height: 1.6;">Use the code below to verify your email and activate your account:</p>
          <div style="text-align: center; margin: 28px 0;">
            <span style="display: inline-block; background: #2d5016; color: #fff; font-size: 30px; letter-spacing: 8px; padding: 14px 28px; border-radius: 8px; font-weight: bold;">${otp}</span>
          </div>
          <p style="color: #888; font-size: 12px; text-align: center;">This code expires in 10 minutes.</p>
          <hr style="border: none; border-top: 1px solid #e8dfd3; margin: 28px 0;" />
          <p style="color: #aaa; font-size: 11px; text-align: center;">If you did not request this, please ignore this email.</p>
        </div>
      `,
    });

    if (error) {
      console.error('Resend error:', error);
      return false;
    }

    console.log('Email sent:', data?.id);
    return true;
  } catch (error) {
    console.error('Email send failed:', error);
    return false;
  }
}
