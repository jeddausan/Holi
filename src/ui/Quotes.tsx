import { useEffect, useRef, useState } from 'react'
import { nextQuote, type Post } from '../lib/wall'

const EVERY = 3000
const LANES = [2, 34, 14, 28, 6] // percent from the left, so neighbours do not stack

/** The wall's messages, drifting down one after another and fading out. */
export function Quotes({ posts }: { posts: Post[] }) {
  const [falling, setFalling] = useState<{ key: number; id: number }[]>([])
  const latest = useRef(posts)
  latest.current = posts
  useEffect(() => {
    const seen = new Map<number, number>()
    let key = 0
    const drop = () => {
      const next = nextQuote(latest.current, seen)
      if (!next) return
      const one = { key: key++, id: next.id }
      // with only a few messages, wait for the same one to finish falling
      setFalling(now => (now.some(q => q.id === one.id) ? now : [...now, one]))
    }
    drop()
    const timer = setInterval(drop, EVERY)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="quotes" aria-label="Messages from the party wall">
      {falling.map(q => {
        const post = posts.find(p => p.id === q.id) // a deleted message goes at once
        return post && (
          <p key={q.key} onAnimationEnd={() => setFalling(now => now.filter(x => x.key !== q.key))} style={{ left: `${LANES[q.key % LANES.length]}%` }}><b>{post.name}:</b> “{post.text}”</p>
        )
      })}
    </div>
  )
}
