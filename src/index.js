import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { setupSocket } from './socket.js';

const app = express();

// Basic configuration for trust proxy (useful for deployment behind a proxy like Nginx or Render)
app.set('trust proxy', true);
app.use(express.json());

// CORS configuration: Allow specific client origins
const origins = (process.env.CLIENT_ORIGINS || 'http://localhost:3000')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

app.use(cors({
    origin: origins,
    credentials: false,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
}));

// Healthcheck route
app.get('/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }));

// Create the HTTP server and setup the Socket.IO server
const server = http.createServer(app);

// Setup Socket.IO server
const io = new Server(server, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    cors: {
        origin: origins,
        methods: ['GET', 'POST'],
        credentials: false,
    },
});

// Setup socket event handlers
setupSocket(io);

// Internal broadcasting to notify users about updates (secure)
function assertInternal(req, res, next) {
    const key = req.get('x-broadcast-key');
    if (!process.env.BROADCAST_KEY || key !== process.env.BROADCAST_KEY) {
        return res.status(401).json({ ok: false, error: 'unauthorized' });
    }
    next();
}

app.post('/internal/broadcast', assertInternal, (req, res) => {
    const { type, payload } = req.body || {};
    if (!type || !payload) return res.status(400).json({ ok: false, error: 'bad_request' });

    if (type === 'message.updated') {
        io.to(`user:${payload.to}`).emit('message:updated', payload);
        io.to(`user:${payload.from}`).emit('message:updated', payload);
        if (payload.listing) io.to(`listing:${payload.listing}`).emit('message:updated', payload);
        return res.json({ ok: true });
    }

    if (type === 'message.deleted') {
        const minimal = { _id: String(payload._id), listing: payload.listing || null };
        io.to(`user:${payload.to}`).emit('message:deleted', minimal);
        io.to(`user:${payload.from}`).emit('message:deleted', minimal);
        if (payload.listing) io.to(`listing:${payload.listing}`).emit('message:deleted', minimal);
        return res.json({ ok: true });
    }

    return res.status(400).json({ ok: false, error: 'unknown_type' });
});

// Start the server and connect to MongoDB
const PORT = Number(process.env.PORT) || 3001;
const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

(async () => {
    try {
        if (!MONGO_URI) throw new Error('Missing MONGODB_URI (or MONGO_URI)');

        mongoose.set('strictQuery', true);
        await mongoose.connect(MONGO_URI);
        console.log('[db] connected');

        server.listen(PORT, () => {
            console.log(`[socket] listening on http://localhost:${PORT}`);
            console.log('[cors] allowed origins:', origins);
        });
    } catch (err) {
        console.error('[startup] fatal:', err);
        process.exit(1);
    }
})();

// Graceful shutdown
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('unhandledRejection', (err) => {
    console.error('[unhandledRejection]', err);
});

function shutdown() {
    console.log('[shutdown] closing server...');
    server.close(() => {
        mongoose.connection.close(false, () => {
            console.log('[shutdown] closed DB and server. Bye.');
            process.exit(0);
        });
    });
    setTimeout(() => process.exit(0), 5000).unref();
}
