// backend/src/app.js
import express from 'express';
import cors from 'cors';
import trialRoutes from './routes/trialRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api', trialRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ 
        message: 'VerdictAI API is running',
        status: 'healthy' 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Something went wrong!',
        details: err.message 
    });
});

export default app;