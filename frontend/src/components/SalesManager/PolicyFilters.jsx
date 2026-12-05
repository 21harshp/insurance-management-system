import { useState } from 'react';
import Icon from '../Common/Icon';
import './PolicyFilters.css';

const PolicyFilters = ({
    search, month, creator, staff, onSearchChange, onMonthChange, onCreatorChange,
    onApply, onReset, onClearMonth, onExport, resultCount,
}) => {
    const [exporting, setExporting] = useState(false);
    const [exportError, setExportError] = useState(false);

    const downloadExcel = async () => {
        setExporting(true);
        setExportError(false);
        try {
            await onExport();
        } catch {
            setExportError(true);
        } finally {
            setExporting(false);
        }
    };

    return (
        <form
            className="table-filters"
            aria-label="Policy filters"
            onSubmit={(event) => {
                event.preventDefault();
                onApply();
            }}
        >
            <label>
                <span className="form-label">Policyholder name</span>
                <input
                    type="search"
                    className="form-input"
                    placeholder="Search by name"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                />
            </label>
            <div>
                <label className="form-label" htmlFor="policy-filter-month">Month and year</label>
                <div className="policy-month-filter">
                    <input
                        id="policy-filter-month"
                        type="month"
                        placeholder="YYYY-MM"
                        pattern="[0-9]{4}-(0[1-9]|1[0-2])"
                        title="Enter the month as YYYY-MM"
                        className="form-input"
                        value={month}
                        onChange={(event) => onMonthChange(event.target.value)}
                    />
                    {month && (
                        <button type="button" className="btn btn-icon btn-outline" onClick={onClearMonth} aria-label="Clear month">
                            <Icon name="close" size={18} />
                        </button>
                    )}
                </div>
            </div>
            <label>
                <span className="form-label">Created by</span>
                <select className="form-select" value={creator} onChange={(event) => onCreatorChange(event.target.value)}>
                    <option value="">Everyone</option>
                    <option value="sm">Sales manager</option>
                    {staff.map((member) => (
                        <option key={member._id} value={member.userId}>
                            {member.name ? `${member.name} (${member.userId})` : member.userId}
                        </option>
                    ))}
                </select>
            </label>
            <div className="policy-filter-actions">
                <button type="submit" className="btn btn-primary">Search</button>
                <button type="button" className="btn btn-outline" onClick={onReset}>Reset</button>
            </div>
            <div className="policy-filter-results">
                <p className="policy-result-count" role="status">
                    {resultCount == null ? '' : `${resultCount} ${resultCount === 1 ? 'policy' : 'policies'} found`}
                </p>
                <button type="button" className="btn btn-outline" onClick={downloadExcel} disabled={!resultCount || exporting}>
                    <img src={`${import.meta.env.BASE_URL}excel_icon.png`} alt="" width="20" height="20" decoding="async" />
                    {exporting ? 'Exporting…' : 'Export to Excel'}
                </button>
            </div>
            {exportError && <p className="form-error policy-export-error" role="alert">Export failed. Try again.</p>}
        </form>
    );
};

export default PolicyFilters;
