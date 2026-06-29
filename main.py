import os
import sys
import time
import threading
import datetime
import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

# Load modules
from camera.capture import capture_image
from ai.human_detection import detect_human
from telegram.alerts import send_telegram_alert
from email_alerts.alerts import send_email_alert
from database.db import init_db, log_event, get_recent_decision_logs, get_analytics_summary, get_daily_report_data, get_connection

# Load environment variables
load_dotenv()

# Initialize Flask application
app = Flask(__name__)
CORS(app)

# Global State
system_state = {
    "systemStatus": "LOCKED",
    "motionDetected": False,
    "alarmStatus": False,
    "currentTime": "--:--:--",
    "currentDate": "--/--/----",
    "correctLogins": 15,
    "wrongAttempts": 2,
    "lastLoginTime": "16:25:10",
    "totalIntrusions": 8,
    "todayIntrusions": 3,
    "alarmActivations": 5,
    "connectedPort": "DEMO",
    "demoMode": True,
    
    # New AI and Threat features
    "threatLevel": "LOW",
    "personCount": 0,
    "confidence": 0.0,
    "lastImagePath": "",
    "lastAlertTime": "N/A",
    "falseAlarmCount": 5,
    "humanDetectionCount": 3
}

# Lock for system state thread-safety
state_lock = threading.Lock()

# Configuration variables
DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"
MOCK_CAMERA = os.getenv("MOCK_CAMERA", "true").lower() == "true"
COM_PORT = os.getenv("COM_PORT", "")
NODE_URL = f"http://localhost:{os.getenv('PORT', '3001')}/api/update"
TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID", "")
WEBCAM_INDEX = int(os.getenv("WEBCAM_INDEX", "0"))

# Email SMTP settings
SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "")
SENDER_PASSWORD = os.getenv("SENDER_PASSWORD", "")
RECEIVER_EMAIL = os.getenv("RECEIVER_EMAIL", "")

# Path to captured images directory (shared with Node.js)
CAPTURED_IMAGES_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "captured_images"))

# Recent motion timestamps to calculate motion frequency
motion_history_timestamps = []

# --- Threat Analysis ---
def calculate_threat_level(human_detected, wrong_pw_count, hour, repeated_motion):
    """
    Computes threat level according to requirements:
    - Motion only -> LOW
    - Motion + Human -> MEDIUM
    - Human + Wrong Password -> HIGH
    - Repeated motion at midnight -> CRITICAL
    """
    if not human_detected:
        return "LOW"
    
    # If a human is detected:
    is_night = (hour >= 22 or hour < 6)
    
    if is_night and repeated_motion:
        return "CRITICAL"
        
    if wrong_pw_count > 0:
        return "HIGH"
        
    return "MEDIUM"

# --- Intrusion Pipeline (Async Worker) ---
def run_intrusion_pipeline():
    """
    Asynchronous intrusion pipeline triggered on PIR MOTION sensor activation.
    Performs webcam capture, YOLOv8 inference, threat scoring, Telegram notification, and SQLite database logging.
    """
    global motion_history_timestamps, system_state
    
    now = datetime.datetime.now()
    timestamp_str = now.strftime("%Y-%m-%d %H:%M:%S")
    hour = now.hour
    
    print(f"\n[Pipeline] --- STARTING INTRUSION PIPELINE AT {timestamp_str} ---")
    
    # 1. Capture Camera Image
    success, filename, rel_path, abs_path = capture_image(
        image_dir=CAPTURED_IMAGES_DIR, 
        webcam_index=WEBCAM_INDEX, 
        demo_mode=MOCK_CAMERA
    )
    
    if not success:
        print("[Pipeline] Error: Webcam capture failed.")
        return

    # 2. AI Human Detection (YOLOv8)
    # The output directory for annotated images will be inside captured_images
    results = detect_human(
        image_path=abs_path, 
        output_dir=CAPTURED_IMAGES_DIR, 
        demo_mode=MOCK_CAMERA
    )
    
    human_detected = results["human_detected"]
    person_count = results["person_count"]
    confidence = results["confidence"]
    # Path to display (we use the annotated image if human is detected, or the original if not)
    display_image_path = rel_path
    if human_detected:
        display_image_path = f"captured_images/annotated_{filename}"
    
    # 3. Calculate Motion Frequency
    # Prune timestamps older than 5 minutes
    five_mins_ago = now - datetime.timedelta(minutes=5)
    motion_history_timestamps = [t for t in motion_history_timestamps if t > five_mins_ago]
    motion_history_timestamps.append(now)
    
    motion_freq = len(motion_history_timestamps)
    repeated_motion = motion_freq > 2
    
    # 4. Compute Threat Level
    with state_lock:
        wrong_pw = system_state["wrongAttempts"]
        
    threat_level = calculate_threat_level(
        human_detected=human_detected, 
        wrong_pw_count=wrong_pw, 
        hour=hour, 
        repeated_motion=repeated_motion
    )
    
    # 5. Mobile Telegram and Email Alerts (Only if Human is confirmed by AI)
    alert_sent = "No"
    if human_detected:
        alert_sent = "Yes"
        # File path to load in telegram/email (must be absolute)
        full_photo_path = os.path.abspath(os.path.join(CAPTURED_IMAGES_DIR, f"annotated_{filename}"))
        
        telegram_msg = (
            "🚨 *SecureSense Alert*\n\n"
            "👤 *Human Detected*\n"
            f"⚠️ *Threat Level*: `{threat_level}`\n"
            f"🕒 *Time*: {now.strftime('%I:%M:%S %p')}\n"
            f"📍 *Location*: Main Entrance\n\n"
            f"🔢 *People Count*: {person_count}\n"
            f"🎯 *AI Confidence*: {confidence}%\n"
        )
        # Send Telegram in background thread
        threading.Thread(
            target=send_telegram_alert,
            args=(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, telegram_msg, full_photo_path)
        ).start()
        
        # Send Email in background thread
        email_subject = f"🚨 SecureSense Alert - Human Detected (Threat: {threat_level})"
        email_body = (
            f"SecureSense Security Alarm Alert\n"
            f"---------------------------------\n"
            f"Status: Intruder Confirmed by AI\n"
            f"Threat Level: {threat_level}\n"
            f"Time: {timestamp_str}\n"
            f"Location: Main Entrance\n\n"
            f"Person Count: {person_count}\n"
            f"AI Confidence Score: {confidence}%\n"
        )
        threading.Thread(
            target=send_email_alert,
            args=(SMTP_SERVER, SMTP_PORT, SENDER_EMAIL, SENDER_PASSWORD, RECEIVER_EMAIL, email_subject, email_body, full_photo_path)
        ).start()

    # 6. SQLite Logging
    log_event(
        event_type="Motion Detected / Intrusion",
        motion_detected=1,
        human_detected="Yes" if human_detected else "No",
        threat_level=threat_level,
        wrong_pw_count=wrong_pw,
        image_path=display_image_path,
        alert_sent=alert_sent,
        person_count=person_count,
        confidence=confidence
    )
    
    # 7. Update System State & Push to Node.js Express Server
    with state_lock:
        system_state["motionDetected"] = True
        system_state["alarmStatus"] = True
        system_state["threatLevel"] = threat_level
        system_state["personCount"] = person_count
        system_state["confidence"] = confidence
        system_state["lastImagePath"] = display_image_path
        system_state["lastAlertTime"] = now.strftime("%H:%M:%S")
        
        if human_detected:
            system_state["humanDetectionCount"] += 1
        else:
            system_state["falseAlarmCount"] += 1
            
        system_state["totalIntrusions"] += 1
        system_state["todayIntrusions"] += 1
        system_state["alarmActivations"] += 1
        
    print(f"[Pipeline] Finished. Threat Level: {threat_level}. Human Detected: {human_detected}. Alert Sent: {alert_sent}")
    post_state_update()

# --- Sync State and Telemetry to Express Server ---
def post_state_update(event_type=None):
    """
    Pushes current state and optionally an event to the Node.js Express server.
    """
    with state_lock:
        payload = {
            "state": system_state,
            "event": {
                "type": event_type,
                "time": system_state["currentTime"],
                "date": system_state["currentDate"]
            } if event_type else None
        }
        
    try:
        res = requests.post(NODE_URL, json=payload, timeout=3)
        if res.status_code == 200:
            # print("[Sync] State synchronized with Express backend.")
            pass
        else:
            print(f"[Sync] Express server returned status {res.status_code}")
    except Exception as e:
        print(f"[Sync] Error posting update to Express backend (is Node running?): {e}")

# --- Arduino Telemetry Protocol Serial Parser ---
def parse_serial_line(line):
    """
    Parses a telemetry line from Arduino and acts on it.
    Protocol:
      TIME:HH:MM:SS
      MOTION:YES/NO
      SYSTEM:LOCKED/UNLOCKED
      ALARM:ON/OFF
      EVENT:INTRUSION / WRONG_PASSWORD / CORRECT_PASSWORD / SYSTEM_LOCKED / SYSTEM_UNLOCKED
    """
    global system_state
    
    if not line or line.startswith("---"):
        return
        
    # Update local date/time
    now = datetime.datetime.now()
    with state_lock:
        system_state["currentDate"] = now.strftime("%d-%m-%Y")
        
    line = line.strip()
    # print(f"[Serial Parser] Raw line: {line}")
    
    if line.startswith("TIME:"):
        time_val = line.replace("TIME:", "").strip()
        with state_lock:
            system_state["currentTime"] = time_val
            
    elif line.startswith("MOTION:"):
        mot_val = line.replace("MOTION:", "").strip() == "YES"
        # Normal state transitions
        with state_lock:
            system_state["motionDetected"] = mot_val
            
    elif line.startswith("SYSTEM:"):
        sys_val = line.replace("SYSTEM:", "").strip()
        with state_lock:
            system_state["systemStatus"] = sys_val # LOCKED or UNLOCKED
            
    elif line.startswith("ALARM:"):
        alarm_val = line.replace("ALARM:", "").strip() == "ON"
        with state_lock:
            system_state["alarmStatus"] = alarm_val
            
    elif line.startswith("EVENT:"):
        event_type = line.replace("EVENT:", "").strip()
        print(f"[Serial Parser] Received EVENT: {event_type}")
        
        if event_type == "INTRUSION":
            # Start intrusion processing in background thread
            # to keep serial reader from blocking!
            threading.Thread(target=run_intrusion_pipeline).start()
            
        elif event_type == "WRONG_PASSWORD":
            with state_lock:
                system_state["wrongAttempts"] += 1
                wrong_count = system_state["wrongAttempts"]
            log_event("Wrong Password", wrong_pw_count=wrong_count)
            post_state_update("Wrong Password")
            
        elif event_type == "CORRECT_PASSWORD":
            with state_lock:
                system_state["correctLogins"] += 1
                system_state["lastLoginTime"] = system_state["currentTime"]
            log_event("Correct Password")
            post_state_update("Correct Password")
            
        elif event_type == "SYSTEM_LOCKED" or event_type == "SYSTEM_ARMED":
            with state_lock:
                system_state["systemStatus"] = "LOCKED"
            log_event("System Locked")
            post_state_update("System Locked")
            
        elif event_type == "SYSTEM_UNLOCKED" or event_type == "SYSTEM_DISARMED":
            with state_lock:
                system_state["systemStatus"] = "UNLOCKED"
                system_state["alarmStatus"] = False
                system_state["motionDetected"] = False
                system_state["threatLevel"] = "LOW"
            log_event("System Unlocked")
            post_state_update("System Unlocked")

# --- PySerial Telemetry Thread ---
def serial_reader_thread():
    """
    Listens to Arduino Uno serial telemetry data.
    """
    import serial
    
    print(f"[Serial] Thread started. Listening on port {COM_PORT} @ 9600 baud...")
    
    ser = None
    while True:
        try:
            if ser is None or not ser.is_open:
                ser = serial.Serial(COM_PORT, 9600, timeout=1)
                print(f"[Serial] Successfully connected to {COM_PORT}")
                with state_lock:
                    system_state["connectedPort"] = COM_PORT
                    system_state["demoMode"] = False
                    
            line = ser.readline().decode('utf-8', errors='ignore').strip()
            if line:
                parse_serial_line(line)
                
        except Exception as e:
            print(f"[Serial] Error: {e}. Retrying connection in 5 seconds...")
            if ser:
                try:
                    ser.close()
                except:
                    pass
                ser = None
            with state_lock:
                system_state["connectedPort"] = None
            time.sleep(5)

# --- Simulated Serial / Arduino telemetry thread ---
def serial_simulator_thread():
    """
    Simulates Arduino serial communication in Demo Mode.
    Feeds simulated raw strings to parse_serial_line.
    """
    print("[Simulator] Serial Simulator thread started.")
    tick = 0
    while True:
        time.sleep(1)
        tick += 1
        now = datetime.datetime.now()
        
        # Feed TIME packet
        parse_serial_line(f"TIME:{now.strftime('%H:%M:%S')}")
        parse_serial_line(f"SYSTEM:{system_state['systemStatus']}")
        
        # Toggle motion / alarms periodically
        # Simulate motion intrusion every 25 seconds when system is LOCKED (Disabled to stop continuous webcam capturing)
        # if tick % 25 == 0:
        #     if system_state["systemStatus"] == "LOCKED":
        #         parse_serial_line("ALARM:ON")
        #         parse_serial_line("MOTION:YES")
        #         parse_serial_line("EVENT:INTRUSION")
        
        # Turn off alarm 12 seconds after intrusion
        # if tick % 25 == 12:
        #     if system_state["alarmStatus"]:
        #         parse_serial_line("ALARM:OFF")
        #         parse_serial_line("MOTION:NO")
                
        # Simulate wrong password attempt every 45 seconds
        if tick % 45 == 0:
            parse_serial_line("EVENT:WRONG_PASSWORD")
            
        # Simulate correct login / disarming every 80 seconds
        if tick % 80 == 0:
            if system_state["systemStatus"] == "LOCKED":
                parse_serial_line("EVENT:CORRECT_PASSWORD")
                parse_serial_line("EVENT:SYSTEM_UNLOCKED")
            else:
                parse_serial_line("EVENT:SYSTEM_LOCKED")

# --- Flask Server Routing ---

@app.route('/api/state', methods=['GET'])
def get_state():
    return jsonify(system_state)

@app.route('/api/logs', methods=['GET'])
def get_logs():
    limit = request.args.get('limit', 30, type=int)
    logs = get_recent_decision_logs(limit)
    return jsonify({"logs": logs})

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    data = get_analytics_summary()
    return jsonify(data)

@app.route('/api/daily-report', methods=['GET'])
def get_daily_report():
    data = get_daily_report_data()
    return jsonify(data)

@app.route('/api/test-trigger', methods=['POST'])
def trigger_test_intrusion():
    """
    POST /api/test-trigger
    Triggers a manual intrusion pipeline run. Extremely useful for testing camera and AI features.
    """
    print("[API] Manual testing intrusion trigger received!")
    # Make sure system status is LOCKED to reflect a true intrusion
    with state_lock:
        system_state["systemStatus"] = "LOCKED"
    
    # Run pipeline in a background thread so REST response is fast
    threading.Thread(target=run_intrusion_pipeline).start()
    
    return jsonify({"success": True, "message": "Manual intrusion pipeline triggered."})


# --- Startup Coordination ---
if __name__ == "__main__":
    print("====================================================")
    print(" SecureSense AI & Telemetry Coordinator Service      ")
    print("====================================================")
    
    # Initialize SQLite database
    init_db()
    
    # Select mode: Real Serial or Demo Mode
    if DEMO_MODE:
        print("[Start] Running in simulated Demo Mode.")
        with state_lock:
            system_state["demoMode"] = True
            system_state["connectedPort"] = "DEMO"
        # Launch simulated Arduino thread
        t_sim = threading.Thread(target=serial_simulator_thread, daemon=True)
        t_sim.start()
    else:
        # Resolve serial port if COM_PORT is blank (autodetect)
        if not COM_PORT:
            print("[Start] COM_PORT not specified. Running auto-detection is not implemented in Python yet.")
            print("[Start] Please specify COM_PORT in .env or enable DEMO_MODE=true.")
            sys.exit(1)
            
        with state_lock:
            system_state["demoMode"] = False
        # Launch real serial listener thread
        t_ser = threading.Thread(target=serial_reader_thread, daemon=True)
        t_ser.start()
        
    # Start Express Synchronization loop (periodically pushes time/status sync)
    def sync_loop():
        while True:
            post_state_update()
            time.sleep(2)
    t_sync = threading.Thread(target=sync_loop, daemon=True)
    t_sync.start()
    
    # Start Flask API server (listen on all interfaces, port 5001)
    print("[Start] Booting API Flask server on http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=False, use_reloader=False)
