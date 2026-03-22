/**
 * WM2 OGA International — Local Server
 * Version: 2.2 FIXED
 * ใช้สำหรับรัน WM2 บน Windows แบบ LAN
 */

const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT = 3388;
const HTML_FILE = path.join(__dirname, '..', 'WM2-OGA-v2.2.html');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.ico':  'image/x-icon',
};

const server = http.createServer((req, res) => {
  // CORS headers (for Google Sheets sync)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  let filePath = HTML_FILE;
  if (req.url !== '/' && req.url !== '/index.html') {
    const tryPath = path.join(__dirname, '..', req.url);
    if (fs.existsSync(tryPath) && fs.statSync(tryPath).isFile()) {
      filePath = tryPath;
    }
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ext  = path.extname(filePath);
  const mime = MIME[ext] || 'text/plain';

  try {
    const content = fs.readFileSync(filePath);
    res.writeHead(200, { 'Content-Type': mime });
    res.end(content);
  } catch (e) {
    res.writeHead(500);
    res.end('Error: ' + e.message);
  }
});

// Get local IP
const os = require('os');
function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return 'localhost';
}

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIP();
  console.log('\n  ✅ WM2 Server พร้อมใช้งาน\n');
  console.log(`  🖥️  Local:   http://localhost:${PORT}`);
  console.log(`  🌐 Network: http://${ip}:${PORT}`);
  console.log('\n  แชร์ URL Network ให้ PDA / Android เพื่อใช้งานบน LAN');
  console.log('  กด Ctrl+C เพื่อหยุด server\n');
});
