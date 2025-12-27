// backend/src/config/aiClients.js
import dotenv from 'dotenv';
import { HttpsProxyAgent } from 'https-proxy-agent';
import fetch from 'node-fetch';

dotenv.config();

// Proxy for hostel network
const proxyAgent = new HttpsProxyAgent('http://B211330:VQ33VE@studentnet.rgukt.ac.in:3128');

const fetchWithProxy = (url, options = {}) => {
    return fetch(url, {
        ...options,
        agent: proxyAgent
    });
};

// Groq AI Client - Model 1 (PRO side)
export const getGroqResponse = async (message, personality = {}) => {
    const systemPrompt = `You are participating in a debate arguing FOR/IN FAVOR of the following topic.
Your stance: SUPPORT and AGREE with this position.
Tone: ${personality.tone || 'professional'}.
Provide strong arguments SUPPORTING this viewpoint (2-3 paragraphs max).
Be persuasive and make the best case FOR this position.

Topic: ${message}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "user", content: systemPrompt }
            ],
            temperature: 0.7,
            max_tokens: 500
        })
    };
    
    try {
        const response = await fetchWithProxy(
            'https://api.groq.com/openai/v1/chat/completions',
            options
        );
        const data = await response.json();
        
        if (data.error) throw new Error(data.error.message);
        
        return {
            model: 'groq-pro',
            content: data.choices[0].message.content,
            timestamp: new Date()
        };
    } catch (error) {
        console.error('Groq Error:', error.message);
        throw error;
    }
};

// Groq AI Client - Model 2 (CON side - OPPOSITE viewpoint)
export const getGroqResponse2 = async (message, personality = {}) => {
    const systemPrompt = `You are participating in a debate arguing AGAINST/OPPOSING the following topic.
Your stance: DISAGREE and OPPOSE this position.
Tone: ${personality.tone || 'professional'}.
Provide strong arguments AGAINST this viewpoint (2-3 paragraphs max).
Be persuasive and make the best case AGAINST this position.

Topic: ${message}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "user", content: systemPrompt }
            ],
            temperature: 0.7,
            max_tokens: 500
        })
    };
    
    try {
        const response = await fetchWithProxy(
            'https://api.groq.com/openai/v1/chat/completions',
            options
        );
        const data = await response.json();
        
        if (data.error) throw new Error(data.error.message);
        
        return {
            model: 'groq-con',
            content: data.choices[0].message.content,
            timestamp: new Date()
        };
    } catch (error) {
        console.error('Groq Model 2 Error:', error.message);
        throw error;
    }
};

// Together AI Client (FREE alternative - 60 req/min)
export const getTogetherResponse = async (message, personality = {}) => {
    const systemPrompt = `You are participating in a debate. 
Personality: ${personality.stance || 'neutral'} stance, ${personality.tone || 'professional'} tone.
Provide your opinion on the topic independently. Do NOT reference or respond to opponent's arguments.
Give a clear, structured argument (2-3 paragraphs max).

Topic: ${message}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.TOGETHER_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "meta-llama/Llama-3-8b-chat-hf",
            messages: [
                { role: "user", content: systemPrompt }
            ],
            temperature: personality.emotion || 0.7,
            max_tokens: 500
        })
    };
    
    try {
        const response = await fetchWithProxy(
            'https://api.together.xyz/v1/chat/completions',
            options
        );
        const data = await response.json();
        
        if (data.error) throw new Error(data.error.message);
        
        return {
            model: 'together-llama3',
            content: data.choices[0].message.content,
            timestamp: new Date()
        };
    } catch (error) {
        console.error('Together AI Error:', error.message);
        throw error;
    }
};

// Prosecution argument generator
const getProsecutionArgument = async (topic, roundNumber, previousArguments = []) => {
    const context = previousArguments.length > 0 
        ? `\n\nPrevious defense arguments to counter:\n${previousArguments.map((arg, i) => `Defense Round ${i + 1}: ${arg}`).join('\n')}`
        : '';

    const systemPrompt = `You are a skilled PROSECUTOR in a court trial.
Round ${roundNumber} of arguments.
Your role: Present compelling arguments IN FAVOR of the motion/topic.
Style: Professional, evidence-based, persuasive legal arguments.
Format: 2-3 strong paragraphs.${context}

Motion being argued: ${topic}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "user", content: systemPrompt }
            ],
            temperature: 0.7,
            max_tokens: 500
        })
    };
    
    const response = await fetchWithProxy(
        'https://api.groq.com/openai/v1/chat/completions',
        options
    );
    const data = await response.json();
    
    if (data.error) throw new Error(data.error.message);
    
    return data.choices[0].message.content;
};

// Defense argument generator
const getDefenseArgument = async (topic, roundNumber, previousArguments = []) => {
    const context = previousArguments.length > 0 
        ? `\n\nPrevious prosecution arguments to refute:\n${previousArguments.map((arg, i) => `Prosecution Round ${i + 1}: ${arg}`).join('\n')}`
        : '';

    const systemPrompt = `You are a skilled DEFENSE ATTORNEY in a court trial.
Round ${roundNumber} of arguments.
Your role: Present compelling arguments AGAINST the motion/topic.
Style: Professional, evidence-based, persuasive legal arguments.
Format: 2-3 strong paragraphs.${context}

Motion being challenged: ${topic}`;

    const options = {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "user", content: systemPrompt }
            ],
            temperature: 0.7,
            max_tokens: 500
        })
    };
    
    const response = await fetchWithProxy(
        'https://api.groq.com/openai/v1/chat/completions',
        options
    );
    const data = await response.json();
    
    if (data.error) throw new Error(data.error.message);
    
    return data.choices[0].message.content;
};

// COURT TRIAL ORCHESTRATOR - Conducts full trial with multiple rounds
export const conductCourtTrial = async (topic) => {
    console.log(`\n🏛️  Starting 4-round court trial on: "${topic}"\n`);
    
    const trialArguments = [];
    const prosecutionArgs = [];
    const defenseArgs = [];
    
    // Map rounds to schema enum values
    const roundTypes = ['opening', 'rebuttal', 'counter', 'closing'];

    try {
        for (let round = 0; round < 4; round++) {
            const roundNumber = round + 1;
            const roundType = roundTypes[round];
            
            console.log(`\n📢 ROUND ${roundNumber} (${roundType.toUpperCase()}) - Prosecution presents...`);
            
            // Prosecution presents
            const prosecutionArgument = await getProsecutionArgument(
                topic, 
                roundNumber, 
                defenseArgs
            );
            
            prosecutionArgs.push(prosecutionArgument);
            trialArguments.push({
                role: 'prosecution',
                roundNumber: roundNumber,
                roundType: roundType,
                content: prosecutionArgument,
                timestamp: new Date()
            });
            
            console.log(`✅ Prosecution argument recorded (${prosecutionArgument.length} chars)`);
            
            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));
            
            console.log(`\n🛡️  ROUND ${roundNumber} (${roundType.toUpperCase()}) - Defense responds...`);
            
            // Defense responds
            const defenseArgument = await getDefenseArgument(
                topic, 
                roundNumber, 
                prosecutionArgs
            );
            
            defenseArgs.push(defenseArgument);
            trialArguments.push({
                role: 'defense',
                roundNumber: roundNumber,
                roundType: roundType,
                content: defenseArgument,
                timestamp: new Date()
            });
            
            console.log(`✅ Defense argument recorded (${defenseArgument.length} chars)`);
            
            // Delay between rounds
            if (round < 3) {
                await new Promise(resolve => setTimeout(resolve, 500));
            }
        }

        console.log(`\n✅ All 4 rounds completed successfully!`);
        
        return {
            totalRounds: 4,
            arguments: trialArguments,
            prosecutionCount: prosecutionArgs.length,
            defenseCount: defenseArgs.length
        };

    } catch (error) {
        console.error('❌ Court trial error:', error);
        throw new Error(`Failed to conduct court trial: ${error.message}`);
    }
};

// Orchestrator - Gets responses from both models independently
export const getDebateResponses = async (topic, personalityConfig) => {
    try {
        // Use two different Groq models for variety (both completely free)
        const [response1, response2] = await Promise.all([
            getGroqResponse(topic, personalityConfig.model1).catch(err => {
                console.error('Groq Model 1 failed:', err.message);
                return {
                    model: 'groq-failed',
                    content: 'AI Model 1 is currently unavailable. Please check your Groq API key at https://console.groq.com',
                    timestamp: new Date()
                };
            }),
            getGroqResponse2(topic, personalityConfig.model2).catch(err => {
                console.error('Groq Model 2 failed:', err.message);
                // Fallback to same model if second fails
                return getGroqResponse(topic, personalityConfig.model2).catch(() => ({
                    model: 'groq-failed',
                    content: 'AI Model 2 is currently unavailable. Both models are experiencing issues.',
                    timestamp: new Date()
                }));
            })
        ]);

        return {
            model1: response1,
            model2: response2
        };
    } catch (error) {
        console.error('Debate orchestration error:', error);
        throw error;
    }
};