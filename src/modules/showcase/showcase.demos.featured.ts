import type { DemoLoaders } from './showcase.demos.types';

/** Apart from the others, so the home page does not download the list of the whole library. */
export const featuredLoaders = {
  'koi-pond': async () => ({
    default: (await import('@/registry/components/koi-pond/koi-pond.demo')).KoiPondDemo,
  }),
  'horizon-glow': async () => ({
    default: (await import('@/registry/components/horizon-glow/horizon-glow.demo')).HorizonGlowDemo,
  }),
  'voice-threads': async () => ({
    default: (await import('@/registry/components/voice-threads/voice-threads.demo'))
      .VoiceThreadsDemo,
  }),
  'standing-cards': async () => ({
    default: (await import('@/registry/components/standing-cards/standing-cards.demo'))
      .StandingCardsDemo,
  }),
  'peel-sticker': async () => ({
    default: (await import('@/registry/components/peel-sticker/peel-sticker.demo')).PeelStickerDemo,
  }),
  'burn-away': async () => ({
    default: (await import('@/registry/components/burn-away/burn-away.demo')).BurnAwayDemo,
  }),
  'picture-drop': async () => ({
    default: (await import('@/registry/components/picture-drop/picture-drop.demo')).PictureDropDemo,
  }),
  'shape-swarm': async () => ({
    default: (await import('@/registry/components/shape-swarm/shape-swarm.demo')).ShapeSwarmDemo,
  }),
  'tear-ticket': async () => ({
    default: (await import('@/registry/components/tear-ticket/tear-ticket.demo')).TearTicketDemo,
  }),
  'agent-map': async () => ({
    default: (await import('@/registry/components/agent-map/agent-map.demo')).AgentMapDemo,
  }),
  'picture-trail': async () => ({
    default: (await import('@/registry/components/picture-trail/picture-trail.demo'))
      .PictureTrailDemo,
  }),
  'two-factor': async () => ({
    default: (await import('@/registry/components/two-factor/two-factor.demo')).TwoFactorDemo,
  }),
  'dot-wave': async () => ({
    default: (await import('@/registry/components/dot-wave/dot-wave.demo')).DotWaveDemo,
  }),
  'agent-connections': async () => ({
    default: (await import('@/registry/components/agent-connections/agent-connections.demo'))
      .AgentConnectionsDemo,
  }),
  'now-playing': async () => ({
    default: (await import('@/registry/components/now-playing/now-playing.demo')).NowPlayingDemo,
  }),
  'glass-keys': async () => ({
    default: (await import('@/registry/components/glass-keys/glass-keys.demo')).GlassKeysDemo,
  }),
  'bent-wall': async () => ({
    default: (await import('@/registry/components/bent-wall/bent-wall.demo')).BentWallDemo,
  }),
  'marker-text': async () => ({
    default: (await import('@/registry/components/marker-text/marker-text.demo')).MarkerTextDemo,
  }),
  'pixel-swap': async () => ({
    default: (await import('@/registry/components/pixel-swap/pixel-swap.demo')).PixelSwapDemo,
  }),
  'control-center': async () => ({
    default: (await import('@/registry/components/control-center/control-center.demo'))
      .ControlCenterDemo,
  }),
} satisfies DemoLoaders;
