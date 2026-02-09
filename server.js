/**
 * TrapPvP+ WebSocket Relay Server
 * 
 * Broadcasts messages from admin to all connected mod clients.
 * Clients receive title text + sound triggers.
 * 
 * Deploy on Render.com (free tier)
 */

const WebSocket = require('ws');

// Configuration
const PORT = process.env.PORT || 8080;
const ADMIN_KEY = process.env.ADMIN_KEY || 'CHANGE_THIS_SECRET_KEY';

// Track connected clients
const clients = new Set();

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`[TrapPvP+ Relay] Server started on port ${PORT}`);
console.log(`[TrapPvP+ Relay] Waiting for connections...`);

wss.on('connection', (ws, req) => {
    const clientIp = req.socket.remoteAddress;
    clients.add(ws);
    console.log(`[TrapPvP+ Relay] Client connected (${clients.size} total)`);

    // Send welcome message
    ws.send(JSON.stringify({ type: 'CONNECTED', message: 'TrapPvP+ Relay sunucusuna bağlandın!' }));

    ws.on('message', (data) => {
        try {
            const msg = JSON.parse(data.toString());

            // Admin broadcast command
            if (msg.type === 'BROADCAST' && msg.key === ADMIN_KEY) {
                const broadcastPayload = JSON.stringify({
                    type: 'TITLE',
                    text: msg.text || 'TrapPvP+',
                    subtitle: msg.subtitle || '',
                    sound: msg.sound || 'ENDER_DRAGON_GROWL',
                    color: msg.color || 'RED'
                });

                let sent = 0;
                clients.forEach(client => {
                    if (client !== ws && client.readyState === WebSocket.OPEN) {
                        client.send(broadcastPayload);
                        sent++;
                    }
                });

                ws.send(JSON.stringify({ type: 'BROADCAST_SENT', count: sent }));
                console.log(`[TrapPvP+ Relay] Broadcast sent to ${sent} clients: "${msg.text}"`);
            }
            // Ping/keepalive
            else if (msg.type === 'PING') {
                ws.send(JSON.stringify({ type: 'PONG' }));
            }
            // Invalid admin key
            else if (msg.type === 'BROADCAST') {
                ws.send(JSON.stringify({ type: 'ERROR', message: 'Invalid admin key' }));
                console.log(`[TrapPvP+ Relay] Invalid admin key attempt`);
            }
        } catch (err) {
            console.error(`[TrapPvP+ Relay] Error parsing message:`, err.message);
        }
    });

    ws.on('close', () => {
        clients.delete(ws);
        console.log(`[TrapPvP+ Relay] Client disconnected (${clients.size} remaining)`);
    });

    ws.on('error', (err) => {
        console.error(`[TrapPvP+ Relay] WebSocket error:`, err.message);
        clients.delete(ws);
    });
});

// Keepalive ping every 30 seconds to prevent Render from sleeping
setInterval(() => {
    clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.ping();
        }
    });
}, 30000);

console.log(`[TrapPvP+ Relay] Admin key: ${ADMIN_KEY === 'CHANGE_THIS_SECRET_KEY' ? '⚠️  DEFAULT KEY - CHANGE IT!' : '✅ Custom key set'}`);
