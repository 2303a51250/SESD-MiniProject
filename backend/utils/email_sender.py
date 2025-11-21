# backend/utils/email_sender.py

from flask_mail import Mail, Message
import traceback

mail = Mail()

class EmailSender:
    """Email sending service"""
    
    def __init__(self):
        self.mail = mail
    
    def init_app(self, app):
        """Initialize with Flask app"""
        self.mail.init_app(app)
        
        # Print email configuration for debugging
        print("\n" + "="*60)
        print("📧 EMAIL CONFIGURATION")
        print("="*60)
        print(f"MAIL_SERVER: {app.config.get('MAIL_SERVER')}")
        print(f"MAIL_PORT: {app.config.get('MAIL_PORT')}")
        print(f"MAIL_USE_TLS: {app.config.get('MAIL_USE_TLS')}")
        print(f"MAIL_USERNAME: {app.config.get('MAIL_USERNAME')}")
        print(f"MAIL_PASSWORD: {'*' * len(str(app.config.get('MAIL_PASSWORD', '')))}")
        print("="*60 + "\n")
    
    def send_otp_email(self, recipient_email, otp, user_name="User"):
        """Send OTP via email"""
        try:
            # Debug: Print what we're about to send
            print("\n" + "="*60)
            print("📧 ATTEMPTING TO SEND OTP EMAIL")
            print("="*60)
            print(f"To: {recipient_email}")
            print(f"OTP: {otp}")
            print(f"User: {user_name}")
            print("="*60)
            
            subject = "Your OTP Code - Health Monitor"
            
            # Simplified HTML for better deliverability
            html_body = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
                                
                                <!-- Header -->
                                <tr>
                                    <td style="background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%); padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 24px;">🔐 OTP Verification</h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px; text-align: center;">
                                        <p style="color: #666666; font-size: 16px; margin: 0 0 10px 0;">
                                            Hi <strong>{user_name}</strong>!
                                        </p>
                                        
                                        <p style="color: #666666; font-size: 14px; margin: 20px 0;">
                                            Your One-Time Password (OTP) for login verification is:
                                        </p>
                                        
                                        <!-- OTP Box -->
                                        <div style="background-color: #f8f8f8; border: 2px dashed #000000; border-radius: 8px; padding: 20px; margin: 30px 0;">
                                            <div style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #000000; font-family: 'Courier New', monospace;">
                                                {otp}
                                            </div>
                                        </div>
                                        
                                        <p style="color: #666666; font-size: 14px; margin: 20px 0;">
                                            Enter this code to complete your authentication.
                                        </p>
                                        
                                        <!-- Warning Box -->
                                        <div style="background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; text-align: left; border-radius: 4px;">
                                            <p style="margin: 0; color: #856404; font-size: 13px;">
                                                <strong>⚠️ Important:</strong>
                                            </p>
                                            <ul style="margin: 10px 0 0 0; padding-left: 20px; color: #856404; font-size: 13px;">
                                                <li>This OTP is valid for <strong>5 minutes</strong></li>
                                                <li>Do not share this code with anyone</li>
                                                <li>If you didn't request this, ignore this email</li>
                                            </ul>
                                        </div>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f8f8f8; padding: 20px; text-align: center;">
                                        <p style="color: #999999; font-size: 12px; margin: 0;">
                                            © 2025 Health Monitor. All rights reserved.
                                        </p>
                                        <p style="color: #999999; font-size: 12px; margin: 5px 0 0 0;">
                                            This is an automated email. Please do not reply.
                                        </p>
                                    </td>
                                </tr>
                                
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
            """
            
            # Plain text version (fallback)
            text_body = f"""
            Hi {user_name}!
            
            Your OTP for Health Monitor is: {otp}
            
            This code is valid for 5 minutes.
            
            If you didn't request this, please ignore this email.
            
            © 2025 Health Monitor
            """
            
            # Create message
            message = Message(
                subject=subject,
                recipients=[recipient_email],
                html=html_body,
                body=text_body
            )
            
            # Send email
            self.mail.send(message)
            
            # Success message
            print("\n✅ EMAIL SENT SUCCESSFULLY!")
            print(f"Check {recipient_email} inbox (and spam folder)")
            print("="*60 + "\n")
            
            return True, None
            
        except Exception as e:
            # Detailed error logging
            error_msg = str(e)
            print("\n❌ EMAIL SENDING FAILED!")
            print("="*60)
            print(f"Error Type: {type(e).__name__}")
            print(f"Error Message: {error_msg}")
            print("\nFull Traceback:")
            print(traceback.format_exc())
            print("="*60 + "\n")
            
            # Common error solutions
            if "Username and Password not accepted" in error_msg:
                print("💡 SOLUTION: Regenerate Gmail App Password")
                print("   Go to: https://myaccount.google.com/apppasswords\n")
            elif "STARTTLS" in error_msg:
                print("💡 SOLUTION: Check MAIL_USE_TLS=True in .env\n")
            elif "Connection refused" in error_msg or "timed out" in error_msg:
                print("💡 SOLUTION: Check firewall/antivirus blocking port 587\n")
            
            return False, error_msg


# Global instance - THIS LINE IS CRUCIAL!
email_sender = EmailSender()
