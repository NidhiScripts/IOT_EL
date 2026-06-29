import os
import cv2
import datetime
import shutil

def capture_image(image_dir, webcam_index=0, demo_mode=False):
    """
    Captures an image from the laptop webcam or generates a mock image in demo mode.
    Saves it inside image_dir with filename: YYYY-MM-DD_HH-MM-SS.jpg
    Returns (success, filename, relative_path, absolute_path)
    """
    os.makedirs(image_dir, exist_ok=True)
    
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    filename = f"{timestamp}.jpg"
    abs_path = os.path.abspath(os.path.join(image_dir, filename))
    
    # We want a relative path for the frontend (e.g., captured_images/filename.jpg)
    # The image_dir is usually relative to the root or backend.
    # Let's return the standard relative path based on the parent folder.
    rel_path = f"captured_images/{filename}"

    if demo_mode:
        print("[Camera] Running in DEMO_MODE. Generating a mock intruder image.")
        success = _generate_mock_image(abs_path, timestamp)
        return success, filename, rel_path, abs_path

    # Real hardware camera capture
    try:
        print(f"[Camera] Opening webcam index {webcam_index}...")
        cap = cv2.VideoCapture(webcam_index)
        if not cap.isOpened():
            print(f"[Camera] WARNING: Webcam index {webcam_index} could not be opened. Falling back to mock image.")
            success = _generate_mock_image(abs_path, timestamp)
            return success, filename, rel_path, abs_path
        
        # Set resolution to 720p or 1080p if supported
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 1280)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 720)
        
        # Camera warm-up frames (discard first few frames for lighting adjustment)
        for _ in range(5):
            cap.read()
            
        ret, frame = cap.read()
        cap.release()
        
        if ret:
            cv2.imwrite(abs_path, frame)
            print(f"[Camera] Image captured and saved to {abs_path}")
            return True, filename, rel_path, abs_path
        else:
            print("[Camera] Error: Failed to capture frame. Falling back to mock image.")
            success = _generate_mock_image(abs_path, timestamp)
            return success, filename, rel_path, abs_path
            
    except Exception as e:
        print(f"[Camera] Exception during capture: {e}. Falling back to mock image.")
        success = _generate_mock_image(abs_path, timestamp)
        return success, filename, rel_path, abs_path

def _generate_mock_image(filepath, timestamp_str):
    """
    Generates a high-quality simulated camera frame using OpenCV.
    Draws crosshairs, bounding markers, timestamp, and a simulated intruder.
    """
    try:
        import numpy as np
        # Create a dark blue/grey tech base frame (720x1280)
        height, width = 720, 1280
        frame = np.zeros((height, width, 3), dtype=np.uint8)
        frame[:, :] = [25, 20, 15] # BGR color
        
        # Draw camera overlay grid
        cv2.line(frame, (100, 100), (150, 100), (100, 100, 100), 2)
        cv2.line(frame, (100, 100), (100, 150), (100, 100, 100), 2)
        cv2.line(frame, (width - 100, 100), (width - 150, 100), (100, 100, 100), 2)
        cv2.line(frame, (width - 100, 100), (width - 100, 150), (100, 100, 100), 2)
        cv2.line(frame, (100, height - 100), (150, height - 100), (100, 100, 100), 2)
        cv2.line(frame, (100, height - 100), (100, height - 150), (100, 100, 100), 2)
        cv2.line(frame, (width - 100, height - 100), (width - 150, height - 100), (100, 100, 100), 2)
        cv2.line(frame, (width - 100, height - 100), (width - 100, height - 150), (100, 100, 100), 2)
        
        # Draw center crosshair
        cx, cy = width // 2, height // 2
        cv2.line(frame, (cx - 20, cy), (cx + 20, cy), (0, 120, 0), 1)
        cv2.line(frame, (cx, cy - 20), (cx, cy + 20), (0, 120, 0), 1)
        cv2.circle(frame, (cx, cy), 10, (0, 120, 0), 1)
        
        # Draw simulated human representation (intruder)
        # Head
        cv2.circle(frame, (cx, cy - 80), 50, (120, 120, 120), -1)
        cv2.circle(frame, (cx, cy - 80), 50, (200, 200, 200), 3)
        # Body
        cv2.ellipse(frame, (cx, cy + 120), (100, 140), 0, 0, 360, (90, 90, 90), -1)
        cv2.ellipse(frame, (cx, cy + 120), (100, 140), 0, 0, 360, (180, 180, 180), 3)
        # Mask / glasses to make it look like a burglar
        cv2.rectangle(frame, (cx - 35, cy - 95), (cx + 35, cy - 75), (20, 20, 20), -1)
        cv2.circle(frame, (cx - 18, cy - 85), 6, (0, 255, 0), -1) # Glowing eye 1
        cv2.circle(frame, (cx + 18, cy - 85), 6, (0, 255, 0), -1) # Glowing eye 2
        
        # Draw Status text
        cv2.putText(frame, "SIMULATED INTRUSION ACTIVE", (50, 60), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 0, 255), 3)
        cv2.putText(frame, f"REC TIME: {timestamp_str}", (50, 110), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)
        cv2.putText(frame, "SRC: WEBCAM_0 (VIRTUAL)", (50, 150), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (150, 150, 150), 1)
        
        # Battery Indicator
        cv2.rectangle(frame, (width - 150, 40), (width - 50, 75), (0, 255, 0), 2)
        cv2.rectangle(frame, (width - 145, 45), (width - 70, 70), (0, 255, 0), -1)
        cv2.rectangle(frame, (width - 50, 50), (width - 45, 65), (0, 255, 0), -1)
        cv2.putText(frame, "75%", (width - 110, 63), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 2)
        
        # RED REC CIRCLE blinking representation
        cv2.circle(frame, (width - 180, 58), 10, (0, 0, 255), -1)
        cv2.putText(frame, "REC", (width - 225, 63), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)
        
        cv2.imwrite(filepath, frame)
        print(f"[Camera] Saved simulated intruder image to {filepath}")
        return True
    except Exception as e:
        print(f"[Camera] Critical error generating mock image: {e}")
        return False
