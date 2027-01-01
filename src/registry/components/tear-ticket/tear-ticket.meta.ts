import type { ComponentMeta } from '@/registry/demo-kit';

export const tearTicketMeta: ComponentMeta = {
  slug: 'tear-ticket',
  name: 'Tear ticket',
  description:
    'Pull the stub and it rips off from the side you hold. For flights, trains, concerts and films',
  version: '0.1.0',
  topic: 'effects',
  group: 'components',
  height: 520,
  keywords: 'boarding pass flight train concert cinema event stub rip paper stamp',
  hint: 'Pull the lower part of the ticket down until it comes off.',
  round: 26,
  preview: { at: [0.05, 0.05] },
};
