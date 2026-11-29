import { useRef, useState } from 'react';
import { extractAPI } from '../../services/api';
import './DocumentAutoFill.css';

const DocumentAutoFill = ({ insuranceType, onFieldsExtracted }) => {
    const inputRef = useRef(null);
    const [extracting, setExtracting] = useState(false);
    const [status, setStatus] = useState('');
    const [error, setError] = useState('');

    const handleDocumentUpload = async (event) => {
        const input = event.currentTarget;
        const file = input.files[0];
        if (!file) return;

        setExtracting(true);
        setError('');
        setStatus('Analyzing document…');

        try {
            const { data: { fields } } = await extractAPI.extractFields(file, insuranceType);
            const values = Object.values(fields);
            const filled = values.filter((value) => value !== '' && value !== 0 && value != null).length;
            onFieldsExtracted(fields);
            setStatus(filled
                ? `Filled ${filled} of ${values.length} fields. Review them before saving.`
                : 'No fields were found. Try another file or enter the details manually.');
        } catch (err) {
            setStatus('');
            setError(err.response?.data?.message || 'The document could not be read. Try another file or enter the details manually.');
        } finally {
            input.value = '';
            setExtracting(false);
        }
    };

    return (
        <section className="document-autofill" aria-label="Document autofill">
            <div className="document-autofill-description">
                <span className="document-autofill-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M8 14h8m-8 3h5m5-14v6m-3-3h6" />
                    </svg>
                </span>
                <div>
                    <h3>Autofill from a document</h3>
                    <p>Upload a PDF or image to extract policy details.</p>
                </div>
            </div>
            <button
                type="button"
                className="btn btn-outline"
                onClick={() => inputRef.current?.click()}
                disabled={extracting}
            >
                {extracting ? 'Analyzing…' : 'Upload document'}
            </button>
            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={handleDocumentUpload}
                disabled={extracting}
                hidden
            />
            {status && <p className="document-autofill-feedback" role="status">{status}</p>}
            {error && <p className="document-autofill-feedback form-error" role="alert">{error}</p>}
        </section>
    );
};

export default DocumentAutoFill;
