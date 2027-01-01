import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { LikeButton } from './like-button.component';
import { likeButtonMeta } from './like-button.meta';

function Heart({ start, fails }: { start: number; fails: boolean }) {
  const [state, setState] = useState({ liked: false, count: start });
  return (
    <LikeButton
      {...state}
      onLikedChange={async (liked, { signal }) => {
        await fakeRequest(signal, 700);
        if (fails) throw new Error('Could not save your like.');
        setState({ liked, count: start + Number(liked) });
      }}
    />
  );
}

export function LikeButtonDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={likeButtonMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="flex items-center gap-5">
        <Heart start={0} fails={fails} />
        <Heart start={99} fails={fails} />
      </div>
    </DemoStage>
  );
}
