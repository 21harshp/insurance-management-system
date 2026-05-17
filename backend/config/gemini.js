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

    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const genAI = new GoogleGenerativeAI(apiKey);
    return genAI.getGenerativeModel({ model: modelName });
}

module.exports = { getGeminiModel };
