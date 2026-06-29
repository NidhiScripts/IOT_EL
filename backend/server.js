/**
 * server.js – SecureSense Backend
 * Express REST + Socket.IO + Arduino serial reader
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const ArduinoReader = require('./serialReader');
const eventsRouter = require('./routes/events');
const { eventStore } = require('./routes/events');

const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json());
app.use('/captured_images', express.static(path.join(__dirname, '../captured_images')));
app.use('/api', eventsRouter);

// ─── Python Integration Endpoints ─────────────────────────────────────────────
app.post('/api/update', (req, res) => {
  const { state, event } = req.body;
  if (state) {
    systemState = { ...systemState, ...state };
    broadcastState();
  }
  if (event) {
    addEvent(event.type);
  }
  res.json({ success: true });
});

app.get('/api/sqlite-analytics', async (req, res) => {
  try {
    const response = await fetch('http://localhost:5001/api/analytics');
    if (!response.ok) throw new Error('Python API returned error');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analytics from Python service' });
  }
});

app.get('/api/decision-log', async (req, res) => {
  try {
    const limit = req.query.limit || 30;
    const response = await fetch(`http://localhost:5001/api/logs?limit=${limit}`);
    if (!response.ok) throw new Error('Python API returned error');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch logs from Python service' });
  }
});

app.get('/api/daily-report', async (req, res) => {
  try {
    const response = await fetch('http://localhost:5001/api/daily-report');
    if (!response.ok) throw new Error('Python API returned error');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch daily report from Python service' });
  }
});

// ─── Shared state ────────────────────────────────────────────────────────────
let systemState = {
  systemStatus: 'UNLOCKED',
  motionDetected: false,
  alarmStatus: false,
  currentTime: '--:--:--',
  currentDate: new Date().toLocaleDateString('en-IN'),
  correctLogins: 0,
  wrongAttempts: 0,
  lastLoginTime: null,
  totalIntrusions: 0,
  todayIntrusions: 0,
  alarmActivations: 0,
  connectedPort: null,
  demoMode: true,
};

// ─── Socket.IO ───────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('[Socket] Client connected:', socket.id);
  // Send current state immediately
  socket.emit('state', systemState);
  socket.emit('events', eventStore.getAll());

  socket.on('disconnect', () => {
    console.log('[Socket] Client disconnected:', socket.id);
  });
});

function broadcastState() {
  io.emit('state', systemState);
}

function addEvent(type) {
  const now = new Date();
  const entry = {
    id: String(eventStore.getAll().length + 1).padStart(3, '0'),
    date: now.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })
          .split('/').join('-'),
    time: now.toTimeString().split(' ')[0],
    type,
  };
  eventStore.add(entry);
  io.emit('events', eventStore.getAll());
  io.emit('alert', { type, time: entry.time });
}

// ─── Arduino Serial ───────────────────────────────────────────────────────────
const reader = new ArduinoReader();

async function startSerial() {
  const comPort = process.env.COM_PORT || null;
  const connected = await reader.connect(comPort);

  if (!connected) {
    console.log('[Server] No Arduino found – starting DEMO mode');
    startDemoMode();
    return;
  }

  systemState.demoMode = false;
  systemState.connectedPort = comPort;

  reader.on('state', (data) => {
    const prevAlarm = systemState.alarmStatus;
    const prevMotion = systemState.motionDetected;

    systemState.currentTime = data.time || systemState.currentTime;
    systemState.motionDetected = !!data.motion;
    systemState.systemStatus = data.system || systemState.systemStatus;
    systemState.alarmStatus = !!data.alarm;

    if (!prevAlarm && systemState.alarmStatus) {
      systemState.alarmActivations++;
    }
    if (!prevMotion && systemState.motionDetected && systemState.systemStatus === 'LOCKED') {
      systemState.totalIntrusions++;
      systemState.todayIntrusions++;
    }

    broadcastState();
  });

  reader.on('event', (data) => {
    switch (data.eventType) {
      case 'INTRUSION':
        addEvent('Motion Detected / Intrusion');
        break;
      case 'WRONG_PASSWORD':
        systemState.wrongAttempts++;
        addEvent('Wrong Password');
        break;
      case 'CORRECT_PASSWORD':
        systemState.correctLogins++;
        systemState.lastLoginTime = data.time;
        addEvent('Correct Password');
        break;
      case 'SYSTEM_ARMED':
        systemState.systemStatus = 'LOCKED';
        addEvent('System Locked');
        break;
      case 'SYSTEM_DISARMED':
        systemState.systemStatus = 'UNLOCKED';
        addEvent('System Unlocked');
        break;
      default:
        addEvent(data.eventType);
    }
    broadcastState();
  });
}

// ─── Demo Mode ────────────────────────────────────────────────────────────────
function startDemoMode() {
  systemState.demoMode = true;
  systemState.connectedPort = 'DEMO';
  systemState.systemStatus = 'LOCKED';
  systemState.correctLogins = 15;
  systemState.wrongAttempts = 2;
  systemState.totalIntrusions = 8;
  systemState.todayIntrusions = 3;
  systemState.alarmActivations = 5;
  systemState.lastLoginTime = '16:25:10';

  // Seed some demo events
  const seedEvents = [
    { id: '001', date: '22-06-2026', time: '16:25:21', type: 'Motion Detected' },
    { id: '002', date: '22-06-2026', time: '16:27:10', type: 'Wrong Password' },
    { id: '003', date: '22-06-2026', time: '16:28:45', type: 'System Locked' },
    { id: '004', date: '22-06-2026', time: '16:30:12', type: 'Motion Detected / Intrusion' },
    { id: '005', date: '22-06-2026', time: '16:31:55', type: 'Correct Password' },
  ];
  seedEvents.forEach(e => eventStore.add(e));

  let tick = 0;
  let motionPhase = false;

  setInterval(() => {
    tick++;
    const now = new Date();
    systemState.currentTime = now.toTimeString().split(' ')[0];
    systemState.currentDate = now.toLocaleDateString('en-IN');

    // Toggle motion every ~15 seconds
    if (tick % 15 === 0) {
      motionPhase = !motionPhase;
      systemState.motionDetected = motionPhase;

      if (motionPhase && systemState.systemStatus === 'LOCKED') {
        systemState.alarmStatus = true;
        systemState.totalIntrusions++;
        systemState.todayIntrusions++;
        systemState.alarmActivations++;
        addEvent('Motion Detected / Intrusion');
      } else {
        systemState.alarmStatus = false;
      }
    }

    // Occasional wrong password
    if (tick % 40 === 0) {
      systemState.wrongAttempts++;
      addEvent('Wrong Password');
    }

    broadcastState();
  }, 1000);
}

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`[Server] SecureSense backend running on http://localhost:${PORT}`);
  if (process.env.PYTHON_INTEGRATION === 'true') {
    console.log('[Server] PYTHON_INTEGRATION=true – bypassing local serial and simulator. Waiting for telemetry from Python.');
    systemState.demoMode = (process.env.DEMO_MODE === 'true');
  } else if (process.env.DEMO_MODE === 'true') {
    console.log('[Server] DEMO_MODE=true – skipping serial, using simulated data');
    startDemoMode();
  } else {
    startSerial();
  }
});
