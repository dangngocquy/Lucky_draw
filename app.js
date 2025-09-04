const express = require('express');
const path = require('path');
const http = require('http');

const app = express();
const root = path.join(__dirname);

process.on('SIGTERM', () => {
  process.exit();
});

app.use(express.static(root));
app.get("*", (req, res) => {
    res.sendFile('index.html', { root });
});

const PORT = 3000;
const httpServer = http.createServer(app);

httpServer.listen(PORT, () => {
  console.log(`Frontend server đang chạy trên cổng ${PORT} (HTTP)`);
});

// bảo vệ source
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
  next();
});

// Chặn truy cập vào các file map
app.use('*.map', (req, res) => {
  res.status(404).send('Không tìm thấy');
});
