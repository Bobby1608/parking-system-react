import React, { useState, useEffect } from 'react';
import { fetchSlotDetails, removeVehicle } from '../../api/parkingApi';
import { toast } from 'react-toastify';

const SlotDetails = ({ slotId, onSelectPlate }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!slotId) {
      setDetails(null);
      return;
    }
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchSlotDetails(slotId);
        setDetails(data);
        if (data.plate) onSelectPlate(data.plate);
      } catch (err) {
        setDetails(null);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slotId, onSelectPlate]);

  const handleQuickExit = async () => {
    if (!details?.plate) return;
    setExiting(true);
    try {
      const result = await removeVehicle(details.plate);
      if (result.success) {
        toast.success(`Vehicle ${details.plate} exited. Fee: ₹${result.fee}`);
        window.dispatchEvent(new Event('refreshStatus'));
        setDetails(null);
      } else {
        toast.error(result.message || 'Exit failed');
      }
    } catch (err) {
      toast.error('Error processing exit');
    } finally {
      setExiting(false);
    }
  };

  if (!slotId) return <div className="text-secondary" style={{ fontSize: '0.8rem' }}>Click on a slot to see details</div>;
  if (loading) return <div className="spinner-border spinner-border-sm text-primary"></div>;
  if (!details) return <div className="text-danger">Slot is empty</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div><span className="text-secondary">Slot:</span> <strong>#{slotId}</strong></div>
        <div><span className="text-secondary">Floor:</span> {details.floor || '?'}</div>
      </div>
      <div style={{ marginBottom: '8px' }}><span className="text-secondary">Plate:</span> <span className="font-monospace">{details.plate}</span></div>
      <div style={{ marginBottom: '8px' }}><span className="text-secondary">Driver:</span> {details.driverName}</div>
      <div style={{ marginBottom: '8px' }}><span className="text-secondary">Entry:</span> {new Date(details.entryTime).toLocaleString()}</div>
      <div style={{ marginBottom: '8px' }}><span className="text-secondary">Valet:</span> {details.isValet ? 'Yes' : 'No'}</div>
      <button 
        onClick={handleQuickExit} 
        disabled={exiting}
        className="btn-outline-danger"
        style={{ width: '100%', marginTop: '8px', height: '36px' }}
      >
        {exiting ? 'Processing...' : 'Quick Process Exit'}
      </button>
    </div>
  );
};

export default SlotDetails;