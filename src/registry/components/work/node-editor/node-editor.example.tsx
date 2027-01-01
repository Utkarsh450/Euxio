import { useState } from 'react';
import { NodeEditor, type EditorLink, type EditorNode } from '.';

export function Example() {
  const [nodes, setNodes] = useState<readonly EditorNode[]>([
    { id: 'a', title: 'New order', x: 0, y: 0, outputs: [{ id: 'out', label: 'Order' }] },
    { id: 'b', title: 'Send email', x: 280, y: 40, inputs: [{ id: 'in', label: 'Text' }] },
  ]);
  const [links, setLinks] = useState<readonly EditorLink[]>([]);
  return (
    <NodeEditor
      label="Order flow"
      nodes={nodes}
      links={links}
      onNodesChange={setNodes}
      onLinksChange={setLinks}
      className="h-96"
    />
  );
}
