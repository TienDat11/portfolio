// Pure numeric helpers with no project context.
export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))
