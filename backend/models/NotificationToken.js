import mongoose from 'mongoose';

const notificationTokenSchema = new mongoose.Schema(
    {
        token: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        userAgent: {
            type: String,
            default: '',
        },
        lastSeenAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

export const NotificationToken = mongoose.model('NotificationToken', notificationTokenSchema);
