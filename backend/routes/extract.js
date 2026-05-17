const express = require('express');
const router = express.Router();
const multer = require('multer');
const { auth } = require('../middleware/auth');
const { getGeminiModel } = require('../config/gemini');

// Use memory storage — no files written to disk
const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 15 * 1024 * 1024, // 15 MB limit
    },
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = [
            'application/pdf',
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ];

        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, images (JPG, PNG, WEBP), and Word documents are allowed.'));
        }
    },
});

// Field definitions for each insurance type
const FIELD_SCHEMAS = {
    life: {
        description: 'Life Insurance Policy',
        fields: {
            policyHolderName: { type: 'string', description: 'Full name of the policy holder' },
            policyHolderAddress: { type: 'string', description: 'Full address of the policy holder' },
            policyNumber: { type: 'string', description: 'Policy number / certificate number' },
            dateOfCommencement: { type: 'date', description: 'Date of commencement (DOC) of the policy, format: YYYY-MM-DD' },
            planTermPPT: { type: 'string', description: 'Plan/Term/PPT in format nnn/nn/nn (e.g., 100/20/15)' },
            premiumAmount: { type: 'number', description: 'Premium amount (numeric value only, no currency symbols)' },
            firstUnpaidPremium: { type: 'date', description: 'First unpaid premium date (FUP), format: YYYY-MM-DD' },
            paymentMode: { type: 'enum', description: 'Payment mode', values: ['Monthly ECS', 'Quarterly', 'Half-Yearly', 'Yearly'] },
            sumAssured: { type: 'number', description: 'Sum assured amount (numeric value only)' },
            dateOfLastPremium: { type: 'date', description: 'Date of last premium paid, format: YYYY-MM-DD' },
            maturityAmount: { type: 'number', description: 'Maturity amount (numeric value only)' },
            mobileNumber: { type: 'string', description: 'Mobile/phone number (10 digits)' },
            dateOfBirth: { type: 'date', description: 'Date of birth of policy holder, format: YYYY-MM-DD' },
            agentCode: { type: 'string', description: 'Agent code / advisor code' },
            nomineeName: { type: 'string', description: 'Nominee name' },
            nomineeRelation: { type: 'string', description: 'Relationship of nominee with policy holder' },
            nomineeDOB: { type: 'date', description: 'Date of birth of nominee, format: YYYY-MM-DD' },
        },
    },
    motor: {
        description: 'Motor / Vehicle Insurance Policy',
        fields: {
            registrationNumber: { type: 'string', description: 'Vehicle registration number (e.g., GJ01AB1234)' },
            policyStartDate: { type: 'date', description: 'Policy start date, format: YYYY-MM-DD' },
            policyEndDate: { type: 'date', description: 'Policy end date / expiry date, format: YYYY-MM-DD' },
            policyNumber: { type: 'string', description: 'Policy number' },
            insuranceCompanyName: { type: 'string', description: 'Name of the insurance company' },
            mobileNumber: { type: 'string', description: 'Mobile/phone number' },
            policyHolderName: { type: 'string', description: 'Full name of the policy holder / insured' },
            policyHolderDOB: { type: 'date', description: 'Date of birth of policy holder, format: YYYY-MM-DD' },
            nomineeName: { type: 'string', description: 'Nominee name' },
            nomineeDOB: { type: 'date', description: 'Date of birth of nominee, format: YYYY-MM-DD' },
            agentName: { type: 'string', description: 'Agent / intermediary name' },
            serviceProviderCompanyName: { type: 'string', description: 'Service provider / broker company name' },
            premiumAmount: { type: 'number', description: 'Total premium amount (numeric value only)' },
        },
    },
    health: {
        description: 'Health Insurance Policy',
        fields: {
            policyStartDate: { type: 'date', description: 'Policy start / inception date, format: YYYY-MM-DD' },
            policyEndDate: { type: 'date', description: 'Policy end / expiry date, format: YYYY-MM-DD' },
            mobileNumber: { type: 'string', description: 'Mobile/phone number' },
            policyHolderName: { type: 'string', description: 'Full name of the policy holder / insured' },
            policyHolderDOB: { type: 'date', description: 'Date of birth of policy holder, format: YYYY-MM-DD' },
            nomineeName: { type: 'string', description: 'Nominee name' },
            nomineeDOB: { type: 'date', description: 'Date of birth of nominee, format: YYYY-MM-DD' },
            companyName: { type: 'string', description: 'Insurance company name' },
            tpaName: { type: 'string', description: 'TPA (Third Party Administrator) name' },
            premiumAmount: { type: 'number', description: 'Premium amount (numeric value only)' },
            agentName: { type: 'string', description: 'Agent / advisor name' },
        },
    },
};

/**
 * Build a prompt for Gemini to extract fields from an insurance document
 */
function buildExtractionPrompt(insuranceType) {
    const schema = FIELD_SCHEMAS[insuranceType];
    if (!schema) {
        throw new Error(`Unknown insurance type: ${insuranceType}`);
    }

    const fieldDescriptions = Object.entries(schema.fields)
        .map(([key, def]) => {
            let line = `  "${key}": ${def.description}`;
            if (def.type === 'enum') {
                line += ` (must be one of: ${def.values.map(v => `"${v}"`).join(', ')})`;
            } else if (def.type === 'date') {
                line += ` (return as YYYY-MM-DD string)`;
            } else if (def.type === 'number') {
                line += ` (return as a number, not a string)`;
            }
            return line;
        })
        .join('\n');

    return `You are an expert insurance document reader. Analyze the uploaded document (which is a ${schema.description} document) and extract the following fields.

IMPORTANT RULES:
1. Return ONLY a valid JSON object with the extracted fields. No markdown, no backticks, no explanation.
2. If a field cannot be found in the document, set its value to "" (empty string) for text/date fields or 0 for number fields.
3. For date fields, convert any date format to YYYY-MM-DD.
4. For number fields, return numeric values only (no commas, no currency symbols).
5. For the payment mode field, match to the closest option from the allowed values.
6. Try your best to extract every piece of information. Look for tables, headers, fine print, and summaries.
7. If the document is unclear or blurry, make your best effort to read the text.

Extract these fields:
${fieldDescriptions}

Return the JSON object now:`;
}

/**
 * POST /api/extract/document
 * Upload a document, extract fields using Gemini AI, and return structured data
 * Body: multipart/form-data with 'file' and 'insuranceType' (life|motor|health)
 */
router.post('/document', auth, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded. Please select a document.' });
        }

        const { insuranceType } = req.body;
        if (!insuranceType || !FIELD_SCHEMAS[insuranceType]) {
            return res.status(400).json({
                message: 'Invalid insurance type. Must be one of: life, motor, health',
            });
        }

        const { buffer, mimetype } = req.file;

        // Get Gemini model
        const model = getGeminiModel();

        // Build the prompt
        const prompt = buildExtractionPrompt(insuranceType);

        // Convert file buffer to base64 for Gemini
        const base64Data = buffer.toString('base64');

        // Send to Gemini with the document
        const result = await model.generateContent([
            {
                inlineData: {
                    mimeType: mimetype,
                    data: base64Data,
                },
            },
            { text: prompt },
        ]);

        const response = result.response;
        const text = response.text();

        // Parse the JSON response from Gemini
        // Clean up any potential markdown formatting
        let cleanedText = text.trim();
        if (cleanedText.startsWith('```json')) {
            cleanedText = cleanedText.slice(7);
        }
        if (cleanedText.startsWith('```')) {
            cleanedText = cleanedText.slice(3);
        }
        if (cleanedText.endsWith('```')) {
            cleanedText = cleanedText.slice(0, -3);
        }
        cleanedText = cleanedText.trim();

        let extractedFields;
        try {
            extractedFields = JSON.parse(cleanedText);
        } catch (parseError) {
            console.error('Failed to parse Gemini response:', cleanedText);
            return res.status(500).json({
                message: 'Failed to parse the extracted data. The document may be unclear or in an unsupported format.',
                rawResponse: cleanedText,
            });
        }

        // Validate and clean the extracted fields against the schema
        const schema = FIELD_SCHEMAS[insuranceType];
        const cleanedFields = {};

        for (const [key, def] of Object.entries(schema.fields)) {
            let value = extractedFields[key];

            if (value === null || value === undefined) {
                cleanedFields[key] = def.type === 'number' ? '' : '';
                continue;
            }

            if (def.type === 'number') {
                // Ensure it's a valid number
                const num = parseFloat(String(value).replace(/[^0-9.-]/g, ''));
                cleanedFields[key] = isNaN(num) ? '' : num;
            } else if (def.type === 'date') {
                // Validate date format
                const dateStr = String(value);
                if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr) && !isNaN(Date.parse(dateStr))) {
                    cleanedFields[key] = dateStr;
                } else {
                    // Try to parse other date formats
                    const parsed = new Date(dateStr);
                    if (!isNaN(parsed.getTime())) {
                        cleanedFields[key] = parsed.toISOString().split('T')[0];
                    } else {
                        cleanedFields[key] = '';
                    }
                }
            } else if (def.type === 'enum') {
                // Check if value is in allowed values
                const strValue = String(value);
                const match = def.values.find(
                    v => v.toLowerCase() === strValue.toLowerCase()
                );
                cleanedFields[key] = match || '';
            } else {
                cleanedFields[key] = String(value);
            }
        }

        res.json({
            fields: cleanedFields,
            message: 'Document processed successfully. Please review the extracted fields.',
        });
    } catch (error) {
        console.error('Document extraction error:', error);

        if (error.message?.includes('GEMINI_API_KEY')) {
            return res.status(500).json({ message: error.message });
        }

        if (error.message?.includes('Invalid file type')) {
            return res.status(400).json({ message: error.message });
        }

        res.status(500).json({
            message: error.message || 'Failed to extract data from document. Please try again or fill the form manually.',
        });
    }
});

// Handle multer errors
router.use((error, req, res, next) => {
    if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File size too large. Maximum allowed size is 15 MB.' });
    }
    next(error);
});

module.exports = router;
