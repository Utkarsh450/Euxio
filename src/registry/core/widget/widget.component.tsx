import { MotionConfig } from 'motion/react';
import type { ComponentPropsWithRef } from 'react';
import { spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { shapeClass, toneClass, widgetClass } from './widget.styles';
import type { WidgetTone } from './widget.types';

interface WidgetProps extends ComponentPropsWithRef<'article'> {
  tone: WidgetTone;
  shape?: keyof typeof shapeClass;
}

/** The surface of every widget. Everything on it moves alike, and stands still when people ask for that. */
export function Widget({ tone, shape = 'card', className, ...props }: WidgetProps) {
  return (
    <MotionConfig reducedMotion="user" transition={spring}>
      <article
        {...props}
        className={cn(widgetClass, toneClass[tone], shapeClass[shape], className)}
      />
    </MotionConfig>
  );
}
