import 'dotenv/config';
import { createServer } from 'node:http';
import app from './app.js';
import { pasangRealtime } from './realtime/sesi.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET belum diisi. Salin .env.example menjadi .env lalu isi nilainya.');
  process.exit(1);
}

const port = Number(process.env.PORT || 3000);
const server = createServer(app);

pasangRealtime(server);
server.listen(port, () => {
  console.log(`DOLAN API berjalan di http://localhost:${port}/api/health`);
});
