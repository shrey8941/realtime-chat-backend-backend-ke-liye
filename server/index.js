const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const server = http.createServer(app); // ✅ Single HTTP server

app.use(express.json());

// CORS Setup
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000', // ✅ Correct URL
    methods: ['GET', 'POST'],
    credentials: true
}));

// Health Check Route
app.get('/', (req, res) => {
    res.json({ status: 'OK', message: '👌 RealTime Chat API Running!' });
});

// Room Data
const rooms = new Map();

// ✅ Socket.io setup
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
        methods: ['GET', 'POST']
    }
});

// Socket Events
io.on('connection', (socket) => {
    console.log('😀 Socket connected:', socket.id);

    // === JOIN ROOM EVENT ===
    socket.on('join', ({ roomId, username }) => {
        socket.join(roomId);

        if (!rooms.has(roomId)) rooms.set(roomId, new Set());
        rooms.get(roomId).add(socket.id);

        console.log(`${username} joined room ${roomId}`);
    });

    // === MESSAGE EVENT ===
    socket.on('message', ({ roomId, username, message }) => {
        console.log(`🗨️ Message from ${username} in ${roomId}: ${message}`);

        io.to(roomId).emit('message', { username, message });
    });


    // === DISCONNECT EVENT ===s
    socket.on('disconnect', () => {
        console.log('❌ Socket disconnected:', socket.id);
    });
});


// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`😃 Server listening on http://localhost:${PORT}`);
});
