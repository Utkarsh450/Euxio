import { CatchChart } from '.';

const points = Array.from({ length: 40 }, (_, i) => ({
  id: String(i),
  x: i,
  y: (i * 7) % 23,
  groups: { team: i % 3 === 0 ? 'Red' : 'Blue' },
}));

export function Example() {
  return (
    <CatchChart
      title="Scores"
      points={points}
      views={[{ key: 'team', name: 'Team' }]}
      xLabel="round"
      yLabel="score"
    />
  );
}
