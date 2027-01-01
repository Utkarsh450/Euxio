import { widgets } from './showcase.widgets';
import { slideToConfirmMeta } from '@/registry/components/slide-to-confirm/slide-to-confirm.meta';
import { oneTimeCodeMeta } from '@/registry/components/one-time-code/one-time-code.meta';
import { toastMeta } from '@/registry/components/toast/toast.meta';
import { emojiReactionsMeta } from '@/registry/components/emoji-reactions/emoji-reactions.meta';
import { inlineEditMeta } from '@/registry/components/inline-edit/inline-edit.meta';
import { discountFieldMeta } from '@/registry/components/discount-field/discount-field.meta';
import { cardStackMeta } from '@/registry/components/card-stack/card-stack.meta';
import { voiceNoteMeta } from '@/registry/components/voice-note/voice-note.meta';
import { assigneePickerMeta } from '@/registry/components/assignee-picker/assignee-picker.meta';
import { createMenuMeta } from '@/registry/components/create-menu/create-menu.meta';
import { imageCompareMeta } from '@/registry/components/image-compare/image-compare.meta';
import { timeScrubberMeta } from '@/registry/components/time-scrubber/time-scrubber.meta';
import { checklistMeta } from '@/registry/components/checklist/checklist.meta';
import { expandingSearchMeta } from '@/registry/components/expanding-search/expanding-search.meta';
import { signaturePadMeta } from '@/registry/components/signature-pad/signature-pad.meta';
import { usageMeterMeta } from '@/registry/components/usage-meter/usage-meter.meta';
import { huddleMeta } from '@/registry/components/huddle/huddle.meta';
import { loaderMeta } from '@/registry/components/loader/loader.meta';
import { loadingCardMeta } from '@/registry/components/loading-card/loading-card.meta';
import { progressTrackerMeta } from '@/registry/components/progress-tracker/progress-tracker.meta';
import { datePickerMeta } from '@/registry/components/date-picker/date-picker.meta';
import { taskBoardMeta } from '@/registry/components/task-board/task-board.meta';
import { treeTableMeta } from '@/registry/components/tree-table/tree-table.meta';
import { featureTourMeta } from '@/registry/components/feature-tour/feature-tour.meta';
import { decodingTextMeta } from '@/registry/components/decoding-text/decoding-text.meta';
import { tiltCardMeta } from '@/registry/components/tilt-card/tilt-card.meta';
import { vanishingInputMeta } from '@/registry/components/vanishing-input/vanishing-input.meta';
import { dockMeta } from '@/registry/components/dock/dock.meta';
import { wordFlipMeta } from '@/registry/components/word-flip/word-flip.meta';
import { glowBorderMeta } from '@/registry/components/glow-border/glow-border.meta';
import { marqueeMeta } from '@/registry/components/marquee/marquee.meta';
import { expandableListMeta } from '@/registry/components/expandable-list/expandable-list.meta';
import { coverFlowMeta } from '@/registry/components/cover-flow/cover-flow.meta';
import { tagPickerMeta } from '@/registry/components/tag-picker/tag-picker.meta';
import { commandMenuMeta } from '@/registry/components/command-menu/command-menu.meta';
import { areaChartMeta } from '@/registry/components/area-chart/area-chart.meta';
import { dataTableMeta } from '@/registry/components/data-table/data-table.meta';
import { agentApprovalMeta } from '@/registry/components/agent-approval/agent-approval.meta';
import { agentComposerMeta } from '@/registry/components/agent-composer/agent-composer.meta';
import { agentFleetMeta } from '@/registry/components/agent-fleet/agent-fleet.meta';
import { agentDiffMeta } from '@/registry/components/agent-diff/agent-diff.meta';
import { citedAnswerMeta } from '@/registry/components/cited-answer/cited-answer.meta';
import { agentContextMeta } from '@/registry/components/agent-context/agent-context.meta';
import { agentMemoryMeta } from '@/registry/components/agent-memory/agent-memory.meta';
import { agentBudgetMeta } from '@/registry/components/agent-budget/agent-budget.meta';
import { agentMapMeta } from '@/registry/components/agent-map/agent-map.meta';
import { agentConnectionsMeta } from '@/registry/components/agent-connections/agent-connections.meta';
import { liveRunsMeta } from '@/registry/components/live-runs/live-runs.meta';
import { agentPlanMeta } from '@/registry/components/agent-plan/agent-plan.meta';
import { agentToolCallMeta } from '@/registry/components/agent-tool-call/agent-tool-call.meta';
import { pinNotesMeta } from '@/registry/components/pin-notes/pin-notes.meta';
import { colorLoupeMeta } from '@/registry/components/color-loupe/color-loupe.meta';
import { typeLensMeta } from '@/registry/components/type-lens/type-lens.meta';
import { agentTaskMeta } from '@/registry/components/agent-task/agent-task.meta';
import { agentTraceMeta } from '@/registry/components/agent-trace/agent-trace.meta';
import { toggleMeta } from '@/registry/components/toggle/toggle.meta';
import { liquidTabsMeta } from '@/registry/components/liquid-tabs/liquid-tabs.meta';
import { deleteButtonMeta } from '@/registry/components/delete-button/delete-button.meta';
import { avatarGroupMeta } from '@/registry/components/avatar-group/avatar-group.meta';
import { paperPlaneMeta } from '@/registry/components/paper-plane/paper-plane.meta';
import { likeButtonMeta } from '@/registry/components/like-button/like-button.meta';
import { starRatingMeta } from '@/registry/components/star-rating/star-rating.meta';
import { musicCardMeta } from '@/registry/components/music-card/music-card.meta';
import { shareDropsMeta } from '@/registry/components/share-drops/share-drops.meta';
import { notificationPileMeta } from '@/registry/components/notification-pile/notification-pile.meta';
import { eventCalendarMeta } from '@/registry/components/event-calendar/event-calendar.meta';
import { cohortChartMeta } from '@/registry/components/cohort-chart/cohort-chart.meta';
import { contextMenuMeta } from '@/registry/components/context-menu/context-menu.meta';
import { sankeyChartMeta } from '@/registry/components/sankey-chart/sankey-chart.meta';
import { questionCardsMeta } from '@/registry/components/question-cards/question-cards.meta';
import { weatherCardMeta } from '@/registry/components/weather-card/weather-card.meta';
import { jellyfishMeta } from '@/registry/components/jellyfish/jellyfish.meta';
import { dominoRingMeta } from '@/registry/components/domino-ring/domino-ring.meta';
import { voiceThreadsMeta } from '@/registry/components/voice-threads/voice-threads.meta';
import { magneticMeta } from '@/registry/components/magnetic/magnetic.meta';
import { lightboxMeta } from '@/registry/components/lightbox/lightbox.meta';
import { scrollStackMeta } from '@/registry/components/scroll-stack/scroll-stack.meta';
import { markerTextMeta } from '@/registry/components/marker-text/marker-text.meta';
import { scrollWordsMeta } from '@/registry/components/scroll-words/scroll-words.meta';
import { splitFlapMeta } from '@/registry/components/split-flap/split-flap.meta';
import { floodButtonMeta } from '@/registry/components/flood-button/flood-button.meta';
import { foilCardMeta } from '@/registry/components/foil-card/foil-card.meta';
import { peelStickerMeta } from '@/registry/components/peel-sticker/peel-sticker.meta';
import { pictureTrailMeta } from '@/registry/components/picture-trail/picture-trail.meta';
import { pictureStripMeta } from '@/registry/components/picture-strip/picture-strip.meta';
import { burnAwayMeta } from '@/registry/components/burn-away/burn-away.meta';
import { shapeSwarmMeta } from '@/registry/components/shape-swarm/shape-swarm.meta';
import { dotWaveMeta } from '@/registry/components/dot-wave/dot-wave.meta';
import { twoFactorMeta } from '@/registry/components/two-factor/two-factor.meta';
import { tearTicketMeta } from '@/registry/components/tear-ticket/tear-ticket.meta';
import { pictureDropMeta } from '@/registry/components/picture-drop/picture-drop.meta';
import { sunSliderMeta } from '@/registry/components/sun-slider/sun-slider.meta';
import { livingGlobeMeta } from '@/registry/components/living-globe/living-globe.meta';
import { ropeFlowMeta } from '@/registry/components/rope-flow/rope-flow.meta';
import { bentWallMeta } from '@/registry/components/bent-wall/bent-wall.meta';
import { securityCheckMeta } from '@/registry/components/security-check/security-check.meta';
import { pausePlanMeta } from '@/registry/components/pause-plan/pause-plan.meta';
import { cardFanMeta } from '@/registry/components/card-fan/card-fan.meta';
import { cardTossMeta } from '@/registry/components/card-toss/card-toss.meta';
import { ribbedGlassMeta } from '@/registry/components/ribbed-glass/ribbed-glass.meta';
import { standingCardsMeta } from '@/registry/components/standing-cards/standing-cards.meta';
import { glassKeysMeta } from '@/registry/components/glass-keys/glass-keys.meta';
import { horizonGlowMeta } from '@/registry/components/horizon-glow/horizon-glow.meta';
import { inkDriftMeta } from '@/registry/components/ink-drift/ink-drift.meta';
import { lightCurtainMeta } from '@/registry/components/light-curtain/light-curtain.meta';
import { contourMapMeta } from '@/registry/components/contour-map/contour-map.meta';
import { dotSeaMeta } from '@/registry/components/dot-sea/dot-sea.meta';
import { sandTextMeta } from '@/registry/components/sand-text/sand-text.meta';
import { weightWaveMeta } from '@/registry/components/weight-wave/weight-wave.meta';
import { pixelSwapMeta } from '@/registry/components/pixel-swap/pixel-swap.meta';
import { starRushMeta } from '@/registry/components/star-rush/star-rush.meta';
import { harpStringsMeta } from '@/registry/components/harp-strings/harp-strings.meta';
import { echoTextMeta } from '@/registry/components/echo-text/echo-text.meta';
import { waterPictureMeta } from '@/registry/components/water-picture/water-picture.meta';
import { letterPitMeta } from '@/registry/components/letter-pit/letter-pit.meta';
import { kaleidoscopeMeta } from '@/registry/components/kaleidoscope/kaleidoscope.meta';
import { fairyLightsMeta } from '@/registry/components/fairy-lights/fairy-lights.meta';
import { soapBubblesMeta } from '@/registry/components/soap-bubbles/soap-bubbles.meta';
import { jellyTextMeta } from '@/registry/components/jelly-text/jelly-text.meta';
import { sequinWallMeta } from '@/registry/components/sequin-wall/sequin-wall.meta';
import { foggyWindowMeta } from '@/registry/components/foggy-window/foggy-window.meta';
import { fireworksMeta } from '@/registry/components/fireworks/fireworks.meta';
import { silkRibbonsMeta } from '@/registry/components/silk-ribbons/silk-ribbons.meta';
import { magnetFieldMeta } from '@/registry/components/magnet-field/magnet-field.meta';
import { neonTextMeta } from '@/registry/components/neon-text/neon-text.meta';
import { koiPondMeta } from '@/registry/components/koi-pond/koi-pond.meta';
import { dandelionMeta } from '@/registry/components/dandelion/dandelion.meta';
import { zenGardenMeta } from '@/registry/components/zen-garden/zen-garden.meta';
import { zipperRevealMeta } from '@/registry/components/zipper-reveal/zipper-reveal.meta';
import { paperMarblingMeta } from '@/registry/components/paper-marbling/paper-marbling.meta';
import { butterfliesMeta } from '@/registry/components/butterflies/butterflies.meta';
import { meadowMeta } from '@/registry/components/meadow/meadow.meta';
import { skyLanternsMeta } from '@/registry/components/sky-lanterns/sky-lanterns.meta';
import { blindsPictureMeta } from '@/registry/components/blinds-picture/blinds-picture.meta';
import { bentoGridMeta } from '@/registry/components/bento-grid/bento-grid.meta';
import { pricingCardsMeta } from '@/registry/components/pricing-cards/pricing-cards.meta';
import { testimonialWallMeta } from '@/registry/components/testimonial-wall/testimonial-wall.meta';
import { comparisonTableMeta } from '@/registry/components/comparison-table/comparison-table.meta';
import { timelineMeta } from '@/registry/components/timeline/timeline.meta';
import { announcementBarMeta } from '@/registry/components/announcement-bar/announcement-bar.meta';
import { agentBrowserMeta } from '@/registry/components/agent-browser/agent-browser.meta';
import { agentThinkingMeta } from '@/registry/components/agent-thinking/agent-thinking.meta';
import { agentCheckpointsMeta } from '@/registry/components/agent-checkpoints/agent-checkpoints.meta';
import { modelPickerMeta } from '@/registry/components/model-picker/model-picker.meta';
import { agentEvalsMeta } from '@/registry/components/agent-evals/agent-evals.meta';
import { agentCrewMeta } from '@/registry/components/agent-crew/agent-crew.meta';
import { voiceFieldMeta } from '@/registry/components/voice-field/voice-field.meta';
import { particleCountdownMeta } from '@/registry/components/particle-countdown/particle-countdown.meta';
import { topicOf } from './showcase.topics';

/**
 * Names and texts only, so every page can list the components without downloading them.
 * The demos are in `showcase.demos.ts`.
 *
 * Height is the size of the demo in pixels. In each tab, the order decides how evenly the columns end.
 */
const listed = [
  { ...paperMarblingMeta, group: 'components', height: 328 },
  { ...butterfliesMeta, group: 'components', height: 328 },
  { ...meadowMeta, group: 'components', height: 328 },
  { ...skyLanternsMeta, group: 'components', height: 328 },
  { ...blindsPictureMeta, group: 'components', height: 328 },
  { ...koiPondMeta, group: 'components', height: 328 },
  { ...dandelionMeta, group: 'components', height: 328 },
  { ...zenGardenMeta, group: 'components', height: 328 },
  { ...zipperRevealMeta, group: 'components', height: 328 },
  { ...fireworksMeta, group: 'components', height: 328 },
  { ...silkRibbonsMeta, group: 'components', height: 328 },
  { ...voiceThreadsMeta, group: 'components', height: 328 },
  { ...magneticMeta, group: 'components', height: 328 },
  { ...lightboxMeta, group: 'components', height: 400 },
  { ...scrollStackMeta, group: 'components', height: 440 },
  { ...markerTextMeta, group: 'components', height: 328 },
  { ...scrollWordsMeta, group: 'components', height: 440 },
  { ...splitFlapMeta, group: 'components', height: 360 },
  { ...floodButtonMeta, group: 'components', height: 328 },
  { ...foilCardMeta, group: 'components', height: 400 },
  { ...peelStickerMeta, group: 'components', height: 360 },
  { ...pictureTrailMeta, group: 'components', height: 440 },
  { ...pictureStripMeta, group: 'components', height: 400 },
  { ...burnAwayMeta, group: 'components', height: 400 },
  { ...shapeSwarmMeta, group: 'components', height: 400 },
  { ...dotWaveMeta, group: 'components', height: 440 },
  { ...twoFactorMeta, group: 'components', height: 460 },
  { ...tearTicketMeta, group: 'components', height: 520 },
  { ...pictureDropMeta, group: 'components', height: 460 },
  { ...sunSliderMeta, group: 'components', height: 328 },
  { ...livingGlobeMeta, group: 'components', height: 408 },
  { ...ropeFlowMeta, group: 'components', height: 408 },
  { ...bentWallMeta, group: 'components', height: 328 },
  { ...magnetFieldMeta, group: 'components', height: 328 },
  { ...kaleidoscopeMeta, group: 'components', height: 328 },
  { ...fairyLightsMeta, group: 'components', height: 328 },
  { ...soapBubblesMeta, group: 'components', height: 328 },
  { ...sequinWallMeta, group: 'components', height: 328 },
  { ...foggyWindowMeta, group: 'components', height: 328 },
  { ...letterPitMeta, group: 'components', height: 328 },
  { ...harpStringsMeta, group: 'components', height: 328 },
  { ...expandingSearchMeta, group: 'components', height: 240 },
  { ...emojiReactionsMeta, group: 'components', height: 264 },
  { ...decodingTextMeta, group: 'components', height: 240 },
  { ...jellyTextMeta, group: 'components', height: 264 },
  { ...neonTextMeta, group: 'components', height: 264 },
  { ...standingCardsMeta, group: 'components', height: 328 },
  { ...cardFanMeta, group: 'components', height: 328 },
  { ...cardTossMeta, group: 'components', height: 328 },
  { ...ribbedGlassMeta, group: 'components', height: 328 },
  { ...glassKeysMeta, group: 'components', height: 328 },
  { ...jellyfishMeta, group: 'components', height: 328 },
  { ...dominoRingMeta, group: 'components', height: 328 },
  { ...horizonGlowMeta, group: 'components', height: 328 },
  { ...inkDriftMeta, group: 'components', height: 328 },
  { ...sandTextMeta, group: 'components', height: 264 },
  { ...tiltCardMeta, group: 'components', height: 408 },
  { ...echoTextMeta, group: 'components', height: 264 },
  { ...waterPictureMeta, group: 'components', height: 328 },
  { ...starRushMeta, group: 'components', height: 328 },
  { ...vanishingInputMeta, group: 'components', height: 240 },
  { ...dockMeta, group: 'components', height: 240 },
  { ...loaderMeta, group: 'components', height: 264 },
  { ...dotSeaMeta, group: 'components', height: 328 },
  { ...datePickerMeta, group: 'components', height: 240 },
  { ...glowBorderMeta, group: 'components', height: 328 },
  { ...createMenuMeta, group: 'components', height: 240 },
  { ...oneTimeCodeMeta, group: 'components', height: 264 },
  { ...assigneePickerMeta, group: 'components', height: 240 },
  { ...pixelSwapMeta, group: 'components', height: 328 },
  { ...slideToConfirmMeta, group: 'components', height: 264 },
  { ...inlineEditMeta, group: 'components', height: 240 },
  { ...marqueeMeta, group: 'components', height: 240 },
  { ...timeScrubberMeta, group: 'components', height: 264 },
  { ...lightCurtainMeta, group: 'components', height: 328 },
  { ...weightWaveMeta, group: 'components', height: 240 },
  { ...progressTrackerMeta, group: 'components', height: 264 },
  { ...wordFlipMeta, group: 'components', height: 240 },
  { ...coverFlowMeta, group: 'components', height: 360 },
  { ...tagPickerMeta, group: 'components', height: 264 },
  { ...contourMapMeta, group: 'components', height: 328 },
  { ...toggleMeta, group: 'components', height: 264 },
  { ...liquidTabsMeta, group: 'components', height: 264 },
  { ...deleteButtonMeta, group: 'components', height: 264 },
  { ...avatarGroupMeta, group: 'components', height: 240 },
  { ...likeButtonMeta, group: 'components', height: 240 },
  { ...starRatingMeta, group: 'components', height: 264 },
  { ...announcementBarMeta, group: 'components', height: 360 },
  { ...huddleMeta, group: 'blocks', height: 328 },
  { ...cardStackMeta, group: 'blocks', height: 464 },
  { ...taskBoardMeta, group: 'blocks', height: 392 },
  { ...expandableListMeta, group: 'blocks', height: 408 },
  { ...voiceNoteMeta, group: 'blocks', height: 264 },
  { ...loadingCardMeta, group: 'blocks', height: 408 },
  { ...imageCompareMeta, group: 'blocks', height: 456 },
  { ...featureTourMeta, group: 'blocks', height: 320 },
  { ...usageMeterMeta, group: 'blocks', height: 408 },
  { ...discountFieldMeta, group: 'blocks', height: 376 },
  { ...treeTableMeta, group: 'blocks', height: 408 },
  { ...signaturePadMeta, group: 'blocks', height: 352 },
  { ...checklistMeta, group: 'blocks', height: 408 },
  { ...toastMeta, group: 'blocks', height: 320 },
  { ...commandMenuMeta, group: 'blocks', height: 464 },
  { ...areaChartMeta, group: 'blocks', height: 408 },
  { ...dataTableMeta, group: 'blocks', height: 456 },
  { ...pinNotesMeta, group: 'blocks', height: 472 },
  { ...colorLoupeMeta, group: 'blocks', height: 472 },
  { ...typeLensMeta, group: 'blocks', height: 472 },
  { ...agentCrewMeta, group: 'blocks', height: 440 },
  { ...voiceFieldMeta, group: 'blocks', height: 360 },
  { ...agentBrowserMeta, group: 'blocks', height: 440 },
  { ...agentThinkingMeta, group: 'blocks', height: 400 },
  { ...agentCheckpointsMeta, group: 'blocks', height: 440 },
  { ...modelPickerMeta, group: 'blocks', height: 408 },
  { ...agentEvalsMeta, group: 'blocks', height: 488 },
  { ...agentApprovalMeta, group: 'blocks', height: 408 },
  { ...agentComposerMeta, group: 'blocks', height: 408 },
  { ...agentFleetMeta, group: 'blocks', height: 408 },
  { ...agentDiffMeta, group: 'blocks', height: 408 },
  { ...citedAnswerMeta, group: 'blocks', height: 408 },
  { ...agentContextMeta, group: 'blocks', height: 408 },
  { ...agentMemoryMeta, group: 'blocks', height: 408 },
  { ...agentBudgetMeta, group: 'blocks', height: 408 },
  { ...agentMapMeta, group: 'blocks', height: 488 },
  { ...agentConnectionsMeta, group: 'blocks', height: 488 },
  { ...liveRunsMeta, group: 'blocks', height: 440 },
  { ...agentPlanMeta, group: 'blocks', height: 408 },
  { ...agentToolCallMeta, group: 'blocks', height: 408 },
  { ...agentTaskMeta, group: 'blocks', height: 408 },
  { ...agentTraceMeta, group: 'blocks', height: 328 },
  { ...paperPlaneMeta, group: 'blocks', height: 376 },
  { ...musicCardMeta, group: 'blocks', height: 408 },
  { ...shareDropsMeta, group: 'blocks', height: 376 },
  { ...notificationPileMeta, group: 'blocks', height: 440 },
  { ...eventCalendarMeta, group: 'blocks', height: 464 },
  { ...cohortChartMeta, group: 'blocks', height: 520 },
  { ...contextMenuMeta, group: 'components', height: 328 },
  { ...sankeyChartMeta, group: 'blocks', height: 456 },
  { ...questionCardsMeta, group: 'blocks', height: 440 },
  { ...securityCheckMeta, group: 'blocks', height: 488 },
  { ...pausePlanMeta, group: 'blocks', height: 440 },
  { ...bentoGridMeta, group: 'blocks', height: 440 },
  { ...pricingCardsMeta, group: 'blocks', height: 520 },
  { ...testimonialWallMeta, group: 'blocks', height: 440 },
  { ...comparisonTableMeta, group: 'blocks', height: 488 },
  { ...timelineMeta, group: 'blocks', height: 440 },
  { ...particleCountdownMeta, group: 'blocks', height: 328 },
  { ...weatherCardMeta, group: 'blocks', height: 488 },
  ...widgets,
] as const;

export const showcaseItems = listed.map((item) => ({ ...item, ...topicOf(item.slug) }));
