import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import { connectDB } from './config/dbConnect.js';
import notificationRoutes from './routes/notificationRoutes.js';

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json());

app.use((req, res, next) => {
    const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

    res.header('Access-Control-Allow-Origin', allowedOrigin);
    res.header('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }

    next();
});

app.get('/', (req, res) => {
    res.json({ message: 'Notification server is running' });
});

app.use('/api/notifications', notificationRoutes);


connectDB();
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});
