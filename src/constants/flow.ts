// Flow figure geometry, label placement and colours. FLOW_PACKET_FILL is the documented
// off-token exception for the animated SVG (docs/CODING_RULES.md, R1 exceptions).
export const FLOW_METRICS = {
  horizontal: { w: 168, h: 64, gapX: 56, gapY: 52, pad: 16 },
  vertical: { w: 140, h: 64, gapX: 30, gapY: 30, pad: 12 },
} as const

export const FLOW_MIN_CURVE_PX = 24
// Stacked (phone) layout: a box counts as skipped past this many box heights, and the loop bulges this far.
export const FLOW_SKIP_BOX_RATIO = 2
export const FLOW_LOOP_OUT_PX = 30
export const FLOW_PACKET_RADIUS_PX = 6
export const FLOW_BOX_RADIUS_PX = 10
export const FLOW_STEP_LABEL_OFFSET = { x: 12, y: 16 } as const
export const FLOW_STEP_PAD_LENGTH = 2
export const PERCENT = 100
export const FLOW_TIP_EDGE_PX = 120
export const FLOW_TIP_GAP_PX = 10
export const FLOW_TIP_ABOVE_RATIO = 0.4
export const FLOW_NARROW_MAX_WIDTH_PX = 380
export const FLOW_LABEL_Y_RATIO = { withSub: 0.44, withoutSub: 0.56, sub: 0.8 } as const
export const FLOW_PACKET_FILL = ['#00e5ff', '#f59e0b'] as const
export const FLOW_HINT_TEXT = 'Hover, focus or tap a stage for detail.'
export const FLOW_CAPTION_LABEL = 'Simplified architecture'
