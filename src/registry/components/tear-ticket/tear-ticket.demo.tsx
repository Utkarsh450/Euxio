import { useState } from 'react';
import { ChoiceSetting, DemoStage } from '@/registry/demo-kit';
import { TearTicket } from './tear-ticket.component';
import { tickets } from './tear-ticket.demo.data';
import { tearTicketMeta } from './tear-ticket.meta';

const looks = [
  { value: 'flight', label: 'Flight' },
  { value: 'train', label: 'Train' },
  { value: 'concert', label: 'Concert' },
  { value: 'cinema', label: 'Cinema' },
] as const;
type Look = (typeof looks)[number]['value'];

export function TearTicketDemo() {
  const [look, setLook] = useState<Look>('flight');
  return (
    <DemoStage
      name={tearTicketMeta.name}
      settings={<ChoiceSetting label="Ticket" options={looks} value={look} onChange={setLook} />}
    >
      <TearTicket key={look} ticket={tickets[look]} />
    </DemoStage>
  );
}
