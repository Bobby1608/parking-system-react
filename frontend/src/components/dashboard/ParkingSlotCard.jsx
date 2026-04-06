import React, { useEffect, useRef } from 'react';

const ParkingSlotCard = ({ slot, isHighlighted, onClick }) => {
  const { slotId, slotType, isOccupied, isReserved, isOverstay, plate, entryTime, vehicleType } = slot;
  const cardRef = useRef(null);
  const prevOccupied = useRef(isOccupied);

  useEffect(() => {
    if (prevOccupied.current === false && isOccupied === true && cardRef.current) {
      cardRef.current.classList.add('just-occupied');
      setTimeout(() => cardRef.current?.classList.remove('just-occupied'), 600);
    }
    prevOccupied.current = isOccupied;
  }, [isOccupied]);

  let statusClass = '';
  if (isOverstay) statusClass = 'overstay';
  else if (isOccupied) statusClass = 'occupied';
  else if (isReserved) statusClass = 'reserved';
  else statusClass = 'available';

  const getVehicleImage = () => {
    const type = (vehicleType || slotType).toLowerCase();
    if (type.includes('bike')) return `${process.env.PUBLIC_URL}/assets/vehicle-bike.png`;
    if (type.includes('truck')) return `${process.env.PUBLIC_URL}/assets/vehicle-truck.png`;
    return `${process.env.PUBLIC_URL}/assets/vehicle-car.png`;
  };

  const formatTime = (ts) => ts ? new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

  return (
    <div ref={cardRef} className={`slot-card ${statusClass} ${isHighlighted ? 'slot-highlight' : ''}`} onClick={onClick}>
      <div className="slot-number" style={{ position: 'absolute', top: 8, left: 10, fontSize: 11, color: 'var(--text-secondary)' }}>#{slotId}</div>
      
      {isOccupied ? (
        <>
          <img src={getVehicleImage()} alt="vehicle" className="vehicle-img" />
          <div className="plate">{plate || '??'}</div>
          <div style={{ fontSize: 9, color: 'var(--text-secondary)' }}>{formatTime(entryTime)}</div>
        </>
      ) : !isReserved && statusClass === 'available' ? (
        /* FIXED: Replaced white square image with Sleek Neon Text Label */
        <div style={{ 
          height: '100%', 
          width: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          paddingTop: '15px' 
        }}>
          <span style={{ 
            fontSize: '9px', 
            letterSpacing: '2px', 
            color: 'rgba(0, 245, 255, 0.4)', 
            fontWeight: '700',
            textShadow: '0 0 8px rgba(0, 245, 255, 0.2)'
          }}>
            AVAILABLE
          </span>
        </div>
      ) : null}
      
      {isOverstay && <div className="badge-status" style={{ color: 'var(--neon-red)' }}>OVERSTAY</div>}
      {isReserved && !isOccupied && <div className="badge-status" style={{ color: 'var(--neon-amber)' }}>RESERVED</div>}
    </div>
  );
};

export default ParkingSlotCard;