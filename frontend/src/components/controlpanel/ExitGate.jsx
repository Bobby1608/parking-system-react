import React, { useState, useRef, useEffect } from 'react';
import { toast } from 'react-toastify';
import { validateVehicle, removeVehicle } from '../../api/parkingApi';
import { Modal } from 'bootstrap';

const ExitGate = () => {
  const [plate, setPlate] = useState('');
  const [loading, setLoading] = useState(false);
  const [exitData, setExitData] = useState(null);
  const modalRef = useRef(null);
  const modalInstanceRef = useRef(null);
  
  // FIX: Relaxed Regex to allow 3-15 alphanumeric characters
  const plateRegex = /^[A-Z0-9]{3,15}$/i;

  useEffect(() => {
    if (modalRef.current) {
      modalInstanceRef.current = new Modal(modalRef.current);
    }
  }, []);

  const handleValidate = async () => {
    if (!plate || !plateRegex.test(plate)) return toast.error('Valid plate required');
    setLoading(true);
    try {
      const data = await validateVehicle(plate);
      toast.success(data.message || 'Validation applied');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExit = async () => {
    if (!plate || !plateRegex.test(plate)) return toast.error('Valid plate required');
    setLoading(true);
    try {
      const data = await removeVehicle(plate);
      if (data) {
        setExitData({ ...data, plate });
        modalInstanceRef.current?.show();
        setPlate('');
      } else {
        toast.error('Exit failed. Please check plate status.');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    modalInstanceRef.current?.hide();
    setExitData(null);
  };

  return (
    <div className="exit-gate-container">
      <input
        type="text"
        className="form-control-custom mb-3"
        placeholder="ENTER PLATE"
        value={plate}
        onChange={(e) => setPlate(e.target.value.toUpperCase())}
      />
      
      <div className="d-flex gap-2">
        <button 
          className="btn-outline-neon flex-grow-1" 
          onClick={handleValidate} 
          disabled={loading}
        >
          {loading ? 'Validating...' : 'Apply Validation'}
        </button>
        <button 
          className="btn-outline-danger flex-grow-1" 
          onClick={handleExit} 
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Process Exit'}
        </button>
      </div>

      <div className="modal fade" ref={modalRef} tabIndex="-1" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content bg-dark text-white border-neon">
            <div className="modal-header border-secondary">
              <h5 className="modal-title">Exit Receipt — {exitData?.plate}</h5>
              <button type="button" className="btn-close btn-close-white" onClick={closeModal}></button>
            </div>
            <div className="modal-body">
              <div className="d-flex justify-content-between mb-2">
                <span>Hours Parked:</span>
                <span>{exitData?.hoursParked?.toFixed(2)} hrs</span>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span>Total Due:</span>
                <strong className="text-success" style={{ fontSize: '1.2rem' }}>
                  ₹{exitData?.fee?.toFixed(2)}
                </strong>
              </div>
              {exitData?.billingId && (
                <p className="small text-muted mb-2">Billing ID: {exitData.billingId}</p>
              )}
              <span className={`badge w-100 p-2 ${exitData?.feeType === 'OVERSTAY' ? 'bg-danger' : 'bg-success'}`}>
                {exitData?.feeType || 'STANDARD'}
              </span>
            </div>
            <div className="modal-footer border-secondary">
              <button className="btn btn-secondary w-100" onClick={closeModal}>
                Close & Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExitGate;