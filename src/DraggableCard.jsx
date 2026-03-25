import React from 'react';
import { useDraggable } from '@dnd-kit/core';

export function DraggableCard({ item, isTemplate, onDelete, onEdit }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: isTemplate ? `template-${item.id}` : `active-${item.id}`,
    data: { ...item, isTemplate }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 1000,
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={{
        ...style,
        padding: '10px',
        marginBottom: '10px',
        backgroundColor: isTemplate ? '#fff' : '#e3f2fd',
        border: '1px solid #90caf9',
        borderRadius: '6px',
        position: 'relative'
      }} 
      {...listeners} 
      {...attributes}
    >
      <div style={{ fontWeight: 'bold' }}>{item.name}</div>
      <div style={{ fontSize: '0.8em', color: '#666' }}>
        {isTemplate ? `Длительность: ${item.duration} мин` : `Время: ${item.startTime}`}
      </div>

      {/* Кнопки управления (только для тех, что уже в сетке) */}
      {!isTemplate && (
        <div style={{ marginTop: '8px', display: 'flex', gap: '5px' }}>
          <button 
            onPointerDown={(e) => e.stopPropagation()} // Чтобы не сработал Drag
            onClick={() => onEdit(item.id)}
            style={{ fontSize: '10px', cursor: 'pointer' }}
          >
            Время
          </button>
          <button 
            onPointerDown={(e) => e.stopPropagation()} 
            onClick={() => onDelete(item.id)}
            style={{ fontSize: '10px', color: 'red', cursor: 'pointer' }}
          >
            Удалить
          </button>
        </div>
      )}
    </div>
  );
}
