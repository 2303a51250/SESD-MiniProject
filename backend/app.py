# backend/app.py

from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

print("\n" + "="*60)
print("Starting Health Monitor API...")
print("="*60)

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Debug: Print Flask config
print("\n🔍 Flask Mail Configuration:")
print("="*60)
print(f"MAIL_SERVER: {app.config.get('MAIL_SERVER')}")
print(f"MAIL_PORT: {app.config.get('MAIL_PORT')}")
print(f"MAIL_USE_TLS: {app.config.get('MAIL_USE_TLS')}")
print(f"MAIL_USERNAME: {app.config.get('MAIL_USERNAME')}")
password = app.config.get('MAIL_PASSWORD')
if password:
    print(f"MAIL_PASSWORD: {password[:4]}****{password[-4:]} (Length: {len(password)})")
else:
    print("MAIL_PASSWORD: ❌ NOT SET!")
print("="*60 + "\n")

# Initialize extensions
jwt = JWTManager(app)
CORS(app, origins=Config.CORS_ORIGINS.split(','))

# Initialize email sender
from utils.email_sender import email_sender
email_sender.init_app(app)

# Create data folder
os.makedirs(Config.DATA_FOLDER, exist_ok=True)

# Register routes
from routes.auth import init_auth_routes
app.register_blueprint(init_auth_routes(Config), url_prefix='/api/auth')


# Root endpoint
@app.route('/')
def index():
    return jsonify({
        'message': 'Health Monitor API - OTP Authentication',
        'version': '1.0.0',
        'status': 'running'
    }), 200


# Health check
@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy'}), 200


# Test email endpoint
@app.route('/api/test-email', methods=['POST'])
def test_email():
    """Test email sending"""
    try:
        data = request.get_json() or {}
        test_email_addr = data.get('email', Config.MAIL_USERNAME)
        
        print(f"\n🧪 Testing email to: {test_email_addr}")
        
        success, error = email_sender.send_otp_email(test_email_addr, "123456", "Test User")
        
        if success:
            return jsonify({
                'message': f'Test email sent to {test_email_addr}',
                'note': 'Check inbox and SPAM folder!'
            }), 200
        else:
            print(f"❌ Error: {error}")
            return jsonify({'error': f'Failed: {error}'}), 500
    except Exception as e:
        print(f"❌ Exception: {e}")
        return jsonify({'error': str(e)}), 500


# JWT error handlers
@jwt.expired_token_loader
def expired_token(jwt_header, jwt_payload):
    return jsonify({'error': 'Token expired'}), 401

@jwt.invalid_token_loader
def invalid_token(error):
    return jsonify({'error': 'Invalid token'}), 401

@jwt.unauthorized_loader
def unauthorized(error):
    return jsonify({'error': 'Missing token'}), 401


if __name__ == '__main__':
    print("="*60)
    print("✅ Server Ready!")
    print("="*60)
    print(f"Environment: {Config.DEBUG and 'DEVELOPMENT' or 'PRODUCTION'}")
    print(f"Email: {Config.MAIL_USERNAME}")
    print(f"OTP Expiry: {Config.OTP_EXPIRY_MINUTES} minutes")
    print(f"Running on: http://0.0.0.0:5000")
    print("="*60 + "\n")
    
    app.run(debug=Config.DEBUG, host='0.0.0.0', port=5000)
