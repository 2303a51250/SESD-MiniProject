# backend/utils/otp_manager.py

import random
import string
from datetime import datetime, timedelta

class OTPManager:
    """Manage OTP generation and validation"""
    
    def __init__(self):
        self.otps = {}  # In-memory OTP storage {email: {otp, expires_at, attempts}}
    
    def generate_otp(self, length=6):
        """Generate random OTP"""
        return ''.join(random.choices(string.digits, k=length))
    
    def create_otp(self, email, expiry_minutes=5):
        """Create and store OTP for email"""
        otp = self.generate_otp()
        expires_at = datetime.utcnow() + timedelta(minutes=expiry_minutes)
        
        self.otps[email] = {
            'otp': otp,
            'expires_at': expires_at,
            'attempts': 0,
            'created_at': datetime.utcnow()
        }
        
        return otp
    
    def verify_otp(self, email, entered_otp, max_attempts=3):
        """Verify OTP"""
        if email not in self.otps:
            return False, 'OTP not found or expired'
        
        otp_data = self.otps[email]
        
        # Check expiry
        if datetime.utcnow() > otp_data['expires_at']:
            del self.otps[email]
            return False, 'OTP expired'
        
        # Check attempts
        if otp_data['attempts'] >= max_attempts:
            del self.otps[email]
            return False, f'Maximum {max_attempts} attempts exceeded'
        
        # Increment attempts
        otp_data['attempts'] += 1
        
        # Verify OTP
        if otp_data['otp'] == entered_otp:
            del self.otps[email]
            return True, 'OTP verified successfully'
        else:
            remaining = max_attempts - otp_data['attempts']
            return False, f'Invalid OTP. {remaining} attempts remaining'
    
    def resend_otp(self, email, expiry_minutes=5):
        """Resend OTP (generates new one)"""
        return self.create_otp(email, expiry_minutes)
    
    def clear_otp(self, email):
        """Clear OTP for email"""
        if email in self.otps:
            del self.otps[email]

# Global instance - THIS LINE IS CRUCIAL!
otp_manager = OTPManager()
