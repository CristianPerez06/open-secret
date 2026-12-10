import { moodTheme } from "@/lib/polls"

// Mouth curve per option, from a frown (1) to a wide smile (5); flat with no option.
const CURVE = [-14, -6, 0, 10, 18]

/** A drawn face in the option's colour; the neutral face with no option. */
export function MoodFace({ option, size = 64 }: { option: number | null; size?: number }) {
  const colour = option ? moodTheme(option).colour : "#FFFFFF"
  const c = option ? CURVE[option - 1] : 0
  const eyeY = option === 1 ? 42 : 40
  return (
    <svg className="face" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill={colour} stroke="#111" strokeWidth="5" />
      <ellipse cx="36" cy={eyeY} rx="5" ry={option === 5 ? 4 : 7} fill="#111" />
      <ellipse cx="64" cy={eyeY} rx="5" ry={option === 5 ? 4 : 7} fill="#111" />
      <path className="mouth" d={`M 32 ${66 - c / 3} Q 50 ${66 + c} 68 ${66 - c / 3}`}
        fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
