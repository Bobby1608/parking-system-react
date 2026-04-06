import React, { useEffect } from 'react';
import SlotGrid from './SlotGrid';

const floorImages = {
  1: 'floor-bike.jpg',
  2: 'floor-car-guest.jpg',
  3: 'floor-car-hotel.jpg',
  4: 'floor-resident.jpg',
  5: 'floor-truck.jpg',
  6: 'floor-staff.jpg',
};

const FloorTabView = ({ slots, activeFloor, setActiveFloor, highlightSlotId, highlightFloor, onSlotClick }) => {
  const floors = [1,2,3,4,5,6];
  const floorSlots = floors.map(f => slots.filter(s => s.floor === f));
  const currentSlots = floorSlots[activeFloor-1] || [];

  useEffect(() => {
    if (highlightFloor && highlightFloor !== activeFloor) setActiveFloor(highlightFloor);
  }, [highlightFloor, activeFloor, setActiveFloor]);

  return (
    <div className="floor-panel">
      <div className="floor-tabs">
        {floors.map(floor => {
          const occ = slots.filter(s => s.floor === floor && s.isOccupied).length;
          const total = slots.filter(s => s.floor === floor).length;
          return (
            <button key={floor} className={`floor-tab ${activeFloor === floor ? 'active' : ''}`} onClick={() => setActiveFloor(floor)}>
              Floor {floor} · {floorImages[floor]?.split('-')[1]?.replace('.jpg', '')?.toUpperCase() || 'SLOT'}
              <span style={{ marginLeft: 8, background: 'rgba(255,182,39,0.2)', padding: '2px 6px', borderRadius: 20, fontSize: 11 }}>{occ}/{total}</span>
            </button>
          );
        })}
      </div>
      <div className="floor-header" style={{ backgroundImage: `linear-gradient(rgba(5,8,15,0.7), rgba(5,8,15,0.7)), url(${process.env.PUBLIC_URL}/assets/${floorImages[activeFloor]})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div><strong>Floor {activeFloor}</strong> — {currentSlots.length} slots</div>
        <div className="slot-legend">
          <span className="legend-item"><span className="legend-color available"></span> Available</span>
          <span className="legend-item"><span className="legend-color occupied"></span> Occupied</span>
          <span className="legend-item"><span className="legend-color overstay"></span> Overstay</span>
          <span className="legend-item"><span className="legend-color reserved"></span> Reserved</span>
        </div>
      </div>
      <SlotGrid slots={currentSlots} highlightSlotId={highlightSlotId} onSlotClick={onSlotClick} />
    </div>
  );
};

export default FloorTabView;