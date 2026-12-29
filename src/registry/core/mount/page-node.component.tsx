import { useLayoutEffect, useRef } from 'react';

/** Every place that wants a node, in order. A node can only be in one of them. */
const places = new WeakMap<Node, HTMLElement[]>();

/** The first place has the node itself, so it keeps working. The others show a copy. */
function settle(node: Node) {
  for (const [at, place] of (places.get(node) ?? []).entries()) {
    if (at > 0) place.replaceChildren(node.cloneNode(true));
    else if (node.parentNode !== place) place.replaceChildren(node);
  }
}

/** Shows an element that React did not make, and leaves it alone. */
export function PageNode({ node }: { node: Node }) {
  const root = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const place = root.current;
    if (!place) return undefined;
    places.set(node, [...(places.get(node) ?? []), place]);
    settle(node);
    return () => {
      places.set(
        node,
        (places.get(node) ?? []).filter((one) => one !== place),
      );
      settle(node);
    };
  }, [node]);
  return <span ref={root} data-page-node style={{ display: 'contents' }} />;
}
