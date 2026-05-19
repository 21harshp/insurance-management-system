const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Creates a fresh Gemini model instance each time.
 * Model can be configured via GEMINI_MODEL env var.
 * Defaults to gemini-1.5-flash (best free-tier quota).
 */
function getGeminiModel() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not set in environment variables. Please add it to your .env file.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Primary model can be configured via GEMINI_MODEL, defaults to gemini-2.5-flash
    const primaryModelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const fallbackModelName = 'gemini-3.1-flash-lite';

    const primaryModel = genAI.getGenerativeModel({ model: primaryModelName });

    // Use a Proxy to transparently delegate calls, with fallback logic for generateContent
    return new Proxy(primaryModel, {
        get(target, prop, receiver) {
            if (prop === 'generateContent') {
                return async function (...args) {
                    try {
                        console.log(`[Gemini AI] Attempting content generation with primary model: ${primaryModelName}`);
                        return await target.generateContent(...args);
                    } catch (error) {
                        console.warn(`[Gemini AI] Primary model (${primaryModelName}) failed. Error:`, error.message || error);
                        
                        // If the primary model is already the fallback model, propagate the error directly
                        if (primaryModelName === fallbackModelName) {
                            throw error;
                        }
                        
                        console.log(`[Gemini AI] Falling back to model: ${fallbackModelName}`);
                        try {
                            const fallbackModel = genAI.getGenerativeModel({ model: fallbackModelName });
                            return await fallbackModel.generateContent(...args);
                        } catch (fallbackError) {
                            console.error(`[Gemini AI] Fallback model (${fallbackModelName}) also failed. Error:`, fallbackError.message || fallbackError);
                            throw fallbackError;
                        }
                    }
                };
            }

            // Return the property/method from the primary model by default, binding functions to target
            const value = Reflect.get(target, prop, receiver);
            return typeof value === 'function' ? value.bind(target) : value;
        }
    });
}

module.exports = { getGeminiModel };

