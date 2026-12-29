import { motion, useReducedMotion } from 'motion/react';
import { useId, useRef } from 'react';
import { useContentHeight } from '@/registry/core/content-height';
import { instant, spring } from '@/registry/core/motion';
import { PixelMark } from '@/registry/core/pixel-mark';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { useMapLayout } from './agent-map.hook';
import { pathBeside, pathBetween, talksOf, trafficOf } from './agent-map.lines';
import { agentMapStyles as styles } from './agent-map.styles';
import type { AgentMapProps } from './agent-map.types';

/** A team of agents and their tools. Choose one to see whom it talks to, and how often. */
export function AgentMap({
  title,
  columns,
  links,
  selected,
  onSelectedChange,
  className,
  ...props
}: AgentMapProps) {
  const id = useId();
  const board = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const { ref, height } = useContentHeight();
  const nodes = columns.flatMap((column) => column.nodes);
  const layout = useMapLayout(board, nodes.map((node) => node.id).join());
  const chosen = nodes.find((node) => node.id === selected);
  const talks = chosen ? talksOf(chosen.id, links) : [];
  const near = new Set([selected, ...talks.map(({ other }) => other)]);
  const total = links.reduce((sum, { rate }) => sum + rate, 0);
  const nameOf = (node: string) => nodes.find((one) => one.id === node)?.label ?? node;

  return (
    <section {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      {/* The way of a call. Here, so the component needs no stylesheet of its own. */}
      <style href="agent-map" precedence="component">
        {'@keyframes agent-map-call{from{offset-distance:0%}to{offset-distance:100%}}'}
      </style>
      <div className={styles.head}>
        <p id={id} className={styles.title}>
          {title}
        </p>
        <p className={styles.rate}>{total} calls a minute</p>
      </div>
      <div ref={board} className={styles.board}>
        {layout && (
          <svg aria-hidden width={layout.width} height={layout.height} className={styles.lines}>
            {links.map(({ from, to, rate }, index) => {
              const [start, end] = [layout.boxes.get(from), layout.boxes.get(to)];
              if (!start || !end) return null;
              const path = layout.down
                ? pathBeside(start, end, 7 + (index % 4) * 5)
                : pathBetween(start, end, ((index % 3) - 1) * 6);
              const isLit = selected !== null && (from === selected || to === selected);
              const { pixels, seconds } = trafficOf(rate);
              const look = {
                'data-lit': isLit ? '' : undefined,
                'data-dim': selected !== null && !isLit ? '' : undefined,
              };
              return (
                <g key={`${from} ${to}`}>
                  <path d={path} {...look} className={styles.line} />
                  {Array.from({ length: pixels }, (_, pixel) => (
                    <rect
                      // oxlint-disable-next-line react/no-array-index-key -- they are all alike
                      key={pixel}
                      x="-2.5"
                      y="-2.5"
                      width="5"
                      height="5"
                      {...look}
                      style={{
                        offsetPath: `path("${path}")`,
                        animationDuration: `${seconds}s`,
                        animationDelay: `${-(seconds * pixel) / pixels - index * 0.37}s`,
                      }}
                      className={styles.pixel}
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        )}
        {columns.map((column) => (
          <div key={column.title} className={styles.column}>
            <p className={styles.columnTitle}>{column.title}</p>
            <ul aria-label={column.title} className={styles.nodes}>
              {column.nodes.map((node) => (
                <li key={node.id} className="min-w-0">
                  <button
                    type="button"
                    data-node={node.id}
                    data-near={node.id !== selected && near.has(node.id) ? '' : undefined}
                    aria-pressed={node.id === selected}
                    onClick={() => {
                      playSound('tick');
                      onSelectedChange(node.id === selected ? null : node.id);
                    }}
                    className={cn(styles.node, 'w-full')}
                  >
                    <span aria-hidden className={styles.icon}>
                      {node.icon}
                    </span>
                    <span className="min-w-0">
                      <span className={styles.label}>{node.label}</span>{' '}
                      <span className={styles.role}>{node.role}</span>
                    </span>
                    {node.activity && (
                      <PixelMark activity={node.activity} className={styles.mark} />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <motion.div
        initial={false}
        animate={{ height: height ?? 'auto' }}
        transition={still ? instant : spring}
        className={styles.detail}
      >
        <div ref={ref} aria-live="polite">
          {chosen ? (
            <div className={styles.about}>
              <div>
                <p className="font-medium">
                  {chosen.label} <span className={styles.verb}>{chosen.role}</span>
                </p>
                {chosen.doing && <p className={styles.doing}>{chosen.doing}</p>}
              </div>
              <ul aria-label={`Calls of ${chosen.label}`} className={styles.talks}>
                {talks.map(({ from, to, other, calls, rate }) => (
                  <li key={`${from} ${to}`} className={styles.talk}>
                    <span className={styles.verb}>{calls ? 'Calls' : 'Called by'}</span>{' '}
                    {nameOf(other)} <span className={styles.count}>{rate} / min</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className={styles.hint}>Choose an agent or a tool to see whom it talks to.</p>
          )}
        </div>
      </motion.div>
    </section>
  );
}
