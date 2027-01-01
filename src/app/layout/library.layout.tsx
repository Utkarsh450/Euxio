import { Outlet, useLocation } from 'react-router';
import { LibraryShell } from '@/modules/library/library-nav';
import { slugAt } from '@/modules/library/showcase';
import { SeasonFall } from '@/modules/marketing/seasons';

/** The side navigation stays in place while you move between these pages. In winter it snows on the components. */
export default function LibraryLayout() {
  const { pathname } = useLocation();
  return (
    <SeasonFall place="library" on={slugAt(pathname) !== null}>
      <LibraryShell>
        <Outlet />
      </LibraryShell>
    </SeasonFall>
  );
}
