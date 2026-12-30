import type { DemoLoaders } from './showcase.demos.types';

/** Apart from the others, so the home page does not download the list of the whole library. */
export const featuredLoaders = {
  'koi-pond': async () => ({
    default: (await import('@/registry/components/koi-pond/koi-pond.demo')).KoiPondDemo,
  }),
  dock: async () => ({
    default: (await import('@/registry/components/dock/dock.demo')).DockDemo,
  }),
  'jelly-text': async () => ({
    default: (await import('@/registry/components/jelly-text/jelly-text.demo')).JellyTextDemo,
  }),
  'sky-lanterns': async () => ({
    default: (await import('@/registry/components/sky-lanterns/sky-lanterns.demo')).SkyLanternsDemo,
  }),
  'tilt-card': async () => ({
    default: (await import('@/registry/components/tilt-card/tilt-card.demo')).TiltCardDemo,
  }),
  'assignee-picker': async () => ({
    default: (await import('@/registry/components/assignee-picker/assignee-picker.demo'))
      .AssigneePickerDemo,
  }),
  'water-picture': async () => ({
    default: (await import('@/registry/components/water-picture/water-picture.demo'))
      .WaterPictureDemo,
  }),
  'slide-to-confirm': async () => ({
    default: (await import('@/registry/components/slide-to-confirm/slide-to-confirm.demo'))
      .SlideToConfirmDemo,
  }),
  huddle: async () => ({
    default: (await import('@/registry/components/huddle/huddle.demo')).HuddleDemo,
  }),
  'card-stack': async () => ({
    default: (await import('@/registry/components/card-stack/card-stack.demo')).CardStackDemo,
  }),
  'agent-task': async () => ({
    default: (await import('@/registry/components/agent-task/agent-task.demo')).AgentTaskDemo,
  }),
  'task-board': async () => ({
    default: (await import('@/registry/components/task-board/task-board.demo')).TaskBoardDemo,
  }),
  'weather-card': async () => ({
    default: (await import('@/registry/components/weather-card/weather-card.demo')).WeatherCardDemo,
  }),
  'voice-note': async () => ({
    default: (await import('@/registry/components/voice-note/voice-note.demo')).VoiceNoteDemo,
  }),
} satisfies DemoLoaders;
