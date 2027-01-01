import { memo } from 'react';
import { SafeLoad } from '@/modules/site/error-reports';
import { useLazyNear } from '@/shared/lib/use-lazy-near';
import { installStyles as styles } from './install.styles';

const loadSlider = async () => ({
  default: (await import('@/registry/components/buttons/slide-to-confirm')).SlideToConfirm,
});

const pretendToPay = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

/**
 * The real component. It brings the animation library along, so it is downloaded when people come
 * near. Kept with `memo`: drawing it again before that would remove what the page already shows.
 */
export const InstallSlider = memo(function InstallSlider() {
  const { ref, Part: SlideToConfirm } = useLazyNear(loadSlider);
  return (
    <div ref={ref} className={styles.slider}>
      <SafeLoad>
        <SlideToConfirm
          label="Slide to pay $80"
          pendingLabel="Paying"
          successLabel="Paid"
          resetAfter={2200}
          onConfirm={pretendToPay}
        />
      </SafeLoad>
    </div>
  );
});
