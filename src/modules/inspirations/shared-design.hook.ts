import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { apiUrl, ResponseError } from '@/modules/account';
import { fetchDesign } from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';
import type { CommunityDesign } from './inspirations.types';

type Shared = CommunityDesign | 'gone' | null;

/** The design in the address, when someone followed a link to it. */
export function useSharedDesign(): Shared {
  const [params] = useSearchParams();
  const slug = params.get('design');
  const [found, setFound] = useState<{ slug: string; design: Shared }>();

  useEffect(() => {
    if (!apiUrl || !slug) return undefined;
    let left = false;
    fetchDesign(slug).then(
      (design) => {
        if (left) return;
        useInspirationsStore.getState().setCounts([design]);
        setFound({ slug, design });
      },
      (error: unknown) => {
        // Without an answer, the list below says what is wrong and how to try again.
        const isGone = error instanceof ResponseError && [400, 404].includes(error.status);
        if (!left) setFound({ slug, design: isGone ? 'gone' : null });
      },
    );
    return () => {
      left = true;
    };
  }, [slug]);

  const change = useInspirationsStore((state) => (slug ? state.changed[slug] : undefined));
  if (!found || found.slug !== slug) return null;
  if (change !== undefined) return change ?? 'gone';
  return found.design;
}
