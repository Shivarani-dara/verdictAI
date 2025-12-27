// backend/src/controllers/trialController.js
import Trial from '../models/Trial.js';
import { conductCourtTrial } from '../config/aiClients.js';

// CREATE COURT CASE
export const createDebate = async (req, res) => {
    try {
        const { topic, description } = req.body;

        console.log('\n============================================================');
        console.log('⚖️  NEW COURT CASE INITIATED ⚖️');
        console.log('============================================================');
        console.log('📋 Case Topic:', topic);
        console.log('📝 Case Description:', description);

        // Create trial record
        const trial = new Trial({
            topic,
            description,
            status: 'in_progress',
            arguments: []
        });

        await trial.save();
        console.log('✅ Case registered with ID:', trial._id);
        console.log('\n🏛️  Convening court proceedings...\n');

        // Conduct full court trial
        const courtProceedings = await conductCourtTrial(topic);

        // Update trial with all arguments
        trial.arguments = courtProceedings.arguments;
        trial.status = 'awaiting_verdict';
        await trial.save();

        console.log('============================================================');
        console.log('✅ COURT PROCEEDINGS COMPLETED');
        console.log('============================================================');
        console.log('📊 Total Rounds:', courtProceedings.totalRounds);
        console.log('📜 Arguments Recorded:', courtProceedings.arguments.length);
        console.log('👨‍⚖️ Status: Awaiting Judge\'s verdict\n');

        res.status(201).json({
            success: true,
            message: 'Court proceedings completed successfully',
            trial: {
                id: trial._id,
                topic: trial.topic,
                description: trial.description,
                status: trial.status,
                arguments: trial.arguments,
                createdAt: trial.createdAt
            }
        });

    } catch (error) {
        console.error('❌ Court case error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to conduct court proceedings',
            error: error.message
        });
    }
};

// JUDGE SUBMITS VERDICT
export const submitVerdict = async (req, res) => {
    try {
        const { trialId } = req.params;
        const { winner, reasoning } = req.body; // winner: 'prosecution' or 'defense'

        const trial = await Trial.findById(trialId);
        
        if (!trial) {
            return res.status(404).json({
                success: false,
                message: 'Court case not found'
            });
        }

        if (trial.status === 'completed') {
            return res.status(400).json({
                success: false,
                message: 'Verdict already submitted for this case'
            });
        }

        trial.verdict = {
            winner: winner,
            reasoning: reasoning,
            submittedAt: new Date()
        };
        trial.status = 'completed';

        await trial.save();

        console.log('\n⚖️  VERDICT ANNOUNCED ⚖️');
        console.log('═══════════════════════════════════════');
        console.log('📋 Case ID:', trialId);
        console.log('🏆 Ruling:', winner === 'prosecution' ? 'MOTION UPHELD' : 'MOTION REJECTED');
        console.log('⚖️  Winning Side:', winner.toUpperCase());
        console.log('📝 Judge\'s Reasoning:', reasoning);
        console.log('═══════════════════════════════════════\n');

        res.json({
            success: true,
            message: 'Verdict recorded successfully',
            verdict: trial.verdict
        });

    } catch (error) {
        console.error('❌ Verdict submission error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to record verdict',
            error: error.message
        });
    }
};

// GET SINGLE TRIAL
export const getTrial = async (req, res) => {
    try {
        const { trialId } = req.params;
        const trial = await Trial.findById(trialId);

        if (!trial) {
            return res.status(404).json({
                success: false,
                message: 'Court case not found'
            });
        }

        res.json({
            success: true,
            trial
        });

    } catch (error) {
        console.error('❌ Fetch trial error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch court case',
            error: error.message
        });
    }
};

// GET ALL TRIALS
export const getAllTrials = async (req, res) => {
    try {
        const trials = await Trial.find()
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({
            success: true,
            count: trials.length,
            trials
        });

    } catch (error) {
        console.error('❌ Fetch trials error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch court cases',
            error: error.message
        });
    }
};