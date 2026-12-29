import { useState } from 'react';
import { DemoStage, demoSettingStyles as setting } from '@/registry/demo-kit';
import { DataTable } from './data-table.component';
import { dataTableMeta } from './data-table.meta';
import type { DataTableColumn } from './data-table.types';

const colors = { Paid: '#22c55e', Pending: '#f59e0b', Refunded: '#8b5cf6', Failed: '#ef4444' };

interface Payment {
  id: string;
  name: string;
  photo: number;
  status: keyof typeof colors;
  amount: number;
}

const payments: readonly Payment[] = [
  { id: 'a', name: 'Mina Okafor', photo: 1, status: 'Paid', amount: 316 },
  { id: 'b', name: 'Theo Lind', photo: 2, status: 'Pending', amount: 242 },
  { id: 'c', name: 'Ravi Sen', photo: 3, status: 'Paid', amount: 837 },
  { id: 'd', name: 'Aiko Mori', photo: 4, status: 'Refunded', amount: 74 },
  { id: 'e', name: 'Lena Fuchs', photo: 5, status: 'Failed', amount: 721 },
  { id: 'f', name: 'Omar Haddad', photo: 6, status: 'Paid', amount: 1450 },
];

const columns: readonly DataTableColumn<Payment>[] = [
  {
    id: 'name',
    label: 'Customer',
    sortBy: ({ name }) => name,
    cell: ({ name, photo }) => (
      <span className="flex items-center gap-3 font-medium">
        <img
          loading="lazy"
          decoding="async"
          src={`/people/${photo}.webp`}
          alt=""
          className="size-8 rounded-full object-cover"
        />
        {name}
      </span>
    ),
  },
  {
    id: 'status',
    label: 'Status',
    sortBy: ({ status }) => status,
    cell: ({ status }) => (
      <span
        style={{
          backgroundColor: `color-mix(in oklab, ${colors[status]} 18%, var(--card))`,
          color: `color-mix(in oklab, ${colors[status]} 45%, var(--card-foreground))`,
        }}
        className="inline-flex h-7 items-center rounded-full px-3 text-xs font-medium"
      >
        {status}
      </span>
    ),
  },
  {
    id: 'amount',
    label: 'Amount',
    align: 'end',
    sortBy: ({ amount }) => amount,
    cell: ({ amount }) => (
      <span className="font-medium tabular-nums">${amount.toLocaleString('en-US')}</span>
    ),
  },
];

export function DataTableDemo() {
  const [rows, setRows] = useState(payments);
  const [selected, setSelected] = useState<readonly string[]>([]);
  return (
    <DemoStage
      name={dataTableMeta.name}
      settings={
        <div className={setting.row}>
          {rows.length} of {payments.length} rows
          <button
            type="button"
            onClick={() => setRows(payments)}
            className="min-h-9 cursor-pointer rounded-full bg-secondary px-4 font-medium text-secondary-foreground"
          >
            Bring all back
          </button>
        </div>
      }
    >
      <DataTable
        label="Payments"
        searchLabel="Search customers"
        columns={columns}
        rows={rows}
        nameOf={({ name }) => name}
        selected={selected}
        onSelectedChange={setSelected}
        actions={
          <button
            type="button"
            onClick={() => {
              setRows(rows.filter(({ id }) => !selected.includes(id)));
              setSelected([]);
            }}
            className="h-9 cursor-pointer rounded-full bg-background px-4 font-medium text-foreground transition-transform active:scale-95"
          >
            Archive
          </button>
        }
        className="max-h-88 max-w-2xl @2xl:max-h-108"
      />
    </DemoStage>
  );
}
