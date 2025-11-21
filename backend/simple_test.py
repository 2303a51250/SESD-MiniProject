import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Your exact credentials
gmail_user = "reddysaisiri561@gmail.com"
gmail_password = "wqhxwpmkcbbomprm"  # NO SPACES

print("="*60)
print("Testing Gmail SMTP...")
print("="*60)

try:
    print("\n1. Creating connection...")
    server = smtplib.SMTP('smtp.gmail.com', 587, timeout=10)
    print("   ✓ Connected to smtp.gmail.com:587")
    
    print("\n2. Starting TLS...")
    server.starttls()
    print("   ✓ TLS enabled")
    
    print("\n3. Logging in...")
    print(f"   Username: {gmail_user}")
    print(f"   Password: {gmail_password[:4]}****{gmail_password[-4:]}")
    server.login(gmail_user, gmail_password)
    print("   ✓ Login successful!")
    
    print("\n4. Creating email...")
    msg = MIMEMultipart()
    msg['From'] = gmail_user
    msg['To'] = gmail_user
    msg['Subject'] = "TEST OTP - 123456"
    
    body = """
    <h1>Your OTP: 123456</h1>
    <p>If you see this, it works!</p>
    """
    msg.attach(MIMEText(body, 'html'))
    print("   ✓ Message created")
    
    print("\n5. Sending email...")
    server.send_message(msg)
    print("   ✓ Email sent!")
    
    server.quit()
    
    print("\n" + "="*60)
    print("✅ SUCCESS!")
    print("="*60)
    print(f"\nCheck your email: {gmail_user}")
    print("Look in: Inbox, Spam, Promotions tabs")
    print("="*60)
    
except smtplib.SMTPAuthenticationError as e:
    print("\n❌ LOGIN FAILED!")
    print("="*60)
    print(f"Error: {e}")
    print("\n🔧 FIX:")
    print("1. Go to: https://myaccount.google.com/apppasswords")
    print("2. Delete existing app password")
    print("3. Create NEW app password")
    print("4. Copy WITHOUT spaces: abcd efgh ijkl → abcdefghijkl")
    print("5. Update password in this file")
    print("="*60)
    
except Exception as e:
    print(f"\n❌ ERROR: {type(e).__name__}")
    print("="*60)
    print(f"Message: {e}")
    print("="*60)
