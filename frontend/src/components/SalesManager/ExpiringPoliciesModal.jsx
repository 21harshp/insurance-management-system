import TableRegion from '../Common/TableRegion';
import Modal from '../Common/Modal';
import { formatDisplayDate, INSURANCE_TYPE_LABELS } from '../../utils/dashboardHelpers';
import './ExpiringPoliciesModal.css';

const ExpiringPoliciesModal = ({ policies, monthLabel, onClose, onOpenPolicy }) => {
    return (
        <Modal onClose={onClose} className="modal-lg sm-expiring-modal" title={`Expiring in ${monthLabel}`}>
            <div className="sm-expiring-modal-body">
                {policies.length === 0 ? (
                    <p className="sm-expiring-empty">No policies expiring this month.</p>
                ) : (
                    <TableRegion className="table-container" label="Expiring policy records">
                        <table className="table sm-expiring-table">
                            <thead>
                                <tr>
                                    <th>Customer</th>
                                    <th>Mobile</th>
                                    <th>Type</th>
                                    <th>Detail</th>
                                    <th>Expires</th>
                                    <th scope="col">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {policies.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.name}</td>
                                        <td>{item.mobile}</td>
                                        <td>
                                            <span className={`badge badge-${item.type === 'health' ? 'primary' : item.type === 'motor' ? 'info' : 'secondary'}`}>
                                                {INSURANCE_TYPE_LABELS[item.type]}
                                            </span>
                                        </td>
                                        <td>{item.detail || '—'}</td>
                                        <td>{formatDisplayDate(item.endDate)}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline"
                                                onClick={() => onOpenPolicy(item.type)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </TableRegion>
                )}
            </div>
        </Modal>
    );
};

export default ExpiringPoliciesModal;
