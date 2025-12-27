// backend/src/models/Trial.js
import mongoose from 'mongoose';

const ArgumentSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ['prosecution', 'defense'],
        required: true
    },
    roundNumber: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },
    roundType: {
        type: String,
        enum: ['opening', 'rebuttal', 'counter', 'closing'],
        required: true
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const VerdictSchema = new mongoose.Schema({
    winner: {
        type: String,
        enum: ['prosecution', 'defense'],
        required: true
    },
    reasoning: {
        type: String,
        required: false
    },
    submittedAt: {
        type: Date,
        default: Date.now
    }
});

const TrialSchema = new mongoose.Schema({
    topic: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: false,
        trim: true
    },
    status: {
        type: String,
        enum: ['in_progress', 'awaiting_verdict', 'completed'],
        default: 'in_progress'
    },
    arguments: [ArgumentSchema],
    verdict: VerdictSchema,
    createdAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    }
});

// Auto-update completedAt when verdict is submitted
TrialSchema.pre('save', function(next) {
    if (this.status === 'completed' && !this.completedAt) {
        this.completedAt = new Date();
    }
    next();
});

export default mongoose.model('Trial', TrialSchema);