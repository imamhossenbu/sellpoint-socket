import jwt from 'jsonwebtoken';
import ChatMessage from './models/ChatMessage.js';
import Notification from './models/Notification.js';
import User from './models/User.js';

const serializeMsg = (m) => ({
    _id: m._id,
    listing: m.listing,
    from: String(m.from),
    to: String(m.to),
    text: m.text,
    createdAt: m.createdAt,
    readAt: m.readAt || null,
});

export function setupSocket(io) {
    // Accept either JWT or raw userId (dev)
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            const rawId = socket.handshake.auth?.userId || socket.handshake.query?.userId;
            if (token) {
                const { sub } = jwt.verify(token, process.env.JWT_SECRET);
                socket.userId = String(sub);
            } else if (rawId) {
                socket.userId = String(rawId);
            } else {
                return next(new Error('unauthorized'));
            }
            next();
        } catch {
            next(new Error('unauthorized'));
        }
    });

    io.on('connection', (socket) => {
        const uid = socket.userId;
        socket.join(`user:${uid}`);

        socket.on('join', ({ listingId }) => {
            if (listingId) socket.join(`listing:${listingId}`);
        });

        socket.on('chat:started', async ({ listingId, sellerId }) => {
            if (!sellerId) return;
            const note = await Notification.create({
                user: sellerId,
                type: 'chat_started',
                title: 'New chat opened',
                body: 'A buyer opened the chat on your listing.',
                meta: { listingId, from: uid },
            });
            io.to(`user:${sellerId}`).emit('notification:new', note);
        });

        // Message send handler
        socket.on('message:send', async (payload, ack) => {
            try {
                const { listingId, to, text } = payload || {};
                const clean = String(text || '').trim();
                if (!to || !clean) return ack?.({ ok: false, error: 'bad_request' });

                const msg = await ChatMessage.create({
                    listing: listingId || null,
                    from: uid,
                    to: String(to),
                    text: clean.slice(0, 2000),
                });

                const safe = serializeMsg(msg);

                // Deliver to recipient & anyone watching the listing
                io.to(`user:${to}`).emit('message:new', safe);
                if (listingId) socket.to(`listing:${listingId}`).emit('message:new', safe);

                // Notification
                const sender = await User.findById(uid).select('name').lean();
                const note = await Notification.create({
                    user: String(to),
                    type: 'message',
                    title: 'New message',
                    body: `${sender?.name || 'A user'}: ${clean.slice(0, 80)}`,
                    meta: { listingId, from: uid, messageId: msg._id },
                });
                io.to(`user:${to}`).emit('notification:new', note);

                ack?.({ ok: true, msg: safe });
            } catch (e) {
                console.error('message:send error', e);
                ack?.({ ok: false, error: 'server_error' });
            }
        });

        // Message update handler
        socket.on('message:update', async ({ messageId, newText }) => {
            try {
                const msg = await ChatMessage.findByIdAndUpdate(
                    messageId,
                    { text: newText, editedAt: new Date() },
                    { new: true }
                );

                if (!msg) {
                    return socket.emit('message:update:error', { message: 'Message not found' });
                }

                const updatedMsg = serializeMsg(msg);

                // Emit updated message to the sender and receiver
                io.to(`user:${msg.to}`).emit('message:updated', updatedMsg);
                io.to(`user:${msg.from}`).emit('message:updated', updatedMsg);

                // If the message is related to a listing, notify everyone watching that listing
                if (msg.listing) {
                    io.to(`listing:${msg.listing}`).emit('message:updated', updatedMsg);
                }

            } catch (e) {
                console.error('Error updating message', e);
                socket.emit('message:update:error', { message: 'Failed to update message' });
            }
        });

        // Message delete handler
        socket.on('message:delete', async ({ messageId }) => {
            try {
                const msg = await ChatMessage.findByIdAndDelete(messageId);

                if (!msg) {
                    return socket.emit('message:delete:error', { message: 'Message not found' });
                }

                const deletedMsg = { _id: msg._id, listing: msg.listing };

                // Emit deleted message to the sender and receiver
                io.to(`user:${msg.to}`).emit('message:deleted', deletedMsg);
                io.to(`user:${msg.from}`).emit('message:deleted', deletedMsg);

                if (msg.listing) {
                    io.to(`listing:${msg.listing}`).emit('message:deleted', deletedMsg);
                }

            } catch (e) {
                console.error('Error deleting message', e);
                socket.emit('message:delete:error', { message: 'Failed to delete message' });
            }
        });
    });
}
