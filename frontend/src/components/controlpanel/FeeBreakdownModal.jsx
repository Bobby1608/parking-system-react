import React from 'react';

const FeeBreakdownModal = ({ show, onHide, data }) => {
  if (!show || !data) return null;
  const { fee, feeType, hoursParked, billingId } = data;
  // Dummy breakdown for demo - real backend returns just total fee, but we can simulate
  // For better UI we assume backend returns detailed breakdown? Not in spec, but we show total.
  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog">
        <div className="modal-content">
          <div className="modal-header bg-dark text-white">
            <h5 className="modal-title">Fee Breakdown</h5>
            <button type="button" className="btn-close" onClick={onHide}></button>
          </div>
          <div className="modal-body">
            <p>Hours Parked: <strong>{hoursParked?.toFixed(2)}</strong></p>
            <p>Fee Type: <span className="badge bg-info">{feeType}</span></p>
            <hr />
            <h4>Total Due: <span className="text-success">₹{fee?.toFixed(2)}</span></h4>
            {billingId && <p className="small text-muted">Billing ID: {billingId}</p>}
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onHide}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeeBreakdownModal;