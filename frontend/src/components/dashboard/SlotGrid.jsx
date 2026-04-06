import React from 'react';
import ParkingSlotCard from './ParkingSlotCard';

const SlotGrid = ({ slots, highlightSlotId, onSlotClick }) => {
  return (
    <div className="slot-grid">
      {slots.map(slot => (
        <ParkingSlotCard
          key={slot.slotId}
          slot={slot}
          isHighlighted={slot.slotId === highlightSlotId}
          onClick={() => onSlotClick && onSlotClick(slot.slotId)}
        />
      ))}
    </div>
  );
};

export default SlotGrid;