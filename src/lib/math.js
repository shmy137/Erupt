export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const lerp = (from, to, amount) => from + (to - from) * amount

export const easeOut = (value) => 1 - (1 - value) ** 3

export const easeInOut = (value) =>
  value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2
