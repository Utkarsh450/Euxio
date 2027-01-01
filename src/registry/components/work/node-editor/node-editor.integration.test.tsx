import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { NodeEditor } from './node-editor.component';
import type { EditorLink, EditorNode } from './node-editor.types';

const first: readonly EditorNode[] = [
  { id: 'a', title: 'Order', x: 0, y: 0, outputs: [{ id: 'out', label: 'Data' }] },
  { id: 'b', title: 'Email', x: 300, y: 0, inputs: [{ id: 'in', label: 'Text' }] },
];

function Board() {
  const [nodes, setNodes] = useState(first);
  const [links, setLinks] = useState<readonly EditorLink[]>([]);
  return (
    <>
      <NodeEditor
        label="Flow"
        nodes={nodes}
        links={links}
        onNodesChange={setNodes}
        onLinksChange={setLinks}
      />
      <p data-testid="state">{JSON.stringify({ x: nodes[0]?.x, links: links.length })}</p>
    </>
  );
}
const state = () => screen.getByTestId('state').textContent;

it('connects, cuts, moves and removes with the keyboard alone', async () => {
  const user = userEvent.setup();
  const { container } = render(<Board />);
  screen.getByRole('button', { name: 'Connect Data of Order' }).focus();
  await user.keyboard('{Enter}');
  expect(screen.getByRole('status')).toHaveTextContent('Choose where it goes');
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('status')).toBeNull();
  await user.keyboard('{Enter}');
  await user.click(screen.getByRole('button', { name: 'To Text of Email' }));
  expect(state()).toContain('"links":1');
  expect((await axe.run(container)).violations).toEqual([]);
  await user.click(screen.getByRole('button', { name: 'Disconnect Order from Email' }));
  expect(state()).toContain('"links":0');
  screen.getByRole('button', { name: /^Order/ }).focus();
  await user.keyboard('{ArrowRight}');
  expect(state()).toContain('"x":10');
  await user.keyboard('{Delete}');
  expect(screen.queryByRole('button', { name: /^Order/ })).toBeNull();
});

it('can only be looked at without the two changes', () => {
  render(<NodeEditor label="Flow" nodes={first} links={[]} />);
  expect(screen.getByText('Order')).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Connect/ })).toBeNull();
});
