import React, { useState, useEffect } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';

// --- ВСПОМОГАТЕЛЬНЫЕ КОМПОНЕНТЫ ---

// Карточка занятия (используется и в списке, и в сетке)
function DraggableCard({ item, isTemplate, onDelete, onEdit }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: isTemplate ? `temp-${item.id}` : `active-${item.id}`,
    data: { ...item, isTemplate }
  });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    padding: '10px',
    marginBottom: '10px',
    backgroundColor: isTemplate ? '#fff' : '#e3f2fd',
    border: '1px solid #90caf9',
    borderRadius: '6px',
    cursor: 'grab',
    zIndex: transform ? 1000 : 1,
    position: 'relative'
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{item.name}</div>
      <div style={{ fontSize: '12px', color: '#666' }}>
        {isTemplate ? `${item.duration} мин` : `Начало: ${item.startTime}`}
      </div>

      {!isTemplate && (
        <div style={{ marginTop: '8px', display: 'flex', gap: '5px' }}>
          <button 
            onPointerDown={(e) => e.stopPropagation()} 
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

// Колонка дня недели
function DayColumn({ day, children }) {
  const { setNodeRef, isOver } = useDroppable({ id: day });
  return (
    <div ref={setNodeRef} style={{
      background: isOver ? '#e1f5fe' : '#f5f5f5',
      padding: '10px',
      borderRadius: '8px',
      minHeight: '500px',
      border: '1px solid #ddd'
    }}>
      <h4 style={{ textAlign: 'center', marginTop: 0 }}>{day}</h4>
      {children}
    </div>
  );
}

// --- ОСНОВНОЙ КОМПОНЕНТ ---

const INITIAL_CLASSES = [
  { id: 1, name: 'Математика', category: 'Учеба', duration: 90 },
  { id: 2, name: 'Тренировка', category: 'Спорт', duration: 60 },
  { id: 3, name: 'Английский', category: 'Языки', duration: 45 },
  { id: 4, name: 'Программирование', category: 'Учеба', duration: 120 },
];

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export default function App() {
  // Состояние расписания (загрузка из LocalStorage)
  const [schedule, setSchedule] = useState(() => {
    const saved = localStorage.getItem('my_schedule_v1');
    return saved ? JSON.parse(saved) : [];
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Все');

  // Сохранение при изменениях
  useEffect(() => {
    localStorage.setItem('my_schedule_v1', JSON.stringify(schedule));
  }, [schedule]);

  // Функция проверки пересечений
  const hasTimeConflict = (newEntry, currentSchedule = schedule) => {
    const toMin = (t) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    const startNew = toMin(newEntry.startTime);
    const endNew = startNew + newEntry.duration;

    return currentSchedule.some(item => {
      if (item.day !== newEntry.day || item.id === newEntry.id) return false;
      const startExist = toMin(item.startTime);
      const endExist = startExist + item.duration;
      return startNew < endExist && endNew > startExist;
    });
  };

  // Обработка Drag-and-Drop
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const draggedData = active.data.current;
    const day = over.id;

    // Если перетащили из списка в сетку
    if (draggedData.isTemplate) {
      const newEntry = {
        ...draggedData,
        id: Date.now(),
        day: day,
        startTime: "09:00",
        isTemplate: false
      };

      if (hasTimeConflict(newEntry)) {
        alert("Конфликт времени в этот день!");
      } else {
        setSchedule([...schedule, newEntry]);
      }
    } else {
      // Если переместили уже существующее между днями
      const updated = schedule.map(item => 
        item.id === draggedData.id ? { ...item, day: day } : item
      );
      setSchedule(updated);
    }
  };

  const deleteClass = (id) => setSchedule(schedule.filter(i => i.id !== id));

  const editTime = (id) => {
    const newTime = prompt("Введите время начала (ЧЧ:ММ):", "10:00");
    if (!newTime || !/^\d{2}:\d{2}$/.test(newTime)) return;

    const item = schedule.find(i => i.id === id);
    const updatedItem = { ...item, startTime: newTime };

    if (hasTimeConflict(updatedItem)) {
      alert("Это время уже занято!");
    } else {
      setSchedule(schedule.map(i => i.id === id ? updatedItem : i));
    }
  };

  const filteredTemplates = INITIAL_CLASSES.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) && 
    (category === 'Все' || c.category === category)
  );

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div style={{ display: 'flex', padding: '20px', fontFamily: 'sans-serif', gap: '20px' }}>
        
        {/* Боковая панель */}
        <aside style={{ width: '280px', background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
          <h3>Конструктор</h3>
          <input 
            type="text" 
            placeholder="Поиск..." 
            style={{ width: '100%', marginBottom: '10px', padding: '5px' }}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select 
            style={{ width: '100%', marginBottom: '20px', padding: '5px' }}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Все">Все категории</option>
            <option value="Учеба">Учеба</option>
            <option value="Спорт">Спорт</option>
            <option value="Языки">Языки</option>
          </select>

          <div>
            {filteredTemplates.map(cls => (
              <DraggableCard key={cls.id} item={cls} isTemplate={true} />
            ))}
          </div>

          <div style={{ marginTop: '30px', borderTop: '1px solid #ccc', paddingTop: '10px' }}>
            <h4>Статистика</h4>
            <p>Всего: {schedule.length}</p>
            {DAYS.map(d => (
              <div key={d} style={{ fontSize: '12px' }}>
                {d}: {schedule.filter(i => i.day === d).length} зан.
              </div>
            ))}
          </div>
        </aside>

        {/* Сетка */}
        <main style={{ flexGrow: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {DAYS.map(day => (
              <DayColumn key={day} day={day}>
                {schedule
                  .filter(item => item.day === day)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))
                  .map(item => (
                    <DraggableCard 
                      key={item.id} 
                      item={item} 
                      isTemplate={false} 
                      onDelete={deleteClass}
                      onEdit={editTime}
                    />
                  ))
                }
              </DayColumn>
            ))}
          </div>
        </main>
      </div>
    </DndContext>
  );
}
