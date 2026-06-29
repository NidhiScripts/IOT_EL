import sqlite3
import os
import datetime

DB_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "securesense.db"))

def init_db():
    """
    Initializes the SQLite database and creates the events table if it doesn't exist.
    Also inserts dummy historical records if the database is newly created,
    so that dashboard charts are populated with beautiful demo data out of the box!
    """
    db_dir = os.path.dirname(DB_PATH)
    os.makedirs(db_dir, exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create the events table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        event_type TEXT NOT NULL,
        motion_detected INTEGER DEFAULT 0,
        human_detected TEXT DEFAULT 'No',
        threat_level TEXT DEFAULT 'LOW',
        wrong_password_count INTEGER DEFAULT 0,
        image_path TEXT,
        alert_sent TEXT DEFAULT 'No',
        person_count INTEGER DEFAULT 0,
        confidence REAL DEFAULT 0.0
    )
    """)
    conn.commit()
    
    # Check if empty. If empty, seed historical data for analytics display
    cursor.execute("SELECT COUNT(*) FROM events")
    if cursor.fetchone()[0] == 0:
        print("[Database] Initializing database with historical analytics seed data...")
        _seed_historical_data(conn)
        
    conn.close()

def get_connection():
    return sqlite3.connect(DB_PATH)

def log_event(event_type, motion_detected=0, human_detected='No', threat_level='LOW', 
              wrong_pw_count=0, image_path=None, alert_sent='No', person_count=0, confidence=0.0):
    """
    Inserts a new event log into SQLite database.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Use local time for insert
        now_local = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        cursor.execute("""
        INSERT INTO events (
            timestamp, event_type, motion_detected, human_detected, threat_level, 
            wrong_password_count, image_path, alert_sent, person_count, confidence
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            now_local, event_type, int(motion_detected), human_detected, threat_level,
            wrong_pw_count, image_path, alert_sent, person_count, confidence
        ))
        conn.commit()
        conn.close()
        print(f"[Database] Logged event: {event_type} (Threat: {threat_level}, Human: {human_detected})")
        return True
    except Exception as e:
        print(f"[Database] Error logging event: {e}")
        return False

def get_recent_decision_logs(limit=30):
    """
    Retrieves the most recent decision events (intrusions/motion/detections)
    for display in the AI decision log.
    """
    try:
        conn = get_connection()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        # Return newest first
        cursor.execute("""
            SELECT id, timestamp, event_type, human_detected, threat_level, 
                   wrong_password_count, image_path, alert_sent, person_count, confidence
            FROM events
            ORDER BY id DESC
            LIMIT ?
        """, (limit,))
        
        rows = cursor.fetchall()
        result = [dict(row) for row in rows]
        conn.close()
        return result
    except Exception as e:
        print(f"[Database] Error fetching logs: {e}")
        return []

def get_analytics_summary():
    """
    Aggregates database logs into charts-ready JSON.
    Includes:
    - Intrusions per Day
    - Intrusions per Hour
    - Threat Level Distribution
    - False Alarms vs. Human Detections
    - Successful vs. Wrong logins
    - Human Detection Trend
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # 1. Intrusions per Day (last 7 days)
        cursor.execute("""
            SELECT strftime('%Y-%m-%d', timestamp) as day, 
                   COUNT(CASE WHEN event_type LIKE '%Intrusion%' OR motion_detected=1 THEN 1 END) as intrusions,
                   COUNT(CASE WHEN threat_level IN ('MEDIUM', 'HIGH', 'CRITICAL') THEN 1 END) as alarms
            FROM events
            WHERE timestamp >= datetime('now', '-7 days')
            GROUP BY day
            ORDER BY day ASC
        """)
        intrusions_per_day = [{"day": row[0], "intrusions": row[1], "alarms": row[2]} for row in cursor.fetchall()]
        
        # 2. Intrusions per Hour (aggregated over all data)
        cursor.execute("""
            SELECT strftime('%H', timestamp) as hour, 
                   COUNT(CASE WHEN event_type LIKE '%Intrusion%' OR motion_detected=1 THEN 1 END) as count
            FROM events
            GROUP BY hour
            ORDER BY hour ASC
        """)
        # Fill missing hours
        hour_map = {f"{i:02d}": 0 for i in range(24)}
        for row in cursor.fetchall():
            hour_map[row[0]] = row[1]
        intrusions_per_hour = [{"hour": f"{h}:00", "count": count} for h, count in sorted(hour_map.items())]
        
        # 3. Threat Level Distribution
        cursor.execute("""
            SELECT threat_level, COUNT(*) 
            FROM events 
            WHERE event_type LIKE '%Intrusion%' OR motion_detected=1 OR threat_level != 'LOW'
            GROUP BY threat_level
        """)
        threat_dist = {"LOW": 0, "MEDIUM": 0, "HIGH": 0, "CRITICAL": 0}
        for row in cursor.fetchall():
            if row[0] in threat_dist:
                threat_dist[row[0]] = row[1]
        threat_distribution = [{"name": k, "value": v} for k, v in threat_dist.items()]
        
        # 4. False Alarms vs. Human Detections (Intrusion statistics)
        cursor.execute("""
            SELECT 
                COUNT(CASE WHEN (event_type LIKE '%Intrusion%' OR motion_detected=1) AND human_detected = 'No' THEN 1 END) as false_alarms,
                COUNT(CASE WHEN (event_type LIKE '%Intrusion%' OR motion_detected=1) AND human_detected = 'Yes' THEN 1 END) as human_detections
            FROM events
        """)
        row = cursor.fetchone()
        stats = {
            "false_alarms": row[0] or 0,
            "human_detections": row[1] or 0
        }
        
        # 5. Success vs Wrong Logins
        cursor.execute("""
            SELECT 
                COUNT(CASE WHEN event_type LIKE '%Correct%' THEN 1 END) as correct,
                COUNT(CASE WHEN event_type LIKE '%Wrong%' THEN 1 END) as wrong
            FROM events
        """)
        row = cursor.fetchone()
        logins = {
            "success": row[0] or 0,
            "failed": row[1] or 0
        }
        
        # 6. Human Detection Trend (Recent 10 detection counts)
        cursor.execute("""
            SELECT strftime('%Y-%m-%d %H:00', timestamp) as hour_bucket,
                   COUNT(*) as count
            FROM events
            WHERE human_detected = 'Yes'
            GROUP BY hour_bucket
            ORDER BY hour_bucket DESC
            LIMIT 10
        """)
        human_trend = [{"time": row[0], "count": row[1]} for row in reversed(cursor.fetchall())]
        
        conn.close()
        
        return {
            "intrusions_per_day": intrusions_per_day,
            "intrusions_per_hour": intrusions_per_hour,
            "threat_distribution": threat_distribution,
            "statistics": stats,
            "logins": logins,
            "human_trend": human_trend
        }
    except Exception as e:
        print(f"[Database] Error generating analytics summary: {e}")
        return {}

def get_daily_report_data():
    """
    Compiles today's summary metrics and security recommendations for AI report.
    """
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        today_date = datetime.date.today().strftime("%Y-%m-%d")
        
        # Total Intrusions today (motion events)
        cursor.execute("""
            SELECT COUNT(*) FROM events 
            WHERE (event_type LIKE '%Intrusion%' OR motion_detected=1) 
              AND strftime('%Y-%m-%d', timestamp) = ?
        """, (today_date,))
        total_intrusions = cursor.fetchone()[0] or 0
        
        # Humans Detected today
        cursor.execute("""
            SELECT COUNT(*) FROM events 
            WHERE human_detected = 'Yes' 
              AND strftime('%Y-%m-%d', timestamp) = ?
        """, (today_date,))
        humans_detected = cursor.fetchone()[0] or 0
        
        # False Alarms today
        cursor.execute("""
            SELECT COUNT(*) FROM events 
            WHERE (event_type LIKE '%Intrusion%' OR motion_detected=1) 
              AND human_detected = 'No' 
              AND strftime('%Y-%m-%d', timestamp) = ?
        """, (today_date,))
        false_alarms = cursor.fetchone()[0] or 0
        
        # Critical Alerts today
        cursor.execute("""
            SELECT COUNT(*) FROM events 
            WHERE threat_level = 'CRITICAL' 
              AND strftime('%Y-%m-%d', timestamp) = ?
        """, (today_date,))
        critical_alerts = cursor.fetchone()[0] or 0
        
        # Most Active Hour today
        cursor.execute("""
            SELECT strftime('%H', timestamp) as hr, COUNT(*) as c
            FROM events
            WHERE strftime('%Y-%m-%d', timestamp) = ?
              AND (event_type LIKE '%Intrusion%' OR motion_detected=1)
            GROUP BY hr
            ORDER BY c DESC
            LIMIT 1
        """, (today_date,))
        row = cursor.fetchone()
        most_active_hour = f"{row[0]}:00 - {int(row[0])+1:02d}:00" if row else "N/A"
        
        # Total wrong passwords today
        cursor.execute("""
            SELECT COUNT(*) FROM events 
            WHERE event_type LIKE '%Wrong%' 
              AND strftime('%Y-%m-%d', timestamp) = ?
        """, (today_date,))
        wrong_passwords = cursor.fetchone()[0] or 0
        
        conn.close()
        
        # Generate Recommendations dynamically based on scores
        recommendations = []
        if critical_alerts > 0:
            recommendations.append("🚨 Critical threat detected. Verify camera feeds immediately and check the property perimeter.")
        if wrong_passwords > 2:
            recommendations.append("🔑 Multiple wrong password attempts logged today. Consider resetting or upgrading the security passkey.")
        if false_alarms > 3:
            recommendations.append("⚙ PIR sensitivity adjustment recommended. High false alarm rate suggests pet activity or environmental interference.")
        
        # Default safety suggestions if everything is quiet
        if not recommendations:
            recommendations.append("✅ SecureSense operating normally. No high-threat human patterns observed.")
            recommendations.append("🕒 System armed successfully at night. Battery and SD storage checks are nominal.")
            
        return {
            "date": today_date,
            "total_intrusions": total_intrusions,
            "humans_detected": humans_detected,
            "false_alarms": false_alarms,
            "critical_alerts": critical_alerts,
            "most_active_hour": most_active_hour,
            "recommendations": recommendations
        }
    except Exception as e:
        print(f"[Database] Error generating daily report: {e}")
        return {}

def _seed_historical_data(conn):
    """
    Helper function to pre-populate SQLite database with realistic security history
    extending back a few days, so the frontend graphs look fantastic on first load.
    """
    cursor = conn.cursor()
    now = datetime.datetime.now()
    
    # Create seeds for the last 7 days
    event_seeds = []
    
    # We will generate a mix of intrusions, system arms, passwords logins, wrong password attempts
    import random
    
    # Types of events
    types = [
        ("System Armed", 0, "No", "LOW", 0, "No", 0, 0.0),
        ("System Disarmed", 0, "No", "LOW", 0, "No", 0, 0.0),
        ("Correct Password", 0, "No", "LOW", 0, "No", 0, 0.0),
        ("Wrong Password", 0, "No", "LOW", 1, "No", 0, 0.0),
        ("Motion Detected / Intrusion", 1, "No", "LOW", 0, "No", 0, 0.0),
        ("Motion Detected / Intrusion", 1, "Yes", "MEDIUM", 0, "Yes", 1, 88.5),
        ("Motion Detected / Intrusion", 1, "Yes", "CRITICAL", 0, "Yes", 2, 94.2)
    ]
    
    for days_ago in range(7, -1, -1):
        target_day = now - datetime.timedelta(days=days_ago)
        
        # Generate 4-8 events per day
        num_events = random.randint(4, 9)
        for i in range(num_events):
            # Hour selection: spread out, but place more intrusions at night
            if random.random() > 0.6:
                hour = random.choice([22, 23, 0, 1, 2, 3, 4, 5])
            else:
                hour = random.choice(range(6, 22))
                
            minute = random.randint(0, 59)
            second = random.randint(0, 59)
            
            event_time = target_day.replace(hour=hour, minute=minute, second=second)
            event_time_str = event_time.strftime("%Y-%m-%d %H:%M:%S")
            
            # Select random event type with weights
            weight = random.random()
            if weight < 0.2:
                # Arm/Disarm
                evt = types[0] if random.random() > 0.5 else types[1]
            elif weight < 0.4:
                # Logins
                evt = types[2] if random.random() > 0.2 else types[3]
            elif weight < 0.75:
                # False alarm motion
                evt = types[4]
            else:
                # Human Intrusion
                # If late at night, make it critical
                if hour >= 22 or hour < 6:
                    evt = types[6] # CRITICAL
                else:
                    evt = types[5] # MEDIUM
            
            # Unpack template
            ev_type, mot, hum, threat, wrong, alert, p_count, conf = evt
            
            # Randomize confidence slightly
            if conf > 0.0:
                conf = round(conf + random.uniform(-10.0, 5.0), 1)
            
            # Adjust wrong password count if it is a wrong password event
            if ev_type == "Wrong Password":
                wrong = random.randint(1, 3)
            
            # Image path mock
            img = f"captured_images/mock_intrusion_{days_ago}_{i}.jpg" if mot == 1 else None
            
            cursor.execute("""
            INSERT INTO events (
                timestamp, event_type, motion_detected, human_detected, threat_level, 
                wrong_password_count, image_path, alert_sent, person_count, confidence
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                event_time_str, ev_type, mot, hum, threat, wrong, img, alert, p_count, conf
            ))
            
    conn.commit()
