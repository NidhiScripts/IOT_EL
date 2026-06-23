/**
 * serialReader.js
 * Parses the Arduino SecureSense serial protocol:
 *
 *   TIME:16:30:12
 *   MOTION:NO
 *   SYSTEM:LOCKED
 *   ALARM:OFF
 *   EVENT:INTRUSION        (optional, only on events)
 *   EVENT:WRONG_PASSWORD
 *   EVENT:CORRECT_PASSWORD
 *   EVENT:SYSTEM_LOCKED
 *   EVENT:SYSTEM_UNLOCKED
 */

const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const { EventEmitter } = require('events');

class ArduinoReader extends EventEmitter {
  constructor() {
    super();
    this.port = null;
    this.buffer = {};
  }

  async autoDetectPort() {
    const ports = await SerialPort.list();
    // Prefer ports with USB / Arduino / CH340 / CP210 in manufacturer or path
    const arduino = ports.find(p =>
      /usb|arduino|ch340|cp210|usbserial/i.test(p.manufacturer || p.path || '')
    );
    return arduino ? arduino.path : null;
  }

  async connect(comPort) {
    const portPath = comPort || (await this.autoDetectPort());

    if (!portPath) {
      this.emit('error', new Error('No Arduino serial port found'));
      return false;
    }

    console.log(`[Serial] Connecting to ${portPath} @ 9600 baud`);

    this.port = new SerialPort({ path: portPath, baudRate: 9600 });
    const parser = this.port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

    parser.on('data', (line) => this._parseLine(line.trim()));

    this.port.on('open', () => {
      console.log(`[Serial] Port ${portPath} opened`);
      this.emit('connected', portPath);
    });

    this.port.on('error', (err) => {
      console.error('[Serial] Error:', err.message);
      this.emit('error', err);
    });

    this.port.on('close', () => {
      console.log('[Serial] Port closed');
      this.emit('disconnected');
    });

    return true;
  }

  _parseLine(line) {
    if (!line || line === '----------------------') return;

    if (line.startsWith('TIME:')) {
      this.buffer.time = line.replace('TIME:', '').trim();
    } else if (line.startsWith('MOTION:')) {
      this.buffer.motion = line.replace('MOTION:', '').trim() === 'YES';
    } else if (line.startsWith('SYSTEM:')) {
      this.buffer.system = line.replace('SYSTEM:', '').trim(); // LOCKED / UNLOCKED
    } else if (line.startsWith('ALARM:')) {
      this.buffer.alarm = line.replace('ALARM:', '').trim() === 'ON';
    } else if (line.startsWith('EVENT:')) {
      const eventType = line.replace('EVENT:', '').trim();
      this.buffer.event = eventType;
      // Emit immediately with current buffer
      this.emit('event', {
        ...this.buffer,
        eventType,
        timestamp: Date.now(),
      });
    }

    // Emit a state update whenever we have a meaningful packet
    if (this.buffer.time && this.buffer.system !== undefined) {
      this.emit('state', { ...this.buffer });
    }
  }

  disconnect() {
    if (this.port && this.port.isOpen) {
      this.port.close();
    }
  }
}

module.exports = ArduinoReader;
