import type { ReactNode } from 'react';
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router';
import { AccountMessage, LoginDialog } from '@/modules/user/account';
import { CookieNotice } from '@/modules/site/cookie-notice';
import { ErrorReports, useErrorReport } from '@/modules/site/error-reports';
import { closedSaleScript } from '@/modules/marketing/sale';
import { SoundSync } from '@/modules/site/sounds';
import { DEFAULT_THEME_MODE, THEME_COLORS, themeScript } from '@/modules/site/theme-picker';
import { AppFooter } from './layout/app-footer.component';
import { AppHeader } from './layout/app-header.component';
import { AppSale } from './layout/app-sale.component';
import { seasonScript } from '@/shared/lib/season.script';
import inter from '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2?url';
import '@/shared/styles/app.css';

export function links() {
  return [
    // No icon yet. Without this line browsers ask for one that isn't there.
    { rel: 'icon', href: 'data:,' },
    {
      rel: 'preload',
      href: inter,
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous' as const,
    },
  ];
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    // The head script may change data-theme and set data-season before React starts, which is expected.
    <html lang="en" data-theme={DEFAULT_THEME_MODE} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content={THEME_COLORS[DEFAULT_THEME_MODE]} />
        {/* oxlint-disable-next-line react/no-danger -- fixed string with no user input */}
        <script
          dangerouslySetInnerHTML={{ __html: `${seasonScript}${themeScript}${closedSaleScript}` }}
        />
        <Meta />
        <Links />
      </head>
      <body>
        <a
          href="#main"
          className="fixed top-3 left-3 z-100 -translate-y-20 rounded-full bg-primary px-4.5 py-3 text-primary-foreground focus:translate-y-0"
        >
          Skip to content
        </a>
        <AppSale />
        <AppHeader />
        <main id="main" tabIndex={-1} className="outline-none!">
          {children}
        </main>
        <AppFooter />
        <CookieNotice />
        <SoundSync />
        <ErrorReports />
        <AccountMessage />
        <LoginDialog />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  useErrorReport(notFound ? null : error);
  return (
    <section className="mx-auto max-w-[692px] px-gutter py-band text-center">
      <h1 className="text-headline font-semibold">
        {notFound ? 'Page not found' : 'Something went wrong'}
      </h1>
      <p className="mt-4 text-muted-foreground">
        {notFound
          ? 'Check the address, or start again from home.'
          : 'Reload the page to try again.'}
      </p>
      <a href="/" className="mt-6 inline-flex min-h-11 items-center text-link hover:underline">
        Go to home
      </a>
    </section>
  );
}
