import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { TodoWidget } from './todo-widget.component';
import { todoWidgetMeta } from './todo-widget.meta';

export function TodoWidgetDemo() {
  const [items, setItems] = useState([
    { id: 'gym', label: 'Gym at 7', done: true },
    { id: 'bills', label: 'Pay the bills', done: true },
    { id: 'dentist', label: 'Call the dentist', done: false },
  ]);
  return (
    <WidgetStage name={todoWidgetMeta.name} size="small">
      {(tone) => (
        <TodoWidget
          tone={tone}
          title="Tomorrow"
          items={items}
          onItemChange={(id, done) =>
            setItems(items.map((item) => (item.id === id ? { ...item, done } : item)))
          }
        />
      )}
    </WidgetStage>
  );
}
