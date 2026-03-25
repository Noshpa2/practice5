import React from 'react';
import { useDroppable } from '@dnd-kit/core';

export function DayColumn({ day, children }) {
  const { setNodeRef, isOver } = useDroppable({
    id: day,
  });

  const style = {
    backgroundColor: isOver ? '#e3f2fd' : '#f5f5f5',
    minHeight: '400px',
    padding: '10px',
    borderRadius: '8px',
    border: '1px dashed #ccc'
  };

  return (
    <div ref={setNodeRef} style={style}>
      <h4 style={{ textAlign: 'center' }}>{day}</h4>
      {children}
    </div>
  );
}
