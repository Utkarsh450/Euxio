import type { ComponentPropsWithoutRef } from 'react';

export interface TicketFact {
  label: string;
  value: string;
}

export interface TicketStop {
  /** Large: an airport code, or the name of a station. */
  name: string;
  /** Small, for example the city or the platform. */
  detail: string;
  time: string;
}

interface TicketBase {
  /** A short row in the upper part. Up to four fit. */
  facts: readonly TicketFact[];
  /** On the part that comes off. One or two fit. */
  stub: readonly TicketFact[];
  /** Decides the pattern of the bars. Decoration, not a real barcode. */
  code: string;
  /** Stamped on the ticket once it is torn. */
  stamp?: string;
}

/** From one place to another. */
export interface JourneyTicket extends TicketBase {
  look: 'flight' | 'train';
  company: string;
  number: string;
  from: TicketStop;
  to: TicketStop;
  duration: string;
}

/** One evening at one place. */
export interface ShowTicket extends TicketBase {
  look: 'concert' | 'cinema';
  title: string;
  /** Who plays, or what kind of film it is. */
  by: string;
  /** Shown at the top of a concert ticket. Decoration, so say what matters in words. */
  picture?: string;
}

export type Ticket = JourneyTicket | ShowTicket;

export interface TearTicketProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  ticket: Ticket;
  /** Whether the stub is off. Leave out to let the ticket keep track of it. */
  torn?: boolean;
  defaultTorn?: boolean;
  onTornChange?: (torn: boolean) => void;
  /** The buttons below, for people who do not drag. */
  words?: { tear: string; renew: string };
}
