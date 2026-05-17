import { useState, useRef } from 'react';
import { extractAPI } from '../../services/api';
import { successMessage, errorMessage } from '../../utils/message';

const DocumentAutoFill = ({ insuranceType, onFieldsExtracted }) => {
    const [extracting, setExtracting] = useState(false);
    const [progress, setProgress] = useState('');
    const fileInputRef = useRef(null);

    const handleDocumentUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setExtracting(true);
        setProgress('Reading document...');

        try {
            setProgress('AI is analyzing your document...');
            const response = await extractAPI.extractFields(file, insuranceType);
            const { fields, message } = response.data;

            // Count how many fields were extracted
            const filledCount = Object.values(fields).filter(
                (v) => v !== '' && v !== 0 && v !== null && v !== undefined
            ).length;
            const totalCount = Object.keys(fields).length;

            onFieldsExtracted(fields);
            successMessage(
                `✅ Extracted ${filledCount}/${totalCount} fields. Please review and correct if needed.`
            );
        } catch (err) {
            console.error('Document extraction error:', err);
            errorMessage(
                err.response?.data?.message ||
                    'Failed to extract data from document. Please try again or fill manually.'
            );
        } finally {
            setExtracting(false);
            setProgress('');
            // Reset file input so the same file can be re-uploaded
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div
            style={{
                marginBottom: '24px',
                padding: '20px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(236,72,153,0.06) 100%)',
                border: '2px dashed rgba(99,102,241,0.3)',
                transition: 'all 0.3s ease',
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            {/* Animated background shimmer while extracting */}
            {extracting && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: '-100%',
                        width: '200%',
                        height: '100%',
                        background:
                            'linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.08) 50%, transparent 100%)',
                        animation: 'shimmer 2s infinite linear',
                        pointerEvents: 'none',
                        zIndex: 0,
                    }}
                />
            )}

            <div style={{ position: 'relative', zIndex: 1 }}>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '10px',
                    }}
                >
                    <div
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px',
                            flexShrink: 0,
                        }}
                    >
                        🤖
                    </div>
                    <div>
                        <h4
                            style={{
                                margin: 0,
                                fontSize: '15px',
                                fontWeight: '600',
                                color: '#1e293b',
                                lineHeight: 1.3,
                            }}
                        >
                            Auto-Fill with AI
                        </h4>
                        <p
                            style={{
                                margin: 0,
                                fontSize: '12.5px',
                                color: '#64748b',
                                lineHeight: 1.4,
                            }}
                        >
                            Upload a policy document (PDF/Image) and AI will extract &amp; fill all fields
                        </p>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <label
                        htmlFor={`doc-autofill-${insuranceType}`}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 20px',
                            background: extracting
                                ? '#94a3b8'
                                : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                            color: '#fff',
                            borderRadius: '8px',
                            cursor: extracting ? 'not-allowed' : 'pointer',
                            fontWeight: '600',
                            fontSize: '13.5px',
                            transition: 'all 0.2s ease',
                            boxShadow: extracting
                                ? 'none'
                                : '0 4px 12px rgba(99,102,241,0.35)',
                        }}
                    >
                        {extracting ? (
                            <>
                                <span
                                    style={{
                                        display: 'inline-block',
                                        width: '16px',
                                        height: '16px',
                                        border: '2.5px solid rgba(255,255,255,0.3)',
                                        borderTopColor: '#fff',
                                        borderRadius: '50%',
                                        animation: 'spin 0.8s linear infinite',
                                    }}
                                />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                    <polyline points="17 8 12 3 7 8" />
                                    <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                                Upload &amp; Auto-Fill
                            </>
                        )}
                    </label>

                    <input
                        ref={fileInputRef}
                        id={`doc-autofill-${insuranceType}`}
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        onChange={handleDocumentUpload}
                        disabled={extracting}
                        style={{ display: 'none' }}
                    />

                    {extracting && progress && (
                        <span
                            style={{
                                fontSize: '13px',
                                color: '#6366f1',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                            }}
                        >
                            <span
                                style={{
                                    display: 'inline-block',
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '50%',
                                    background: '#6366f1',
                                    animation: 'pulse 1.5s infinite',
                                }}
                            />
                            {progress}
                        </span>
                    )}
                </div>
            </div>

            {/* Inline keyframe styles */}
            <style>{`
                @keyframes shimmer {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(50%); }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
            `}</style>
        </div>
    );
};

export default DocumentAutoFill;
