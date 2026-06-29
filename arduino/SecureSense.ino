/**
 * SecureSense: Arduino-Based Real-Time Intrusion Detection
 * --------------------------------------------------------
 * This sketch demonstrates the firmware design for the SecureSense hardware.
 * Pins, peripherals, keypad arming/disarming, PIR interrupt sensing, RTC integration,
 * SD card event logging, buzzer triggers, and serial telemetry output.
 * 
 * Peripherals connected:
 *  - 16x2 LCD (I2C address 0x27)
 *  - Keypad 4x4 (Row pins 9, 8, 7, 6; Col pins 5, 4, 3, 2)
 *  - PIR Motion Sensor (Digital Pin 12, interrupt/polled)
 *  - DS3231 RTC Module (I2C SDA/SCL)
 *  - Micro SD Card Module (SPI: CS=10, MOSI=11, MISO=12, SCK=13)
 *  - Active Buzzer (Digital Pin A0)
 *  - Status LEDs (Green Pin A1, Red Pin A2)
 */

#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <Keypad.h>
#include <RTClib.h>
#include <SPI.h>
#include <SD.h>

// ─── PIN DEFINITIONS ─────────────────────────────────────────────────────────
#define PIR_PIN          12
#define SD_CS_PIN        10
#define BUZZER_PIN       A0
#define LED_GREEN_PIN    A1
#define LED_RED_PIN      A2

// ─── KEYPAD SETUP ────────────────────────────────────────────────────────────
const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1','2','3','A'},
  {'4','5','6','B'},
  {'7','8','9','C'},
  {'*','0','#','D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6}; // Row pins
byte colPins[COLS] = {5, 4, 3, 2}; // Column pins
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

// ─── PERIPHERAL INITIALIZATIONS ──────────────────────────────────────────────
LiquidCrystal_I2C lcd(0x27, 16, 2);
RTC_DS3231 rtc;

// ─── SYSTEM STATE VARIABLES ──────────────────────────────────────────────────
enum SecurityState {
  UNLOCKED, // System is disarmed
  LOCKED    // System is armed (PIR triggers alert)
};

SecurityState currentSystemStatus = UNLOCKED;
bool alarmActive = false;
bool motionDetected = false;
String passwordBuffer = "";
const String CORRECT_PASSWORD = "1234"; // Default security passkey
int wrongPasswordAttempts = 0;

// Periodic telemetry timer
unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = 1000; // Send status every 1 second

// ─── SETUP FUNCTION ──────────────────────────────────────────────────────────
void setup() {
  Serial.begin(9600);
  while (!Serial) { ; } // Wait for serial port to connect (Leonardo/Micro/Uno)
  
  // Pin modes
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_GREEN_PIN, OUTPUT);
  pinMode(LED_RED_PIN, OUTPUT);
  
  // LED Initial checks
  digitalWrite(LED_GREEN_PIN, HIGH);
  digitalWrite(LED_RED_PIN, LOW);
  
  // LCD init
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("SecureSense Boot");
  lcd.setCursor(0, 1);
  lcd.print("Initializing...");
  
  // RTC init
  if (!rtc.begin()) {
    Serial.println("ERROR: DS3231 RTC not found!");
  }
  
  // SD init
  if (!SD.begin(SD_CS_PIN)) {
    Serial.println("ERROR: SD card module failed!");
  } else {
    // Write headers to log file if empty
    File logFile = SD.open("security.log", FILE_WRITE);
    if (logFile) {
      logFile.println("--- SECURESENSE SERVICE STARTED ---");
      logFile.close();
    }
  }
  
  delay(1500);
  updateDisplay();
  
  // Send startup heartbeat packets
  sendTelemetry();
}

// ─── MAIN LOOP ───────────────────────────────────────────────────────────────
void loop() {
  DateTime now = rtc.now();
  
  // 1. Read motion sensor state
  bool pirState = digitalRead(PIR_PIN) == HIGH;
  
  // Motion transition triggers
  if (pirState && !motionDetected) {
    motionDetected = true;
    
    // Trigger alarm only if armed
    if (currentSystemStatus == LOCKED) {
      alarmActive = true;
      digitalWrite(LED_RED_PIN, HIGH);
      digitalWrite(LED_GREEN_PIN, LOW);
      
      // Write to SD Log
      logEventToSD("INTRUSION DETECTED", now);
      
      // Send immediate alert telemetry
      Serial.println("MOTION:YES");
      Serial.println("ALARM:ON");
      Serial.println("EVENT:INTRUSION");
      updateDisplay();
    } else {
      // Normal motion when disarmed
      Serial.println("MOTION:YES");
    }
  } else if (!pirState && motionDetected) {
    motionDetected = false;
    Serial.println("MOTION:NO");
  }

  // 2. Sound buzzer warning if alarm is active
  if (alarmActive) {
    // Generate a warning sound pattern
    tone(BUZZER_PIN, 1200, 150);
    delay(200);
    tone(BUZZER_PIN, 800, 150);
    delay(100);
  }

  // 3. Handle Keypad Input
  char key = keypad.getKey();
  if (key) {
    handleKeypadPress(key, now);
  }

  // 4. Send Periodic Heartbeat Telemetry
  if (millis() - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = millis();
    sendTelemetry();
  }
}

// ─── TELEMETRY ENGINE ────────────────────────────────────────────────────────
void sendTelemetry() {
  DateTime now = rtc.now();
  
  // Format RTC time buffer
  char timeBuffer[10];
  sprintf(timeBuffer, "%02d:%02d:%02d", now.hour(), now.minute(), now.second());
  
  // Format serial telemetry strings
  Serial.print("TIME:");
  Serial.println(timeBuffer);
  
  Serial.print("MOTION:");
  Serial.println(motionDetected ? "YES" : "NO");
  
  Serial.print("SYSTEM:");
  Serial.println(currentSystemStatus == LOCKED ? "LOCKED" : "UNLOCKED");
  
  Serial.print("ALARM:");
  Serial.println(alarmActive ? "ON" : "OFF");
  
  Serial.println("----------------------");
}

// ─── KEYPAD CONTROLLER ───────────────────────────────────────────────────────
void handleKeypadPress(char key, DateTime now) {
  // Beep on button press
  tone(BUZZER_PIN, 2000, 50);
  
  if (key == '#') {
    // '#' triggers evaluation of password
    if (passwordBuffer == CORRECT_PASSWORD) {
      // Correct password enters
      wrongPasswordAttempts = 0;
      
      if (currentSystemStatus == LOCKED) {
        // Disarm system
        currentSystemStatus = UNLOCKED;
        alarmActive = false;
        digitalWrite(LED_GREEN_PIN, HIGH);
        digitalWrite(LED_RED_PIN, LOW);
        noTone(BUZZER_PIN);
        
        logEventToSD("SYSTEM DISARMED (KEYPAD)", now);
        Serial.println("EVENT:CORRECT_PASSWORD");
        Serial.println("EVENT:SYSTEM_DISARMED");
      } else {
        // Arm system
        currentSystemStatus = LOCKED;
        logEventToSD("SYSTEM ARMED (KEYPAD)", now);
        Serial.println("EVENT:SYSTEM_ARMED");
      }
    } else {
      // Incorrect password typed
      wrongPasswordAttempts++;
      logEventToSD("WRONG PASSWORD ATTEMPT", now);
      Serial.println("EVENT:WRONG_PASSWORD");
      
      // Sound fail buzzer
      tone(BUZZER_PIN, 300, 800);
      
      lcd.clear();
      lcd.setCursor(0, 0);
      lcd.print("Access Denied!");
      lcd.setCursor(0, 1);
      lcd.print("Retry code...");
      delay(2000);
    }
    passwordBuffer = "";
    updateDisplay();
  } 
  else if (key == '*') {
    // '*' clears current typed buffers
    passwordBuffer = "";
    updateDisplay();
  } 
  else {
    // Add letters/numbers to code buffer (limit to 6 chars)
    if (passwordBuffer.length() < 6) {
      passwordBuffer += key;
      lcd.setCursor(0, 1);
      lcd.print("Code: ");
      for (int i = 0; i < passwordBuffer.length(); i++) {
        lcd.print("*");
      }
    }
  }
}

// ─── LCD RENDERER ────────────────────────────────────────────────────────────
void updateDisplay() {
  lcd.clear();
  lcd.setCursor(0, 0);
  
  if (currentSystemStatus == LOCKED) {
    if (alarmActive) {
      lcd.print("!! INTRUSION !!");
      lcd.setCursor(0, 1);
      lcd.print("Enter disarm key");
    } else {
      lcd.print("System Armed");
      lcd.setCursor(0, 1);
      lcd.print("Code: ");
    }
  } else {
    lcd.print("System Disarmed");
    lcd.setCursor(0, 1);
    lcd.print("Code to arm: ");
  }
}

// ─── SD CARD LOGGER ──────────────────────────────────────────────────────────
void logEventToSD(String eventMsg, DateTime dt) {
  File logFile = SD.open("security.log", FILE_WRITE);
  if (logFile) {
    // Write timestamped record to SD log
    logFile.print("[");
    logFile.print(dt.year(), DEC);
    logFile.print("-");
    logFile.print(dt.month(), DEC);
    logFile.print("-");
    logFile.print(dt.day(), DEC);
    logFile.print(" ");
    logFile.print(dt.hour(), DEC);
    logFile.print(":");
    logFile.print(dt.minute(), DEC);
    logFile.print(":");
    logFile.print(dt.second(), DEC);
    logFile.print("] ");
    logFile.println(eventMsg);
    logFile.close();
  } else {
    Serial.println("ERROR: Failed to write logs to SD card.");
  }
}
