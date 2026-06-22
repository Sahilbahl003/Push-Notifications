import express from 'express';
import { firebaseMessaging } from '../config/firebaseAdmin.js';
import { NotificationToken } from '../models/NotificationToken.js';

const router = express.Router();

const invalidTokenCodes = new Set([
    'messaging/invalid-registration-token',
    'messaging/registration-token-not-registered',
]);

function normalizeData(data) {
    return Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, String(value)])
    );
}

router.post('/token', async (req, res) => {
    try {
        const { token, userAgent = '' } = req.body;

        if (!token) {
            return res.status(400).json({ message: 'Notification token is required' });
        }

        const savedToken = await NotificationToken.findOneAndUpdate(
            { token },
            {
                token,
                userAgent,
                lastSeenAt: new Date(),
            },
            {
                returnDocument: 'after',
                upsert: true,
                setDefaultsOnInsert: true,
            }
        );

        return res.status(200).json({
            message: 'Notification token saved',
            tokenId: savedToken._id,
        });
    } catch (error) {
        console.error('Error saving notification token:', error);
        return res.status(500).json({ message: 'Could not save notification token' });
    }
});

router.get('/tokens', async (req, res) => {
    try {
        const tokens = await NotificationToken.find()
            .select('-token')
            .sort({ updatedAt: -1 });

        return res.status(200).json({ tokens });
    } catch (error) {
        console.error('Error reading notification tokens:', error);
        return res.status(500).json({ message: 'Could not read notification tokens' });
    }
});

router.post('/send', async (req, res) => {
    try {
        if (!firebaseMessaging) {
            return res.status(500).json({
                message: 'Firebase Admin credentials are not configured on the backend',
            });
        }

        const { title, body, data = {} } = req.body;

        if (!title || !body) {
            return res.status(400).json({ message: 'Title and body are required' });
        }

        const tokenDocs = await NotificationToken.find().select('token');
        const tokens = tokenDocs.map((tokenDoc) => tokenDoc.token);

        if (!tokens.length) {
            return res.status(404).json({ message: 'No notification tokens found' });
        }

        const response = await firebaseMessaging.sendEachForMulticast({
            tokens,
            notification: {
                title,
                body,
            },
            data: normalizeData(data),
        });

        const invalidTokenIds = response.responses
            .map((sendResponse, index) => {
                if (!sendResponse.success && invalidTokenCodes.has(sendResponse.error?.code)) {
                    return tokenDocs[index]._id;
                }

                return null;
            })
            .filter(Boolean);

        if (invalidTokenIds.length) {
            await NotificationToken.deleteMany({ _id: { $in: invalidTokenIds } });
        }

        const errors = response.responses
            .filter((sendResponse) => !sendResponse.success)
            .map((sendResponse) => ({
                code: sendResponse.error?.code,
                message: sendResponse.error?.message,
            }));

        return res.status(200).json({
            message: 'Notification sent from server',
            successCount: response.successCount,
            failureCount: response.failureCount,
            removedInvalidTokens: invalidTokenIds.length,
            errors,
        });
    } catch (error) {
        console.error('Error sending notification:', error);
        return res.status(500).json({ message: 'Could not send notification' });
    }
});

router.delete('/token/:id', async (req, res) => {
    try {
        const deletedToken = await NotificationToken.findByIdAndDelete(req.params.id);

        if (!deletedToken) {
            return res.status(404).json({ message: 'Notification token not found' });
        }

        return res.status(200).json({ message: 'Notification token deleted' });
    } catch (error) {
        console.error('Error deleting notification token:', error);
        return res.status(500).json({ message: 'Could not delete notification token' });
    }
});

export default router;
