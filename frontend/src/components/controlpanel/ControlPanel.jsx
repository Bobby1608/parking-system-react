import React, { useState, useEffect } from 'react';
import SlotDetails from './SlotDetails';
import EntryGate from './EntryGate';
import ExitGate from './ExitGate';
import FindCar from './FindCar';
import WaitingQueuePanel from './WaitingQueuePanel';

// MOVED OUTSIDE: This prevents the "flash" and state loss when toggling sections
const Section = ({ id, title, isOpen, onToggle, children }) => (
  <div className="section-collapsible">
    <div className="section-header" onClick={() => onToggle(id)}>
      <span>{title}</span>
      <span style={{ 
        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', 
        transition: '0.3s ease' 
      }}>▼</span>
    </div>
    <div className={`section-content ${isOpen ? 'open' : ''}`}>
      {children}
    </div>
  </div>
);

const ControlPanel = ({ slots, queues, onHighlightSlot }) => {
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [openSections, setOpenSections] = useState({
    slotDetails: true,
    entryGate: true,
    exitGate: true,
    findCar: true,
    queue: true,
  });

  useEffect(() => {
    const handler = (e) => setSelectedSlotId(e.detail.slotId);
    window.addEventListener('slotSelected', handler);
    return () => window.removeEventListener('slotSelected', handler);
  }, []);

  const toggleSection = (section) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="control-panel">
      <Section id="slotDetails" title="SLOT DETAILS" isOpen={openSections.slotDetails} onToggle={toggleSection}>
        <SlotDetails slotId={selectedSlotId} onSelectPlate={(plate) => console.log(plate)} />
      </Section>
      
      <Section id="entryGate" title="ENTRY GATE" isOpen={openSections.entryGate} onToggle={toggleSection}>
        <EntryGate />
      </Section>
      
      <Section id="exitGate" title="EXIT GATE" isOpen={openSections.exitGate} onToggle={toggleSection}>
        <ExitGate />
      </Section>
      
      <Section id="findCar" title="FIND MY CAR" isOpen={openSections.findCar} onToggle={toggleSection}>
        <FindCar onFound={onHighlightSlot} />
      </Section>
      
      <Section id="queue" title="WAITING QUEUE" isOpen={openSections.queue} onToggle={toggleSection}>
        <WaitingQueuePanel />
      </Section>
    </div>
  );
};

export default ControlPanel;