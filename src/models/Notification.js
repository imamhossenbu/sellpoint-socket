// src/models/Notification.js
import mongoose from 'mongoose';
const { Schema, Types } = mongoose;
const notificationSchema = new Schema({
    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, default: 'general', index: true },
    title: String,           // <-- add for nicer UI titles
    body: String,            // <-- add for body; keep 'message' if you want, but then adjust socket code
    meta: Schema.Types.Mixed,
    readAt: Date
}, { timestamps: true });
export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
