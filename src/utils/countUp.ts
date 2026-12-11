// Scales the leading number of a figure by t (0..1), keeping its decimals. Text without one is returned as is.
export function countUpText(value: string, t: number): string {
  return value.replace(/^\d+(?:\.(\d+))?/, (num: string, decimals?: string) => (Number(num) * t).toFixed(decimals?.length ?? 0))
}
