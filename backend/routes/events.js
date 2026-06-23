const express = require('express');
const router = express.Router();

// ─── In-memory event store ────────────────────────────────────────────────────
const eventStore = {
  _events: [],
  add(entry) {
    // Deduplicate by id
    if (!this._events.find(e => e.id === entry.id)) {
      this._events.unshift(entry); // newest first
      if (this._events.length > 500) this._events.pop(); // cap at 500
    }
  },
  getAll() {
    return this._events;
  },
  clear() {
    this._events = [];
  },
};

// GET /api/events
router.get('/events', (req, res) => {
  res.json({ events: eventStore.getAll() });
});

// POST /api/events  (manual log from frontend)
router.post('/events', (req, res) => {
  const { type } = req.body;
  if (!type) return res.status(400).json({ error: 'type required' });

  const now = new Date();
  const entry = {
    id: String(eventStore.getAll().length + 1).padStart(3, '0'),
    date: now.toLocaleDateString('en-IN').split('/').join('-'),
    time: now.toTimeString().split(' ')[0],
    type,
  };
  eventStore.add(entry);
  res.json({ success: true, event: entry });
});

// DELETE /api/events  (clear logs)
router.delete('/events', (req, res) => {
  eventStore.clear();
  res.json({ success: true });
});

module.exports = router;
module.exports.eventStore = eventStore;
