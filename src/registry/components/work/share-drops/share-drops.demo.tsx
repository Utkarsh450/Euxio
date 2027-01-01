import { Link2, Mail, MessageCircle, Printer, Send } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { ShareDrops } from './share-drops.component';
import { shareDropsMeta } from './share-drops.meta';

const options = [
  { id: 'chat', label: 'Send in a chat', icon: <MessageCircle aria-hidden />, done: 'Sent' },
  { id: 'mail', label: 'Send by email', icon: <Mail aria-hidden />, done: 'Email sent' },
  { id: 'post', label: 'Post it', icon: <Send aria-hidden />, done: 'Posted' },
  { id: 'print', label: 'Print it', icon: <Printer aria-hidden />, done: 'Printing' },
  { id: 'link', label: 'Copy the link', icon: <Link2 aria-hidden />, done: 'Link copied' },
];

export function ShareDropsDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={shareDropsMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <ShareDrops
        name="Dunes at noon"
        picture={
          <img loading="lazy" decoding="async" src="/art/dunes.webp" alt="" draggable={false} />
        }
        color="#1c5d86"
        options={options}
        onShare={async (_, { signal }) => {
          await fakeRequest(signal, 800);
          if (fails) throw new Error('Could not share it. Try again.');
        }}
      />
    </DemoStage>
  );
}
