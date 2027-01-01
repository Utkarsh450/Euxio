/** A notch at both ends of the line, and small holes between them. Half of each lies on either part. */
const edge = (at: '0%' | '100%') => ({
  maskImage: [
    `radial-gradient(circle 1.75px at 50% ${at}, transparent 96%, black)`,
    `radial-gradient(circle 9px at 0% ${at}, transparent 97%, black)`,
    `radial-gradient(circle 9px at 100% ${at}, transparent 97%, black)`,
  ].join(),
  maskSize: '8px 100%, 51% 100%, 51% 100%',
  maskPosition: 'center top, left top, right top',
  maskRepeat: 'repeat-x, no-repeat, no-repeat',
  maskComposite: 'intersect, add, add',
});

export const lowerEdge = edge('100%');
export const upperEdge = edge('0%');
