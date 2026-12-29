import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export interface NavMenuItem {
  label: string;
  description: string;
  to: string;
  badge?: string;
  Icon?: LucideIcon;
  /** Decorative. Shown beside the list while you point at this item. */
  preview?: ReactNode;
}
