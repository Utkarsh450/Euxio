import { apiUrl } from '@/modules/user/account';
import { sendReport } from './error-reports.api';
import { toReport } from './error-reports.logic';

/** One broken loop must not send hundreds. */
const MOST = 5;
const sent = new Set<string>();

/** Tells our server about a problem, once for each page load. While we develop, the console is enough. */
export function reportError(error: unknown, isLive = import.meta.env.PROD && apiUrl !== ''): void {
  if (!isLive || sent.size >= MOST) return;
  const report = toReport(error, window.location.pathname);
  if (!report || sent.has(report.message)) return;
  sent.add(report.message);
  void sendReport(report);
}

/** For tests. */
export const forgetSent = () => sent.clear();
