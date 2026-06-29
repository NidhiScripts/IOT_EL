import { createContext, useContext, useEffect, useReducer, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SecurityContext = createContext(null);

const BACKEND_URL = 'http://localhost:3001';

const initialState = {
  systemStatus: 'UNLOCKED',
  motionDetected: false,
  alarmStatus: false,
  currentTime: '--:--:--',
  currentDate: '--/--/----',
  correctLogins: 0,
  wrongAttempts: 0,
  lastLoginTime: null,
  totalIntrusions: 0,
  todayIntrusions: 0,
  alarmActivations: 0,
  connectedPort: null,
  demoMode: true,
  threatLevel: 'LOW',
  personCount: 0,
  confidence: 0.0,
  lastImagePath: '',
  lastAlertTime: 'N/A',
  falseAlarmCount: 0,
  humanDetectionCount: 0,
};

function stateReducer(state, action) {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export function SecurityProvider({ children }) {
  const [state, dispatch] = useReducer(stateReducer, initialState);
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [connected, setConnected] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const socketRef = useRef(null);
  const alertIdRef = useRef(0);

  const [decisionLog, setDecisionLog] = useState([]);
  const [sqliteAnalytics, setSqliteAnalytics] = useState(null);
  const [dailyReport, setDailyReport] = useState(null);

  // Motion history for charts (last 20 ticks)
  const [motionHistory, setMotionHistory] = useState(
    Array.from({ length: 20 }, (_, i) => ({
      t: `${i}s`,
      motion: 0,
      intrusion: 0,
    }))
  );

  const fetchDecisionLog = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/decision-log`);
      const data = await res.json();
      setDecisionLog(data.logs || []);
    } catch (err) {
      console.error("Failed to fetch decision log:", err);
    }
  };

  const fetchSqliteAnalytics = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/sqlite-analytics`);
      const data = await res.json();
      setSqliteAnalytics(data);
    } catch (err) {
      console.error("Failed to fetch SQLite analytics:", err);
    }
  };

  const fetchDailyReport = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/daily-report`);
      const data = await res.json();
      setDailyReport(data);
    } catch (err) {
      console.error("Failed to fetch daily report:", err);
    }
  };

  // Connect to backend Socket.IO
  useEffect(() => {
    const socket = io(BACKEND_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      fetchDecisionLog();
      fetchSqliteAnalytics();
      fetchDailyReport();
    });
    socket.on('disconnect', () => setConnected(false));

    socket.on('state', (data) => {
      dispatch({ type: 'SET_STATE', payload: data });

      // Update motion history
      setMotionHistory(prev => {
        const next = [...prev.slice(1), {
          t: data.currentTime?.slice(3) || '',
          motion: data.motionDetected ? 1 : 0,
          intrusion: (data.motionDetected && data.systemStatus === 'LOCKED') ? 1 : 0,
        }];
        return next;
      });

      // Refetch database logs and analytics
      fetchDecisionLog();
      fetchSqliteAnalytics();
      fetchDailyReport();
    });

    socket.on('events', (evts) => setEvents(evts));

    socket.on('alert', (alert) => {
      const id = ++alertIdRef.current;
      const newAlert = { id, ...alert, ts: Date.now() };
      setAlerts(prev => [newAlert, ...prev].slice(0, 8));
      // Auto-dismiss after 6s
      setTimeout(() => {
        setAlerts(prev => prev.filter(a => a.id !== id));
      }, 6000);
    });

    // Initial load
    fetchDecisionLog();
    fetchSqliteAnalytics();
    fetchDailyReport();

    return () => socket.disconnect();
  }, []);

  const toggleTheme = () => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      return next;
    });
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const dismissAlert = (id) => setAlerts(prev => prev.filter(a => a.id !== id));

  return (
    <SecurityContext.Provider value={{
      state,
      events,
      alerts,
      connected,
      theme,
      activeSection,
      setActiveSection,
      isFullscreen,
      toggleTheme,
      toggleFullscreen,
      dismissAlert,
      motionHistory,
      socket: socketRef.current,
      decisionLog,
      sqliteAnalytics,
      dailyReport,
      fetchDecisionLog,
      fetchSqliteAnalytics,
      fetchDailyReport,
    }}>
      {children}
    </SecurityContext.Provider>
  );
}

export const useSecurity = () => {
  const ctx = useContext(SecurityContext);
  if (!ctx) throw new Error('useSecurity must be used within SecurityProvider');
  return ctx;
};
