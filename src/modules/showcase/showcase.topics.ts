/** What a component is for. The order is the order in the sidebar. */
export const topics = [
  {
    value: 'agents',
    label: 'AI agents',
    text: 'See what your agents do, correct them, and say yes or no.',
  },
  { value: 'text', label: 'Text effects', text: 'Headlines that people read twice.' },
  { value: 'buttons', label: 'Buttons & menus', text: 'Press, choose, confirm and find.' },
  {
    value: 'cards',
    label: 'Cards & galleries',
    text: 'Pictures and content to fan out, stack, tilt and open.',
  },
  {
    value: 'effects',
    label: 'Hands-on effects',
    text: 'Peel it, burn it, wipe it. Things that feel real.',
  },
  { value: 'backgrounds', label: 'Backgrounds', text: 'Something alive behind your words.' },
  { value: 'landing', label: 'Landing pages', text: 'Whole sections for a page that sells.' },
  { value: 'input', label: 'Forms & input', text: 'Every way to ask people for something.' },
  { value: 'work', label: 'Work & teams', text: 'Tasks, days, notes and the people behind them.' },
  { value: 'data', label: 'Data & charts', text: 'Numbers you can read, compare and explore.' },
  {
    value: 'feedback',
    label: 'Loading & feedback',
    text: 'What people see while they wait, and after.',
  },
  { value: 'media', label: 'Sound & pictures', text: 'Listen, compare and look closer.' },
  { value: 'widgets', label: 'Widgets', text: 'Small live tiles for things people check all day.' },
] as const;

export type Topic = (typeof topics)[number]['value'];

export interface TopicInfo {
  topic: Topic;
  /** Other words people may search for. */
  keywords: string;
  /** In which round it was added. A higher number is newer. */
  round: number;
  /** Fits a dashboard, an admin page or another tool people work in all day. */
  workspace?: true;
}

const info: Readonly<Record<string, TopicInfo>> = {
  'decoding-text': { topic: 'text', keywords: 'scramble encrypted matrix headline', round: 5 },
  'word-flip': { topic: 'text', keywords: 'rotating words typewriter headline', round: 5 },

  'bento-grid': {
    topic: 'landing',
    keywords: 'tiles features sections cards layout expand mosaic',
    round: 30,
  },
  'pricing-cards': {
    topic: 'landing',
    keywords: 'plans subscription billing monthly yearly toggle saas checkout',
    round: 30,
  },
  'testimonial-wall': {
    topic: 'landing',
    keywords: 'reviews quotes customers social proof columns scroll',
    round: 30,
  },
  'comparison-table': {
    topic: 'landing',
    keywords: 'versus competitors features check pricing us them',
    round: 30,
  },
  timeline: {
    topic: 'landing',
    keywords: 'history roadmap milestones changelog steps scroll progress',
    round: 30,
  },
  'announcement-bar': {
    topic: 'landing',
    keywords: 'banner notice news promo top header dismiss',
    round: 30,
  },
  'agent-browser': {
    topic: 'agents',
    keywords: 'computer use website pointer cursor takeover live view',
    round: 31,
    workspace: true,
  },
  'agent-thinking': {
    topic: 'agents',
    keywords: 'reasoning chain of thought streaming collapse',
    round: 31,
    workspace: true,
  },
  'agent-checkpoints': {
    topic: 'agents',
    keywords: 'history versions restore undo rollback snapshots',
    round: 31,
    workspace: true,
  },
  'model-picker': {
    topic: 'agents',
    keywords: 'llm select choose ai compare speed cost',
    round: 31,
    workspace: true,
  },
  'agent-evals': {
    topic: 'agents',
    keywords: 'tests benchmark quality regression score grid',
    round: 31,
    workspace: true,
  },
  'agent-crew': {
    topic: 'agents',
    keywords: 'team multi agent orchestrator subagents pill status activity cost',
    round: 32,
    workspace: true,
  },
  'voice-field': {
    topic: 'agents',
    keywords: 'speech microphone dictation transcript assistant listening particles sparks',
    round: 33,
    workspace: true,
  },
  'particle-countdown': {
    topic: 'landing',
    keywords: 'timer launch release date particles burst numbers clock',
    round: 33,
  },
  'standing-cards': {
    topic: 'cards',
    keywords: '3d gallery domino pictures photos topple fall row vertical drag orbit',
    round: 22,
  },
  'voice-threads': {
    topic: 'agents',
    keywords: 'ai agent assistant orb microphone speech audio wave listening',
    round: 24,
  },
  magnetic: {
    topic: 'buttons',
    keywords: 'button hover cursor attract pull spring cta wrapper',
    round: 29,
  },
  lightbox: {
    topic: 'cards',
    keywords: 'gallery image zoom fullscreen modal photos viewer swipe',
    round: 29,
  },
  'scroll-stack': {
    topic: 'cards',
    keywords: 'sticky cards pile scroll landing sections steps process',
    round: 29,
  },
  'marker-text': {
    topic: 'text',
    keywords: 'highlight underline circle annotation handwriting pen emphasis headline',
    round: 29,
  },
  'scroll-words': {
    topic: 'text',
    keywords: 'scroll reveal paragraph fade reading manifesto landing opacity',
    round: 29,
  },
  'split-flap': {
    topic: 'text',
    keywords: 'departure board airport station flip letters retro display',
    round: 29,
  },
  'flood-button': {
    topic: 'buttons',
    keywords: 'cta liquid fill hover ink water call to action link magnetic',
    round: 28,
  },
  'foil-card': {
    topic: 'cards',
    keywords: 'hologram holographic membership credit pricing tilt shine iridescent trading',
    round: 28,
  },
  'peel-sticker': {
    topic: 'effects',
    keywords: 'coupon discount code reveal label corner fold paper gift',
    round: 28,
  },
  'picture-trail': {
    topic: 'cards',
    keywords: 'hero cursor mouse images follow landing agency portfolio',
    round: 28,
  },
  'picture-strip': {
    topic: 'cards',
    keywords: 'gallery accordion expand images slices portfolio travel hover',
    round: 28,
  },
  'burn-away': {
    topic: 'effects',
    keywords: 'fire flame photo gallery burn reveal ash ember transition webgl shader',
    round: 27,
  },
  'shape-swarm': {
    topic: 'effects',
    keywords: 'particles morph 3d points dots swarm sphere heart webgl',
    round: 27,
  },
  'dot-wave': {
    topic: 'effects',
    keywords: 'halftone transition card swap state change glow dissolve reveal',
    round: 26,
  },
  'two-factor': {
    topic: 'input',
    keywords: '2fa totp authenticator qr code otp security login verify',
    round: 26,
  },
  'tear-ticket': {
    topic: 'effects',
    keywords: 'boarding pass flight train concert cinema event stub rip paper stamp',
    round: 26,
  },
  'picture-drop': {
    topic: 'input',
    keywords: 'image upload cover photo dropzone file drag reveal pixel pixelated ink mosaic',
    round: 26,
  },
  'sun-slider': {
    topic: 'input',
    keywords: 'time picker range day night daylight dial schedule',
    round: 24,
  },
  'living-globe': {
    topic: 'data',
    keywords: 'world map earth 3d dots cities locations day night',
    round: 24,
  },
  'rope-flow': {
    topic: 'agents',
    keywords: 'ai agent workflow canvas nodes graph automation pipeline steps',
    round: 24,
    workspace: true,
  },
  'bent-wall': {
    topic: 'cards',
    keywords: '3d gallery grid curved lens drag pan canvas infinite tiles zoom',
    round: 23,
  },
  'security-check': {
    topic: 'work',
    keywords: 'account shield protect password devices audit',
    round: 23,
    workspace: true,
  },
  'pause-plan': {
    topic: 'work',
    keywords: 'subscription membership billing cancel skip month payment',
    round: 23,
    workspace: true,
  },
  'card-fan': {
    topic: 'cards',
    keywords: '3d gallery pictures photos hand swipe drag carousel flick',
    round: 22,
  },
  'card-toss': {
    topic: 'cards',
    keywords: '3d gallery pictures pile stack flip throw fly drag',
    round: 22,
  },
  'ribbed-glass': {
    topic: 'effects',
    keywords: 'fluted reeded refraction photo image reveal compare shader webgl',
    round: 22,
  },
  'glass-keys': {
    topic: 'effects',
    keywords: 'keyboard keycap refraction 3d button press shader webgl links hero',
    round: 22,
  },
  jellyfish: {
    topic: 'backgrounds',
    keywords: 'sea ocean water glow swim deep animal canvas hero',
    round: 19,
  },
  'domino-ring': {
    topic: 'backgrounds',
    keywords: 'chain reaction tiles fall physics wave colorful canvas',
    round: 19,
  },
  'horizon-glow': {
    topic: 'backgrounds',
    keywords: 'planet arc sunrise light glow shader webgl hero',
    round: 18,
  },
  'ink-drift': {
    topic: 'backgrounds',
    keywords: 'fluid smoke shader webgl gradient hero',
    round: 12,
  },
  'light-curtain': { topic: 'backgrounds', keywords: 'aurora glow shader webgl hero', round: 12 },
  'contour-map': {
    topic: 'backgrounds',
    keywords: 'topographic lines terrain shader webgl hero',
    round: 12,
  },
  'dot-sea': {
    topic: 'backgrounds',
    keywords: 'halftone dots waves grid shader webgl hero',
    round: 12,
  },
  'sand-text': { topic: 'text', keywords: 'particles dissolve scatter headline canvas', round: 12 },
  'weight-wave': { topic: 'text', keywords: 'variable font proximity hover headline', round: 12 },
  'pixel-swap': {
    topic: 'effects',
    keywords: 'image transition hover card reveal mosaic',
    round: 12,
  },

  'star-rush': {
    topic: 'backgrounds',
    keywords: 'space galaxy warp hyperspace starfield shader webgl hero',
    round: 13,
  },
  'harp-strings': {
    topic: 'backgrounds',
    keywords: 'music lines vibrate pluck sound canvas hero',
    round: 13,
  },
  'echo-text': { topic: 'text', keywords: 'layers extrude shadow 3d headline', round: 13 },
  'water-picture': {
    topic: 'effects',
    keywords: 'image ripple liquid photo hover distortion webgl',
    round: 13,
  },
  'letter-pit': {
    topic: 'effects',
    keywords: 'physics gravity falling balls throw drag',
    round: 13,
  },

  kaleidoscope: {
    topic: 'backgrounds',
    keywords: 'mirror pattern stained glass mosaic shader webgl hero',
    round: 14,
  },
  'fairy-lights': {
    topic: 'backgrounds',
    keywords: 'christmas string bulbs garland party rope physics canvas hero',
    round: 14,
  },
  'soap-bubbles': {
    topic: 'backgrounds',
    keywords: 'foam float pop blow physics canvas hero',
    round: 14,
  },
  'jelly-text': {
    topic: 'text',
    keywords: 'wobble squash stretch gooey elastic headline',
    round: 14,
  },
  'sequin-wall': {
    topic: 'effects',
    keywords: 'glitter sparkle flip reversible fabric canvas',
    round: 14,
  },
  'foggy-window': {
    topic: 'effects',
    keywords: 'image steam rain glass wipe scratch reveal photo',
    round: 14,
  },

  fireworks: {
    topic: 'backgrounds',
    keywords: 'celebrate confetti rocket particles sparks party canvas hero',
    round: 15,
  },
  'silk-ribbons': {
    topic: 'backgrounds',
    keywords: 'cursor trail follow flow curves fabric canvas hero',
    round: 15,
  },
  'magnet-field': {
    topic: 'backgrounds',
    keywords: 'compass needles lines vector grid cursor canvas hero',
    round: 15,
  },
  'neon-text': {
    topic: 'text',
    keywords: 'sign glow light tube flicker headline retro',
    round: 15,
  },

  'koi-pond': {
    topic: 'backgrounds',
    keywords: 'fish water feed ripple animals calm canvas hero',
    round: 16,
  },
  dandelion: {
    topic: 'backgrounds',
    keywords: 'flower seeds wind blow nature wish canvas hero',
    round: 16,
  },
  'zen-garden': {
    topic: 'backgrounds',
    keywords: 'sand rake stones calm draw relax canvas hero',
    round: 16,
  },
  'zipper-reveal': {
    topic: 'effects',
    keywords: 'open cover cloth teeth slider unveil surprise drag',
    round: 16,
  },

  'paper-marbling': {
    topic: 'backgrounds',
    keywords: 'paint ink ebru drops comb colorful abstract canvas hero',
    round: 17,
  },
  butterflies: {
    topic: 'backgrounds',
    keywords: 'insects animals flock nature fly canvas hero',
    round: 17,
  },
  meadow: {
    topic: 'backgrounds',
    keywords: 'grass flowers poppies wind field nature canvas hero',
    round: 17,
  },
  'sky-lanterns': {
    topic: 'backgrounds',
    keywords: 'paper light glow night float festival canvas hero',
    round: 17,
  },
  'blinds-picture': {
    topic: 'effects',
    keywords: 'image slats flip compare louver billboard two photo',
    round: 17,
  },

  'tilt-card': { topic: 'cards', keywords: '3d hover perspective parallax', round: 5 },
  'card-stack': { topic: 'cards', keywords: '3d carousel gallery slider swipe', round: 1 },
  dock: { topic: 'buttons', keywords: 'mac navigation magnify icons toolbar', round: 5 },
  'cover-flow': { topic: 'cards', keywords: '3d carousel album gallery swipe music', round: 6 },
  marquee: { topic: 'landing', keywords: 'infinite scroll logos ticker carousel', round: 5 },
  'glow-border': { topic: 'cards', keywords: 'hover spotlight shine gradient card', round: 5 },
  'liquid-tabs': {
    topic: 'buttons',
    keywords: 'navigation bottom bar gooey bead mobile',
    round: 7,
  },
  'expandable-list': { topic: 'cards', keywords: 'accordion details card expand', round: 5 },

  'expanding-search': { topic: 'buttons', keywords: 'autocomplete combobox find', round: 2 },
  'command-menu': {
    topic: 'buttons',
    keywords: 'palette cmdk search shortcut launcher',
    round: 6,
    workspace: true,
  },
  'tag-picker': {
    topic: 'input',
    keywords: 'combobox multi select chips labels',
    round: 6,
    workspace: true,
  },
  'date-picker': { topic: 'input', keywords: 'calendar day month', round: 4, workspace: true },
  'inline-edit': { topic: 'input', keywords: 'rename text field', round: 1, workspace: true },
  'one-time-code': { topic: 'input', keywords: 'otp pin verification login', round: 1 },
  'slide-to-confirm': { topic: 'buttons', keywords: 'swipe drag button delete pay', round: 1 },
  'discount-field': { topic: 'input', keywords: 'coupon promo checkout price', round: 1 },
  'signature-pad': { topic: 'input', keywords: 'sign draw canvas contract', round: 2 },
  'vanishing-input': { topic: 'input', keywords: 'chat prompt particles ai send', round: 5 },

  toggle: {
    topic: 'buttons',
    keywords: 'switch on off settings checkbox',
    round: 7,
    workspace: true,
  },
  'delete-button': {
    topic: 'buttons',
    keywords: 'trash bin remove undo gulp',
    round: 7,
    workspace: true,
  },
  'paper-plane': {
    topic: 'input',
    keywords: 'contact form message feedback letter send fold',
    round: 7,
  },

  huddle: { topic: 'work', keywords: 'call meeting avatars people', round: 2 },
  'create-menu': { topic: 'buttons', keywords: 'dropdown add new plus', round: 2, workspace: true },
  'assignee-picker': { topic: 'work', keywords: 'people avatars', round: 2, workspace: true },
  'emoji-reactions': { topic: 'buttons', keywords: 'like comment chat', round: 1 },
  'task-board': { topic: 'work', keywords: 'kanban drag drop cards', round: 4, workspace: true },
  'avatar-group': { topic: 'work', keywords: 'people faces stack team', round: 7, workspace: true },
  checklist: { topic: 'work', keywords: 'todo tasks', round: 2, workspace: true },
  'progress-tracker': { topic: 'feedback', keywords: 'steps wizard', round: 4, workspace: true },

  'area-chart': {
    topic: 'data',
    keywords: 'graph line analytics dashboard',
    round: 6,
    workspace: true,
  },
  'tree-table': { topic: 'data', keywords: 'rows files nested grid', round: 4, workspace: true },
  'usage-meter': { topic: 'data', keywords: 'quota storage', round: 2, workspace: true },
  'data-table': {
    topic: 'data',
    keywords: 'grid rows sort filter select',
    round: 6,
    workspace: true,
  },

  'pin-notes': {
    topic: 'work',
    keywords: 'feedback comment annotate review design markup ai prompt element',
    round: 21,
    workspace: true,
  },
  'color-loupe': {
    topic: 'input',
    keywords: 'color picker eyedropper pixel magnifier palette hex oklch image',
    round: 21,
    workspace: true,
  },
  'type-lens': {
    topic: 'work',
    keywords: 'typography font inspector size contrast accessibility css design',
    round: 21,
    workspace: true,
  },
  'agent-approval': {
    topic: 'agents',
    keywords: 'ai human in the loop permission confirm risky command allow deny',
    round: 20,
    workspace: true,
  },
  'agent-composer': {
    topic: 'agents',
    keywords: 'ai chat prompt input message mention attach files upload send stop',
    round: 20,
    workspace: true,
  },
  'agent-fleet': {
    topic: 'agents',
    keywords: 'ai agents list board many team overview status stop retry monitor',
    round: 20,
    workspace: true,
  },
  'agent-diff': {
    topic: 'agents',
    keywords: 'ai code review patch git changes files approve reject accept human in the loop',
    round: 20,
    workspace: true,
  },
  'cited-answer': {
    topic: 'agents',
    keywords: 'ai chat sources citations references footnotes rag quote',
    round: 25,
    workspace: true,
  },
  'agent-context': {
    topic: 'agents',
    keywords: 'ai context window tokens model memory limit compact',
    round: 25,
    workspace: true,
  },
  'agent-memory': {
    topic: 'agents',
    keywords: 'ai remember preferences facts forget edit personalization',
    round: 25,
    workspace: true,
  },
  'agent-budget': {
    topic: 'agents',
    keywords: 'ai cost tokens spend limit usage money billing cap',
    round: 25,
    workspace: true,
  },
  'agent-map': {
    topic: 'agents',
    keywords: 'ai team graph network orchestrator tools calls traffic pixel',
    round: 26,
    workspace: true,
  },
  'agent-connections': {
    topic: 'agents',
    keywords: 'ai mcp servers tools permissions integrations connect settings pixel',
    round: 26,
    workspace: true,
  },
  'live-runs': {
    topic: 'agents',
    keywords: 'ai jobs tasks monitor status activity pulse queue pixel',
    round: 26,
    workspace: true,
  },
  'agent-plan': {
    topic: 'agents',
    keywords: 'ai steps todo review approve reorder drag edit human in the loop',
    round: 20,
    workspace: true,
  },
  'agent-tool-call': {
    topic: 'agents',
    keywords: 'ai function call input output json arguments result retry mcp',
    round: 20,
    workspace: true,
  },
  'agent-task': {
    topic: 'agents',
    keywords: 'ai subtasks progress retry branch crew card',
    round: 11,
    workspace: true,
  },
  'agent-trace': {
    topic: 'agents',
    keywords: 'ai steps thinking tools chat',
    round: 6,
    workspace: true,
  },
  loader: { topic: 'feedback', keywords: 'spinner cat waiting', round: 3 },
  'loading-card': { topic: 'feedback', keywords: 'skeleton placeholder shimmer', round: 3 },
  toast: { topic: 'feedback', keywords: 'notification alert undo message', round: 1 },
  'feature-tour': { topic: 'landing', keywords: 'onboarding guide', round: 4, workspace: true },

  'voice-note': { topic: 'media', keywords: 'audio record microphone', round: 1 },
  'image-compare': { topic: 'media', keywords: 'before after slider photo', round: 2 },
  'time-scrubber': { topic: 'input', keywords: 'clock schedule wheel', round: 2 },

  'like-button': { topic: 'buttons', keywords: 'heart favorite count social burst', round: 8 },
  'star-rating': { topic: 'input', keywords: 'stars review score feedback', round: 8 },
  'music-card': { topic: 'media', keywords: 'player vinyl record album song disc', round: 8 },
  'share-drops': { topic: 'work', keywords: 'gooey liquid melt photo social copy link', round: 8 },
  'notification-pile': {
    topic: 'feedback',
    keywords: 'inbox messages stack swipe dismiss',
    round: 8,
    workspace: true,
  },
  'event-calendar': {
    topic: 'work',
    keywords: 'month schedule agenda date morph',
    round: 8,
    workspace: true,
  },
  'cohort-chart': {
    topic: 'data',
    keywords: 'retention heatmap analytics table',
    round: 8,
    workspace: true,
  },

  'context-menu': {
    topic: 'buttons',
    keywords: 'right click actions submenu long press',
    round: 9,
  },
  'sankey-chart': {
    topic: 'data',
    keywords: 'flow streams analytics funnel',
    round: 9,
    workspace: true,
  },
  'question-cards': {
    topic: 'input',
    keywords: 'survey form quiz steps wizard onboarding agent',
    round: 9,
    workspace: true,
  },
  'weather-card': {
    topic: 'media',
    keywords: 'forecast rain snow sun storm temperature',
    round: 9,
  },

  'live-stream': {
    topic: 'widgets',
    keywords: 'widget viewers chart audience broadcast',
    round: 10,
    workspace: true,
  },
  'switch-widget': { topic: 'widgets', keywords: 'widget toggle wifi settings tile', round: 10 },
  'boarding-widget': {
    topic: 'widgets',
    keywords: 'widget flight pass ticket gate flip',
    round: 10,
  },
  'clock-widget': { topic: 'widgets', keywords: 'widget analog time watch hands', round: 10 },
  'water-widget': { topic: 'widgets', keywords: 'widget drink health waves hydration', round: 10 },
  'incoming-call': { topic: 'widgets', keywords: 'widget phone answer decline ring', round: 10 },
  'flight-widget': {
    topic: 'widgets',
    keywords: 'widget plane travel arrival progress',
    round: 10,
  },
  'habit-widget': { topic: 'widgets', keywords: 'widget ring streak routine goal', round: 10 },
  'trend-widget': { topic: 'widgets', keywords: 'widget sparkline percent performance', round: 10 },
  'calorie-gauge': { topic: 'widgets', keywords: 'widget fitness goal ring burn', round: 10 },
  'deploy-status': {
    topic: 'widgets',
    keywords: 'widget release pipeline ci steps rocket',
    round: 10,
    workspace: true,
  },
  'control-center': {
    topic: 'widgets',
    keywords: 'widget volume slider brightness toggle',
    round: 10,
  },
  'order-widget': { topic: 'widgets', keywords: 'widget coffee stepper amount cart', round: 10 },
  'live-pill': {
    topic: 'widgets',
    keywords: 'widget live activity island status courier',
    round: 10,
  },
  'todo-widget': { topic: 'widgets', keywords: 'widget checklist tasks today', round: 10 },
  'battery-widget': { topic: 'widgets', keywords: 'widget charge power level energy', round: 10 },
  'now-playing': { topic: 'widgets', keywords: 'widget music player song equalizer', round: 10 },
  'compass-widget': { topic: 'widgets', keywords: 'widget direction heading north', round: 10 },
  'world-time': { topic: 'widgets', keywords: 'widget timezone clock city', round: 10 },
  'stat-pill': { topic: 'widgets', keywords: 'widget counter likes followers steps', round: 10 },
  'focus-timer': { topic: 'widgets', keywords: 'widget pomodoro countdown pause', round: 10 },
  'agenda-widget': {
    topic: 'widgets',
    keywords: 'widget calendar events today schedule',
    round: 10,
    workspace: true,
  },
  'sales-bars': {
    topic: 'widgets',
    keywords: 'widget revenue chart hours store',
    round: 10,
    workspace: true,
  },
  'recorder-pill': { topic: 'widgets', keywords: 'widget audio podcast level meter', round: 10 },
  'countdown-pill': { topic: 'widgets', keywords: 'widget meeting join timer', round: 10 },
  'trip-widget': { topic: 'widgets', keywords: 'widget run distance drive progress', round: 10 },
  'streak-grid': {
    topic: 'widgets',
    keywords: 'widget commits heatmap contributions',
    round: 10,
    workspace: true,
  },
  'workout-calendar': { topic: 'widgets', keywords: 'widget month fitness days habit', round: 10 },
  'file-transfer': {
    topic: 'widgets',
    keywords: 'widget upload progress speed',
    round: 10,
    workspace: true,
  },
};

export function topicOf(slug: string): TopicInfo {
  const found = info[slug];
  if (!found) throw new Error(`Give "${slug}" a topic in showcase.topics.ts`);
  return found;
}

export const newestRound = Math.max(...Object.values(info).map(({ round }) => round));
