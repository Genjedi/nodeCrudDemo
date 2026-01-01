const express = require('express');
const cors = require('cors');

const app = express();

const index = require('./routes/index');
const userRoute = require('./routes/user.routes')

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.json({ type: 'application/vnd.api+json' }));

// CORS configuration to handle preflight requests
const corsOptions = {
    origin: 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));

app.use(index);
app.use('/api/', userRoute)

module.exports = app;
