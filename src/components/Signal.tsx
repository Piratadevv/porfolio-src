import { useEffect, useRef } from 'react'

export type Point = [number, number]

// Lock the motion to the same coordinate space as the static SVG. Only the
// small dots move. Each straight section gets time proportional to its length.
export default function Signal({
  points,
  width,
  height,
  delay,
}: {
  points: Point[]
  width: number
  height: number
  delay: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const distances = [0]
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i],
        [x0, y0] = points[i - 1]
      distances.push(distances[i - 1] + Math.hypot(x - x0, y - y0))
    }
    const animation = ref.current!.animate(
      points.map(([x, y], i) => ({
        transform: `translate3d(${(x / width) * 100}cqw,${(y / height) * 100}cqh,0)`,
        offset: distances[i] / distances[points.length - 1],
      })),
      { duration: 7000, delay: -delay, iterations: Infinity },
    )
    return () => animation.cancel()
  }, [delay, height, points, width])
  return <span ref={ref} />
}
