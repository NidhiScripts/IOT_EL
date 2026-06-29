import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.image import MIMEImage
import os

def send_email_alert(server, port, sender, password, receiver, subject, message_text, attachment_path=None):
    """
    Sends an email alert notification via SMTP (supporting STARTTLS).
    Attaches the captured JPEG image if a path is provided.
    Returns True if sent successfully, False otherwise.
    """
    if not sender or not password or not receiver:
        print("[Email] WARNING: Email sender, password, or receiver is not configured in .env. Skipping email alert.")
        return False

    try:
        print(f"[Email] Preparing email alert to {receiver}...")
        
        # Create MIME message container
        msg = MIMEMultipart()
        msg['From'] = sender
        msg['To'] = receiver
        msg['Subject'] = subject
        
        # Attach the text body
        msg.attach(MIMEText(message_text, 'plain'))
        
        # Attach the image if it exists
        if attachment_path and os.path.exists(attachment_path):
            filename = os.path.basename(attachment_path)
            with open(attachment_path, 'rb') as img_file:
                img_data = img_file.read()
                image = MIMEImage(img_data, name=filename)
                msg.attach(image)
            print(f"[Email] Attached image snapshot: {filename}")
        
        # Connect and authenticate with the SMTP server
        print(f"[Email] Connecting to SMTP server {server}:{port}...")
        smtp = smtplib.SMTP(server, int(port))
        smtp.ehlo()
        smtp.starttls() # Secure connection with TLS encryption
        smtp.ehlo()
        
        print("[Email] Authenticating with credentials...")
        smtp.login(sender, password)
        
        print("[Email] Sending mail...")
        smtp.sendmail(sender, receiver, msg.as_string())
        
        smtp.quit()
        print("[Email] Email alert sent successfully.")
        return True
        
    except Exception as e:
        print(f"[Email] Error sending email alert: {e}")
        return False
