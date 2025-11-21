# backend/routes/auth.py

from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from utils.email_sender import email_sender
from utils.otp_manager import otp_manager
import json
import os
import bcrypt
from datetime import datetime
import uuid

def init_auth_routes(config):
    """Initialize auth routes"""
    bp = Blueprint('auth', __name__)
    
    # Helper functions
    def load_users():
        """Load users from JSON"""
        if os.path.exists(config.USERS_FILE):
            with open(config.USERS_FILE, 'r') as f:
                return json.load(f)
        return []
    
    def save_users(users):
        """Save users to JSON"""
        os.makedirs(os.path.dirname(config.USERS_FILE), exist_ok=True)
        with open(config.USERS_FILE, 'w') as f:
            json.dump(users, f, indent=2)
    
    def find_user(email):
        """Find user by email"""
        users = load_users()
        return next((u for u in users if u['email'] == email), None)
    
    
    # ============== REGISTER ==============
    @bp.route('/register', methods=['POST'])
    def register():
        """Register new user - sends OTP"""
        try:
            data = request.get_json()
            email = data.get('email', '').strip().lower()
            name = data.get('name', '').strip()
            password = data.get('password', '')
            
            if not email or not name or not password:
                return jsonify({'error': 'Missing required fields'}), 400
            
            # Check if user exists
            if find_user(email):
                return jsonify({'error': 'Email already registered'}), 400
            
            # Generate OTP
            otp = otp_manager.create_otp(email, config.OTP_EXPIRY_MINUTES)
            
            # Send OTP email
            success, error = email_sender.send_otp_email(email, otp, name)
            
            if not success:
                return jsonify({'error': f'Failed to send OTP: {error}'}), 500
            
            return jsonify({
                'message': 'OTP sent to your email',
                'email': email,
                'next_step': 'verify_otp'
            }), 200
        
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    
    # ============== VERIFY OTP (REGISTER) ==============
    @bp.route('/register/verify-otp', methods=['POST'])
    def verify_register_otp():
        """Verify OTP and complete registration"""
        try:
            data = request.get_json()
            email = data.get('email', '').strip().lower()
            otp = data.get('otp', '').strip()
            name = data.get('name', '').strip()
            password = data.get('password', '')
            
            if not email or not otp or not name or not password:
                return jsonify({'error': 'Missing required fields'}), 400
            
            # Verify OTP
            valid, message = otp_manager.verify_otp(email, otp, config.MAX_OTP_ATTEMPTS)
            
            if not valid:
                return jsonify({'error': message}), 400
            
            # Hash password
            hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
            
            # Create user
            user = {
                'id': str(uuid.uuid4()),
                'email': email,
                'name': name,
                'password': hashed.decode('utf-8'),
                'verified': True,
                'created_at': datetime.utcnow().isoformat()
            }
            
            # Save user
            users = load_users()
            users.append(user)
            save_users(users)
            
            # Create JWT token
            access_token = create_access_token(
                identity=user['id'],
                additional_claims={'email': email}
            )
            
            return jsonify({
                'message': 'Registration successful!',
                'access_token': access_token,
                'user': {
                    'id': user['id'],
                    'email': user['email'],
                    'name': user['name']
                }
            }), 201
        
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    
    # ============== LOGIN ==============
    @bp.route('/login', methods=['POST'])
    def login():
        """Login user - sends OTP"""
        try:
            data = request.get_json()
            email = data.get('email', '').strip().lower()
            password = data.get('password', '')
            
            if not email or not password:
                return jsonify({'error': 'Email and password required'}), 400
            
            # Find user
            user = find_user(email)
            
            if not user:
                return jsonify({'error': 'Invalid credentials'}), 401
            
            # Verify password
            if not bcrypt.checkpw(password.encode('utf-8'), user['password'].encode('utf-8')):
                return jsonify({'error': 'Invalid credentials'}), 401
            
            # Generate OTP
            otp = otp_manager.create_otp(email, config.OTP_EXPIRY_MINUTES)
            
            # Send OTP email
            success, error = email_sender.send_otp_email(email, otp, user['name'])
            
            if not success:
                return jsonify({'error': f'Failed to send OTP: {error}'}), 500
            
            return jsonify({
                'message': 'OTP sent to your email',
                'email': email,
                'next_step': 'verify_otp'
            }), 200
        
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    
    # ============== VERIFY OTP (LOGIN) ==============
    @bp.route('/login/verify-otp', methods=['POST'])
    def verify_login_otp():
        """Verify OTP and complete login"""
        try:
            data = request.get_json()
            email = data.get('email', '').strip().lower()
            otp = data.get('otp', '').strip()
            
            if not email or not otp:
                return jsonify({'error': 'Email and OTP required'}), 400
            
            # Verify OTP
            valid, message = otp_manager.verify_otp(email, otp, config.MAX_OTP_ATTEMPTS)
            
            if not valid:
                return jsonify({'error': message}), 400
            
            # Find user
            user = find_user(email)
            
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            # Create JWT token
            access_token = create_access_token(
                identity=user['id'],
                additional_claims={'email': email}
            )
            
            return jsonify({
                'message': 'Login successful!',
                'access_token': access_token,
                'user': {
                    'id': user['id'],
                    'email': user['email'],
                    'name': user['name']
                }
            }), 200
        
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    
    # ============== RESEND OTP ==============
    @bp.route('/resend-otp', methods=['POST'])
    def resend_otp():
        """Resend OTP to email"""
        try:
            data = request.get_json()
            email = data.get('email', '').strip().lower()
            
            if not email:
                return jsonify({'error': 'Email required'}), 400
            
            # Find user (for name)
            user = find_user(email)
            name = user['name'] if user else 'User'
            
            # Generate new OTP
            otp = otp_manager.resend_otp(email, config.OTP_EXPIRY_MINUTES)
            
            # Send OTP email
            success, error = email_sender.send_otp_email(email, otp, name)
            
            if not success:
                return jsonify({'error': f'Failed to send OTP: {error}'}), 500
            
            return jsonify({
                'message': 'New OTP sent to your email'
            }), 200
        
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    return bp
