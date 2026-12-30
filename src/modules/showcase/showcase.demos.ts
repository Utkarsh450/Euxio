import { lazy, type ComponentType } from 'react';

type LoadDemo = () => Promise<{ default: ComponentType }>;

/** Each demo is a file of its own. The browser keeps it, so it is downloaded only once. */
const loaders: Record<string, LoadDemo> = {
  jellyfish: async () => ({
    default: (await import('@/registry/components/jellyfish/jellyfish.demo')).JellyfishDemo,
  }),
  'standing-cards': async () => ({
    default: (await import('@/registry/components/standing-cards/standing-cards.demo'))
      .StandingCardsDemo,
  }),
  'voice-threads': async () => ({
    default: (await import('@/registry/components/voice-threads/voice-threads.demo'))
      .VoiceThreadsDemo,
  }),
  magnetic: async () => ({
    default: (await import('@/registry/components/magnetic/magnetic.demo')).MagneticDemo,
  }),
  lightbox: async () => ({
    default: (await import('@/registry/components/lightbox/lightbox.demo')).LightboxDemo,
  }),
  'scroll-stack': async () => ({
    default: (await import('@/registry/components/scroll-stack/scroll-stack.demo')).ScrollStackDemo,
  }),
  'marker-text': async () => ({
    default: (await import('@/registry/components/marker-text/marker-text.demo')).MarkerTextDemo,
  }),
  'scroll-words': async () => ({
    default: (await import('@/registry/components/scroll-words/scroll-words.demo')).ScrollWordsDemo,
  }),
  'split-flap': async () => ({
    default: (await import('@/registry/components/split-flap/split-flap.demo')).SplitFlapDemo,
  }),
  'flood-button': async () => ({
    default: (await import('@/registry/components/flood-button/flood-button.demo')).FloodButtonDemo,
  }),
  'foil-card': async () => ({
    default: (await import('@/registry/components/foil-card/foil-card.demo')).FoilCardDemo,
  }),
  'peel-sticker': async () => ({
    default: (await import('@/registry/components/peel-sticker/peel-sticker.demo')).PeelStickerDemo,
  }),
  'picture-trail': async () => ({
    default: (await import('@/registry/components/picture-trail/picture-trail.demo'))
      .PictureTrailDemo,
  }),
  'picture-strip': async () => ({
    default: (await import('@/registry/components/picture-strip/picture-strip.demo'))
      .PictureStripDemo,
  }),
  'burn-away': async () => ({
    default: (await import('@/registry/components/burn-away/burn-away.demo')).BurnAwayDemo,
  }),
  'shape-swarm': async () => ({
    default: (await import('@/registry/components/shape-swarm/shape-swarm.demo')).ShapeSwarmDemo,
  }),
  'dot-wave': async () => ({
    default: (await import('@/registry/components/dot-wave/dot-wave.demo')).DotWaveDemo,
  }),
  'two-factor': async () => ({
    default: (await import('@/registry/components/two-factor/two-factor.demo')).TwoFactorDemo,
  }),
  'tear-ticket': async () => ({
    default: (await import('@/registry/components/tear-ticket/tear-ticket.demo')).TearTicketDemo,
  }),
  'picture-drop': async () => ({
    default: (await import('@/registry/components/picture-drop/picture-drop.demo')).PictureDropDemo,
  }),
  'sun-slider': async () => ({
    default: (await import('@/registry/components/sun-slider/sun-slider.demo')).SunSliderDemo,
  }),
  'living-globe': async () => ({
    default: (await import('@/registry/components/living-globe/living-globe.demo')).LivingGlobeDemo,
  }),
  'rope-flow': async () => ({
    default: (await import('@/registry/components/rope-flow/rope-flow.demo')).RopeFlowDemo,
  }),
  'bent-wall': async () => ({
    default: (await import('@/registry/components/bent-wall/bent-wall.demo')).BentWallDemo,
  }),
  'security-check': async () => ({
    default: (await import('@/registry/components/security-check/security-check.demo'))
      .SecurityCheckDemo,
  }),
  'pause-plan': async () => ({
    default: (await import('@/registry/components/pause-plan/pause-plan.demo')).PausePlanDemo,
  }),
  'card-fan': async () => ({
    default: (await import('@/registry/components/card-fan/card-fan.demo')).CardFanDemo,
  }),
  'card-toss': async () => ({
    default: (await import('@/registry/components/card-toss/card-toss.demo')).CardTossDemo,
  }),
  'ribbed-glass': async () => ({
    default: (await import('@/registry/components/ribbed-glass/ribbed-glass.demo')).RibbedGlassDemo,
  }),
  'glass-keys': async () => ({
    default: (await import('@/registry/components/glass-keys/glass-keys.demo')).GlassKeysDemo,
  }),
  'domino-ring': async () => ({
    default: (await import('@/registry/components/domino-ring/domino-ring.demo')).DominoRingDemo,
  }),
  'paper-marbling': async () => ({
    default: (await import('@/registry/components/paper-marbling/paper-marbling.demo'))
      .PaperMarblingDemo,
  }),
  butterflies: async () => ({
    default: (await import('@/registry/components/butterflies/butterflies.demo')).ButterfliesDemo,
  }),
  meadow: async () => ({
    default: (await import('@/registry/components/meadow/meadow.demo')).MeadowDemo,
  }),
  'sky-lanterns': async () => ({
    default: (await import('@/registry/components/sky-lanterns/sky-lanterns.demo')).SkyLanternsDemo,
  }),
  'blinds-picture': async () => ({
    default: (await import('@/registry/components/blinds-picture/blinds-picture.demo'))
      .BlindsPictureDemo,
  }),
  'koi-pond': async () => ({
    default: (await import('@/registry/components/koi-pond/koi-pond.demo')).KoiPondDemo,
  }),
  dandelion: async () => ({
    default: (await import('@/registry/components/dandelion/dandelion.demo')).DandelionDemo,
  }),
  'zen-garden': async () => ({
    default: (await import('@/registry/components/zen-garden/zen-garden.demo')).ZenGardenDemo,
  }),
  'zipper-reveal': async () => ({
    default: (await import('@/registry/components/zipper-reveal/zipper-reveal.demo'))
      .ZipperRevealDemo,
  }),
  fireworks: async () => ({
    default: (await import('@/registry/components/fireworks/fireworks.demo')).FireworksDemo,
  }),
  'silk-ribbons': async () => ({
    default: (await import('@/registry/components/silk-ribbons/silk-ribbons.demo')).SilkRibbonsDemo,
  }),
  'magnet-field': async () => ({
    default: (await import('@/registry/components/magnet-field/magnet-field.demo')).MagnetFieldDemo,
  }),
  'neon-text': async () => ({
    default: (await import('@/registry/components/neon-text/neon-text.demo')).NeonTextDemo,
  }),
  kaleidoscope: async () => ({
    default: (await import('@/registry/components/kaleidoscope/kaleidoscope.demo'))
      .KaleidoscopeDemo,
  }),
  'fairy-lights': async () => ({
    default: (await import('@/registry/components/fairy-lights/fairy-lights.demo')).FairyLightsDemo,
  }),
  'soap-bubbles': async () => ({
    default: (await import('@/registry/components/soap-bubbles/soap-bubbles.demo')).SoapBubblesDemo,
  }),
  'jelly-text': async () => ({
    default: (await import('@/registry/components/jelly-text/jelly-text.demo')).JellyTextDemo,
  }),
  'sequin-wall': async () => ({
    default: (await import('@/registry/components/sequin-wall/sequin-wall.demo')).SequinWallDemo,
  }),
  'foggy-window': async () => ({
    default: (await import('@/registry/components/foggy-window/foggy-window.demo')).FoggyWindowDemo,
  }),
  'star-rush': async () => ({
    default: (await import('@/registry/components/star-rush/star-rush.demo')).StarRushDemo,
  }),
  'harp-strings': async () => ({
    default: (await import('@/registry/components/harp-strings/harp-strings.demo')).HarpStringsDemo,
  }),
  'echo-text': async () => ({
    default: (await import('@/registry/components/echo-text/echo-text.demo')).EchoTextDemo,
  }),
  'water-picture': async () => ({
    default: (await import('@/registry/components/water-picture/water-picture.demo'))
      .WaterPictureDemo,
  }),
  'letter-pit': async () => ({
    default: (await import('@/registry/components/letter-pit/letter-pit.demo')).LetterPitDemo,
  }),
  'horizon-glow': async () => ({
    default: (await import('@/registry/components/horizon-glow/horizon-glow.demo')).HorizonGlowDemo,
  }),
  'ink-drift': async () => ({
    default: (await import('@/registry/components/ink-drift/ink-drift.demo')).InkDriftDemo,
  }),
  'light-curtain': async () => ({
    default: (await import('@/registry/components/light-curtain/light-curtain.demo'))
      .LightCurtainDemo,
  }),
  'contour-map': async () => ({
    default: (await import('@/registry/components/contour-map/contour-map.demo')).ContourMapDemo,
  }),
  'dot-sea': async () => ({
    default: (await import('@/registry/components/dot-sea/dot-sea.demo')).DotSeaDemo,
  }),
  'sand-text': async () => ({
    default: (await import('@/registry/components/sand-text/sand-text.demo')).SandTextDemo,
  }),
  'weight-wave': async () => ({
    default: (await import('@/registry/components/weight-wave/weight-wave.demo')).WeightWaveDemo,
  }),
  'pixel-swap': async () => ({
    default: (await import('@/registry/components/pixel-swap/pixel-swap.demo')).PixelSwapDemo,
  }),
  'slide-to-confirm': async () => ({
    default: (await import('@/registry/components/slide-to-confirm/slide-to-confirm.demo'))
      .SlideToConfirmDemo,
  }),
  'one-time-code': async () => ({
    default: (await import('@/registry/components/one-time-code/one-time-code.demo'))
      .OneTimeCodeDemo,
  }),
  toast: async () => ({
    default: (await import('@/registry/components/toast/toast.demo')).ToastDemo,
  }),
  'emoji-reactions': async () => ({
    default: (await import('@/registry/components/emoji-reactions/emoji-reactions.demo'))
      .EmojiReactionsDemo,
  }),
  'inline-edit': async () => ({
    default: (await import('@/registry/components/inline-edit/inline-edit.demo')).InlineEditDemo,
  }),
  'discount-field': async () => ({
    default: (await import('@/registry/components/discount-field/discount-field.demo'))
      .DiscountFieldDemo,
  }),
  'card-stack': async () => ({
    default: (await import('@/registry/components/card-stack/card-stack.demo')).CardStackDemo,
  }),
  'voice-note': async () => ({
    default: (await import('@/registry/components/voice-note/voice-note.demo')).VoiceNoteDemo,
  }),
  'assignee-picker': async () => ({
    default: (await import('@/registry/components/assignee-picker/assignee-picker.demo'))
      .AssigneePickerDemo,
  }),
  'create-menu': async () => ({
    default: (await import('@/registry/components/create-menu/create-menu.demo')).CreateMenuDemo,
  }),
  'image-compare': async () => ({
    default: (await import('@/registry/components/image-compare/image-compare.demo'))
      .ImageCompareDemo,
  }),
  'time-scrubber': async () => ({
    default: (await import('@/registry/components/time-scrubber/time-scrubber.demo'))
      .TimeScrubberDemo,
  }),
  checklist: async () => ({
    default: (await import('@/registry/components/checklist/checklist.demo')).ChecklistDemo,
  }),
  'expanding-search': async () => ({
    default: (await import('@/registry/components/expanding-search/expanding-search.demo'))
      .ExpandingSearchDemo,
  }),
  'signature-pad': async () => ({
    default: (await import('@/registry/components/signature-pad/signature-pad.demo'))
      .SignaturePadDemo,
  }),
  'usage-meter': async () => ({
    default: (await import('@/registry/components/usage-meter/usage-meter.demo')).UsageMeterDemo,
  }),
  loader: async () => ({
    default: (await import('@/registry/components/loader/loader.demo')).LoaderDemo,
  }),
  'loading-card': async () => ({
    default: (await import('@/registry/components/loading-card/loading-card.demo')).LoadingCardDemo,
  }),
  huddle: async () => ({
    default: (await import('@/registry/components/huddle/huddle.demo')).HuddleDemo,
  }),
  'progress-tracker': async () => ({
    default: (await import('@/registry/components/progress-tracker/progress-tracker.demo'))
      .ProgressTrackerDemo,
  }),
  'date-picker': async () => ({
    default: (await import('@/registry/components/date-picker/date-picker.demo')).DatePickerDemo,
  }),
  'decoding-text': async () => ({
    default: (await import('@/registry/components/decoding-text/decoding-text.demo'))
      .DecodingTextDemo,
  }),
  'tilt-card': async () => ({
    default: (await import('@/registry/components/tilt-card/tilt-card.demo')).TiltCardDemo,
  }),
  'vanishing-input': async () => ({
    default: (await import('@/registry/components/vanishing-input/vanishing-input.demo'))
      .VanishingInputDemo,
  }),
  dock: async () => ({
    default: (await import('@/registry/components/dock/dock.demo')).DockDemo,
  }),
  'word-flip': async () => ({
    default: (await import('@/registry/components/word-flip/word-flip.demo')).WordFlipDemo,
  }),
  'glow-border': async () => ({
    default: (await import('@/registry/components/glow-border/glow-border.demo')).GlowBorderDemo,
  }),
  marquee: async () => ({
    default: (await import('@/registry/components/marquee/marquee.demo')).MarqueeDemo,
  }),
  'expandable-list': async () => ({
    default: (await import('@/registry/components/expandable-list/expandable-list.demo'))
      .ExpandableListDemo,
  }),
  'task-board': async () => ({
    default: (await import('@/registry/components/task-board/task-board.demo')).TaskBoardDemo,
  }),
  'tree-table': async () => ({
    default: (await import('@/registry/components/tree-table/tree-table.demo')).TreeTableDemo,
  }),
  'feature-tour': async () => ({
    default: (await import('@/registry/components/feature-tour/feature-tour.demo')).FeatureTourDemo,
  }),
  'cover-flow': async () => ({
    default: (await import('@/registry/components/cover-flow/cover-flow.demo')).CoverFlowDemo,
  }),
  'tag-picker': async () => ({
    default: (await import('@/registry/components/tag-picker/tag-picker.demo')).TagPickerDemo,
  }),
  'command-menu': async () => ({
    default: (await import('@/registry/components/command-menu/command-menu.demo')).CommandMenuDemo,
  }),
  'area-chart': async () => ({
    default: (await import('@/registry/components/area-chart/area-chart.demo')).AreaChartDemo,
  }),
  'data-table': async () => ({
    default: (await import('@/registry/components/data-table/data-table.demo')).DataTableDemo,
  }),
  'pin-notes': async () => ({
    default: (await import('@/registry/components/pin-notes/pin-notes.demo')).PinNotesDemo,
  }),
  'color-loupe': async () => ({
    default: (await import('@/registry/components/color-loupe/color-loupe.demo')).ColorLoupeDemo,
  }),
  'type-lens': async () => ({
    default: (await import('@/registry/components/type-lens/type-lens.demo')).TypeLensDemo,
  }),
  'agent-approval': async () => ({
    default: (await import('@/registry/components/agent-approval/agent-approval.demo'))
      .AgentApprovalDemo,
  }),
  'agent-composer': async () => ({
    default: (await import('@/registry/components/agent-composer/agent-composer.demo'))
      .AgentComposerDemo,
  }),
  'agent-fleet': async () => ({
    default: (await import('@/registry/components/agent-fleet/agent-fleet.demo')).AgentFleetDemo,
  }),
  'agent-diff': async () => ({
    default: (await import('@/registry/components/agent-diff/agent-diff.demo')).AgentDiffDemo,
  }),
  'cited-answer': async () => ({
    default: (await import('@/registry/components/cited-answer/cited-answer.demo')).CitedAnswerDemo,
  }),
  'agent-context': async () => ({
    default: (await import('@/registry/components/agent-context/agent-context.demo'))
      .AgentContextDemo,
  }),
  'agent-memory': async () => ({
    default: (await import('@/registry/components/agent-memory/agent-memory.demo')).AgentMemoryDemo,
  }),
  'agent-budget': async () => ({
    default: (await import('@/registry/components/agent-budget/agent-budget.demo')).AgentBudgetDemo,
  }),
  'agent-map': async () => ({
    default: (await import('@/registry/components/agent-map/agent-map.demo')).AgentMapDemo,
  }),
  'agent-connections': async () => ({
    default: (await import('@/registry/components/agent-connections/agent-connections.demo'))
      .AgentConnectionsDemo,
  }),
  'live-runs': async () => ({
    default: (await import('@/registry/components/live-runs/live-runs.demo')).LiveRunsDemo,
  }),
  'agent-plan': async () => ({
    default: (await import('@/registry/components/agent-plan/agent-plan.demo')).AgentPlanDemo,
  }),
  'agent-tool-call': async () => ({
    default: (await import('@/registry/components/agent-tool-call/agent-tool-call.demo'))
      .AgentToolCallDemo,
  }),
  'agent-task': async () => ({
    default: (await import('@/registry/components/agent-task/agent-task.demo')).AgentTaskDemo,
  }),
  'agent-trace': async () => ({
    default: (await import('@/registry/components/agent-trace/agent-trace.demo')).AgentTraceDemo,
  }),
  toggle: async () => ({
    default: (await import('@/registry/components/toggle/toggle.demo')).ToggleDemo,
  }),
  'liquid-tabs': async () => ({
    default: (await import('@/registry/components/liquid-tabs/liquid-tabs.demo')).LiquidTabsDemo,
  }),
  'delete-button': async () => ({
    default: (await import('@/registry/components/delete-button/delete-button.demo'))
      .DeleteButtonDemo,
  }),
  'avatar-group': async () => ({
    default: (await import('@/registry/components/avatar-group/avatar-group.demo')).AvatarGroupDemo,
  }),
  'paper-plane': async () => ({
    default: (await import('@/registry/components/paper-plane/paper-plane.demo')).PaperPlaneDemo,
  }),
  'like-button': async () => ({
    default: (await import('@/registry/components/like-button/like-button.demo')).LikeButtonDemo,
  }),
  'star-rating': async () => ({
    default: (await import('@/registry/components/star-rating/star-rating.demo')).StarRatingDemo,
  }),
  'music-card': async () => ({
    default: (await import('@/registry/components/music-card/music-card.demo')).MusicCardDemo,
  }),
  'share-drops': async () => ({
    default: (await import('@/registry/components/share-drops/share-drops.demo')).ShareDropsDemo,
  }),
  'notification-pile': async () => ({
    default: (await import('@/registry/components/notification-pile/notification-pile.demo'))
      .NotificationPileDemo,
  }),
  'event-calendar': async () => ({
    default: (await import('@/registry/components/event-calendar/event-calendar.demo'))
      .EventCalendarDemo,
  }),
  'cohort-chart': async () => ({
    default: (await import('@/registry/components/cohort-chart/cohort-chart.demo')).CohortChartDemo,
  }),
  'context-menu': async () => ({
    default: (await import('@/registry/components/context-menu/context-menu.demo')).ContextMenuDemo,
  }),
  'sankey-chart': async () => ({
    default: (await import('@/registry/components/sankey-chart/sankey-chart.demo')).SankeyChartDemo,
  }),
  'question-cards': async () => ({
    default: (await import('@/registry/components/question-cards/question-cards.demo'))
      .QuestionCardsDemo,
  }),
  'weather-card': async () => ({
    default: (await import('@/registry/components/weather-card/weather-card.demo')).WeatherCardDemo,
  }),
  'live-stream': async () => ({
    default: (await import('@/registry/components/live-stream/live-stream.demo')).LiveStreamDemo,
  }),
  'switch-widget': async () => ({
    default: (await import('@/registry/components/switch-widget/switch-widget.demo'))
      .SwitchWidgetDemo,
  }),
  'boarding-widget': async () => ({
    default: (await import('@/registry/components/boarding-widget/boarding-widget.demo'))
      .BoardingWidgetDemo,
  }),
  'clock-widget': async () => ({
    default: (await import('@/registry/components/clock-widget/clock-widget.demo')).ClockWidgetDemo,
  }),
  'water-widget': async () => ({
    default: (await import('@/registry/components/water-widget/water-widget.demo')).WaterWidgetDemo,
  }),
  'incoming-call': async () => ({
    default: (await import('@/registry/components/incoming-call/incoming-call.demo'))
      .IncomingCallDemo,
  }),
  'flight-widget': async () => ({
    default: (await import('@/registry/components/flight-widget/flight-widget.demo'))
      .FlightWidgetDemo,
  }),
  'habit-widget': async () => ({
    default: (await import('@/registry/components/habit-widget/habit-widget.demo')).HabitWidgetDemo,
  }),
  'trend-widget': async () => ({
    default: (await import('@/registry/components/trend-widget/trend-widget.demo')).TrendWidgetDemo,
  }),
  'calorie-gauge': async () => ({
    default: (await import('@/registry/components/calorie-gauge/calorie-gauge.demo'))
      .CalorieGaugeDemo,
  }),
  'deploy-status': async () => ({
    default: (await import('@/registry/components/deploy-status/deploy-status.demo'))
      .DeployStatusDemo,
  }),
  'control-center': async () => ({
    default: (await import('@/registry/components/control-center/control-center.demo'))
      .ControlCenterDemo,
  }),
  'order-widget': async () => ({
    default: (await import('@/registry/components/order-widget/order-widget.demo')).OrderWidgetDemo,
  }),
  'live-pill': async () => ({
    default: (await import('@/registry/components/live-pill/live-pill.demo')).LivePillDemo,
  }),
  'todo-widget': async () => ({
    default: (await import('@/registry/components/todo-widget/todo-widget.demo')).TodoWidgetDemo,
  }),
  'battery-widget': async () => ({
    default: (await import('@/registry/components/battery-widget/battery-widget.demo'))
      .BatteryWidgetDemo,
  }),
  'now-playing': async () => ({
    default: (await import('@/registry/components/now-playing/now-playing.demo')).NowPlayingDemo,
  }),
  'compass-widget': async () => ({
    default: (await import('@/registry/components/compass-widget/compass-widget.demo'))
      .CompassWidgetDemo,
  }),
  'world-time': async () => ({
    default: (await import('@/registry/components/world-time/world-time.demo')).WorldTimeDemo,
  }),
  'stat-pill': async () => ({
    default: (await import('@/registry/components/stat-pill/stat-pill.demo')).StatPillDemo,
  }),
  'focus-timer': async () => ({
    default: (await import('@/registry/components/focus-timer/focus-timer.demo')).FocusTimerDemo,
  }),
  'agenda-widget': async () => ({
    default: (await import('@/registry/components/agenda-widget/agenda-widget.demo'))
      .AgendaWidgetDemo,
  }),
  'sales-bars': async () => ({
    default: (await import('@/registry/components/sales-bars/sales-bars.demo')).SalesBarsDemo,
  }),
  'recorder-pill': async () => ({
    default: (await import('@/registry/components/recorder-pill/recorder-pill.demo'))
      .RecorderPillDemo,
  }),
  'countdown-pill': async () => ({
    default: (await import('@/registry/components/countdown-pill/countdown-pill.demo'))
      .CountdownPillDemo,
  }),
  'trip-widget': async () => ({
    default: (await import('@/registry/components/trip-widget/trip-widget.demo')).TripWidgetDemo,
  }),
  'streak-grid': async () => ({
    default: (await import('@/registry/components/streak-grid/streak-grid.demo')).StreakGridDemo,
  }),
  'workout-calendar': async () => ({
    default: (await import('@/registry/components/workout-calendar/workout-calendar.demo'))
      .WorkoutCalendarDemo,
  }),
  'file-transfer': async () => ({
    default: (await import('@/registry/components/file-transfer/file-transfer.demo'))
      .FileTransferDemo,
  }),
};

/** Downloaded when a card is shown. */
export const demos: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(loaders).map(([slug, load]) => [slug, lazy(load)]),
);

/** Fetches a demo early, for example while the pointer is on its picture. */
export function preloadDemo(slug: string): void {
  // When this fails, opening the demo tries again and shows the problem.
  loaders[slug]?.().catch(() => {});
}
