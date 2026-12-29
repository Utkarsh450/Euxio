import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { SalesBars } from './sales-bars.component';
import { salesBarsMeta } from './sales-bars.meta';

const start = [120, 210, 330, 610, 450, 290, 410, 260, 320, 140, 0, 0, 0, 0];
const labels = ['8', '9', '10', '11', '12', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
const now = 9;

export function SalesBarsDemo() {
  const [values, setValues] = useState(start);
  return (
    <WidgetStage
      name={salesBarsMeta.name}
      size="wide"
      every={1800}
      onTick={() => {
        const sale = 9 + Math.round(Math.random() * 60);
        const full = (values[now] ?? 0) > 560;
        setValues(
          values.map((value, index) => (index === now ? (full ? 40 : value + sale) : value)),
        );
      }}
    >
      {(tone) => (
        <SalesBars
          tone={tone}
          label="Store sales today"
          goal={5000}
          nowId={String(now)}
          hours={values.map((value, index) => ({
            id: String(index),
            label: labels[index] ?? '',
            value,
          }))}
        />
      )}
    </WidgetStage>
  );
}
