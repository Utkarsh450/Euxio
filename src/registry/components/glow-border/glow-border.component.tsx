import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { useGlow } from './glow-border.hook';
import { glowBorderStyles as styles } from './glow-border.styles';
import type { GlowBorderProps } from './glow-border.types';

/** A card whose edge lights up toward the pointer. Several side by side light up together. */
export function GlowBorder({
  reach = 80,
  spread = 50,
  color = 'var(--primary)',
  className,
  children,
  ...props
}: GlowBorderProps) {
  const { root, background, strength } = useGlow(reach, spread, color);
  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      {children}
      <motion.div aria-hidden style={{ background, opacity: strength }} className={styles.light} />
    </div>
  );
}
