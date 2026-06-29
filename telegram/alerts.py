import requests
import os

def send_telegram_alert(token, chat_id, message_text, photo_path=None):
    """
    Sends a mobile alert notification via Telegram.
    If a photo_path is provided, it sends the photo with the message as a caption.
    Otherwise, it sends a normal text message.
    Returns True if sent successfully, False otherwise.
    """
    if not token or not chat_id:
        print("[Telegram] WARNING: Bot token or Chat ID is not configured in .env. Skipping mobile alert.")
        return False

    try:
        if photo_path and os.path.exists(photo_path):
            print(f"[Telegram] Sending photo alert ({photo_path}) to Telegram...")
            url = f"https://api.telegram.org/bot{token}/sendPhoto"
            
            with open(photo_path, 'rb') as photo_file:
                payload = {
                    'chat_id': chat_id,
                    'caption': message_text,
                    'parse_mode': 'Markdown'
                }
                files = {
                    'photo': photo_file
                }
                response = requests.post(url, data=payload, files=files, timeout=12)
                
            if response.status_code == 200:
                print("[Telegram] Photo alert sent successfully.")
                return True
            else:
                print(f"[Telegram] Error sending photo. Server response: {response.status_code} - {response.text}")
                # Fallback to text alert if photo fails
                return send_text_alert(token, chat_id, message_text)
        else:
            return send_text_alert(token, chat_id, message_text)
            
    except Exception as e:
        print(f"[Telegram] Exception while sending alert: {e}. Skipping.")
        return False

def send_text_alert(token, chat_id, text):
    """
    Sends a plain text message via Telegram.
    """
    try:
        print("[Telegram] Sending text alert to Telegram...")
        url = f"https://api.telegram.org/bot{token}/sendMessage"
        payload = {
            'chat_id': chat_id,
            'text': text,
            'parse_mode': 'Markdown'
        }
        response = requests.post(url, json=payload, timeout=8)
        
        if response.status_code == 200:
            print("[Telegram] Text alert sent successfully.")
            return True
        else:
            print(f"[Telegram] Error sending text. Server response: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"[Telegram] Exception while sending text alert: {e}")
        return False
