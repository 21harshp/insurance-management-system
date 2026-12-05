import { useRef, useState } from 'react';
import { extractAPI } from '../../services/api';
import Icon from './Icon';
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
                    <Icon name="document" size={22} />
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
                {extracting ? <span className="spinner spinner-sm" aria-hidden="true" /> : <Icon name="upload" size={16} />}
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
