import { liveStreamMeta } from '@/registry/components/live-stream/live-stream.meta';
import { switchWidgetMeta } from '@/registry/components/switch-widget/switch-widget.meta';
import { boardingWidgetMeta } from '@/registry/components/boarding-widget/boarding-widget.meta';
import { clockWidgetMeta } from '@/registry/components/clock-widget/clock-widget.meta';
import { waterWidgetMeta } from '@/registry/components/water-widget/water-widget.meta';
import { incomingCallMeta } from '@/registry/components/incoming-call/incoming-call.meta';
import { flightWidgetMeta } from '@/registry/components/flight-widget/flight-widget.meta';
import { habitWidgetMeta } from '@/registry/components/habit-widget/habit-widget.meta';
import { trendWidgetMeta } from '@/registry/components/trend-widget/trend-widget.meta';
import { calorieGaugeMeta } from '@/registry/components/calorie-gauge/calorie-gauge.meta';
import { deployStatusMeta } from '@/registry/components/deploy-status/deploy-status.meta';
import { controlCenterMeta } from '@/registry/components/control-center/control-center.meta';
import { orderWidgetMeta } from '@/registry/components/order-widget/order-widget.meta';
import { livePillMeta } from '@/registry/components/live-pill/live-pill.meta';
import { todoWidgetMeta } from '@/registry/components/todo-widget/todo-widget.meta';
import { batteryWidgetMeta } from '@/registry/components/battery-widget/battery-widget.meta';
import { nowPlayingMeta } from '@/registry/components/now-playing/now-playing.meta';
import { compassWidgetMeta } from '@/registry/components/compass-widget/compass-widget.meta';
import { worldTimeMeta } from '@/registry/components/world-time/world-time.meta';
import { statPillMeta } from '@/registry/components/stat-pill/stat-pill.meta';
import { focusTimerMeta } from '@/registry/components/focus-timer/focus-timer.meta';
import { agendaWidgetMeta } from '@/registry/components/agenda-widget/agenda-widget.meta';
import { salesBarsMeta } from '@/registry/components/sales-bars/sales-bars.meta';
import { recorderPillMeta } from '@/registry/components/recorder-pill/recorder-pill.meta';
import { countdownPillMeta } from '@/registry/components/countdown-pill/countdown-pill.meta';
import { tripWidgetMeta } from '@/registry/components/trip-widget/trip-widget.meta';
import { streakGridMeta } from '@/registry/components/streak-grid/streak-grid.meta';
import { workoutCalendarMeta } from '@/registry/components/workout-calendar/workout-calendar.meta';
import { fileTransferMeta } from '@/registry/components/file-transfer/file-transfer.meta';

/** Small tiles for the things people check all day. */
export const widgets = [
  { ...liveStreamMeta, group: 'widgets', height: 280 },
  { ...switchWidgetMeta, group: 'widgets', height: 280 },
  { ...boardingWidgetMeta, group: 'widgets', height: 280 },
  { ...clockWidgetMeta, group: 'widgets', height: 280 },
  { ...waterWidgetMeta, group: 'widgets', height: 280 },
  { ...incomingCallMeta, group: 'widgets', height: 280 },
  { ...flightWidgetMeta, group: 'widgets', height: 280 },
  { ...habitWidgetMeta, group: 'widgets', height: 280 },
  { ...trendWidgetMeta, group: 'widgets', height: 280 },
  { ...calorieGaugeMeta, group: 'widgets', height: 280 },
  { ...deployStatusMeta, group: 'widgets', height: 280 },
  { ...controlCenterMeta, group: 'widgets', height: 280 },
  { ...orderWidgetMeta, group: 'widgets', height: 280 },
  { ...livePillMeta, group: 'widgets', height: 280 },
  { ...todoWidgetMeta, group: 'widgets', height: 280 },
  { ...batteryWidgetMeta, group: 'widgets', height: 280 },
  { ...nowPlayingMeta, group: 'widgets', height: 280 },
  { ...compassWidgetMeta, group: 'widgets', height: 280 },
  { ...worldTimeMeta, group: 'widgets', height: 280 },
  { ...statPillMeta, group: 'widgets', height: 280 },
  { ...focusTimerMeta, group: 'widgets', height: 280 },
  { ...agendaWidgetMeta, group: 'widgets', height: 280 },
  { ...salesBarsMeta, group: 'widgets', height: 280 },
  { ...recorderPillMeta, group: 'widgets', height: 280 },
  { ...countdownPillMeta, group: 'widgets', height: 280 },
  { ...tripWidgetMeta, group: 'widgets', height: 280 },
  { ...streakGridMeta, group: 'widgets', height: 280 },
  { ...workoutCalendarMeta, group: 'widgets', height: 280 },
  { ...fileTransferMeta, group: 'widgets', height: 280 },
] as const;
