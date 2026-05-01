import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import { connectDB } from './config/dbConnect.js';
const app = express();
const port = 8000;

app.get('/', (req, res) => {
    res.send('Hello World!')
})


connectDB();
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})