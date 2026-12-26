// The party wall's rules. The host's phone applies them; the others only ask.

export const HOST = 1
export const TEXT_MAX = 200
const MEMBERS_MAX = 50, POSTS_MAX = 200, GAP = 2000

export type Member = { id: number; name: string; online: boolean; removed?: boolean }
export type Post = { id: number; by: number; name: string; text: string; at: number }
export type Wall = { code: string; title?: string; members: Member[]; posts: Post[]; next: number }
export type WallAction = { type: 'post'; text: string } | { type: 'delete'; id: number } | { type: 'remove'; member: number }

const tidy = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max)
const member = (wall: Wall, id: number) => wall.members.find(m => m.id === id && !m.removed)

export function newWall(code: string, host: string, title = ''): Wall {
  const name = tidy(host, 20) || 'Host'
  return { code, title: tidy(title, 30) || `${name}’s wall`, members: [{ id: HOST, name, online: true }], posts: [], next: 1 }
}

export function join(wall: Wall, name: string): { wall: Wall; id: number } | string {
  if (wall.members.filter(m => !m.removed).length >= MEMBERS_MAX) return 'This wall is full.'
  const id = wall.members.length + 1
  return { id, wall: { ...wall, members: [...wall.members, { id, name: tidy(name, 20) || `Guest ${id}`, online: true }] } }
}

export const setMember = (wall: Wall, id: number, part: Partial<Pick<Member, 'name' | 'online'>>): Wall =>
  ({ ...wall, members: wall.members.map(m => (m.id === id ? { ...m, ...part, name: tidy(part.name ?? '', 20) || m.name } : m)) })

export function addPost(wall: Wall, by: number, text: string, at: number): Wall | string {
  const who = member(wall, by)
  if (!who) return 'You are not a member of this wall.'
  const said = tidy(text, TEXT_MAX)
  if (!said) return 'Type a message first.'
  const last = wall.posts.findLast(p => p.by === by)
  if (last && at - last.at < GAP) return 'Wait a moment, then post again.'
  return { ...wall, next: wall.next + 1, posts: [...wall.posts, { id: wall.next, by, name: who.name, text: said, at }].slice(-POSTS_MAX) }
}

export function deletePost(wall: Wall, who: number, id: number): Wall | string {
  const post = wall.posts.find(p => p.id === id)
  if (post && who !== HOST && (post.by !== who || !member(wall, who))) return 'Only the writer or the host can delete that.'
  return { ...wall, posts: wall.posts.filter(p => p.id !== id) }
}

export function removeMember(wall: Wall, who: number, id: number): Wall | string {
  if (who !== HOST) return 'Only the host can remove people.'
  if (id === HOST) return 'The host cannot be removed.'
  return { ...wall, members: wall.members.map(m => (m.id === id ? { ...m, removed: true, online: false } : m)) }
}

export function readAction(raw: unknown): WallAction | null {
  const a = raw as { type?: unknown; text?: unknown; id?: unknown; member?: unknown } | null
  if (a?.type === 'post' && typeof a.text === 'string') return { type: 'post', text: a.text }
  if (a?.type === 'delete' && Number.isInteger(a.id)) return { type: 'delete', id: a.id as number }
  if (a?.type === 'remove' && Number.isInteger(a.member)) return { type: 'remove', member: a.member as number }
  return null
}

/** A wall from storage or from the host, or null if it is not one. */
export function readWall(raw: unknown): Wall | null {
  const w = raw as Wall | null
  const fine = !!w && typeof w.code === 'string' && (w.title === undefined || typeof w.title === 'string') && Number.isInteger(w.next) && Array.isArray(w.members) && Array.isArray(w.posts)
    && w.members.every(m => Number.isInteger(m?.id) && typeof m.name === 'string')
    && w.posts.every(p => Number.isInteger(p?.id) && Number.isInteger(p.by) && typeof p.name === 'string' && typeof p.text === 'string' && Number.isFinite(p.at))
  return fine ? w : null
}

/** The next message to show: the one shown least, oldest first. `seen` counts the showings and is updated. */
export function nextQuote(posts: Post[], seen: Map<number, number>): Post | undefined {
  const times = (p: Post) => seen.get(p.id) ?? 0
  const next = posts.reduce<Post | undefined>((best, p) => (!best || times(p) < times(best) ? p : best), undefined)
  // a newcomer counts as up to date, so it is not repeated until the others have had their turn
  if (next) seen.set(next.id, times(next) ? times(next) + 1 : Math.max(1, ...posts.map(times)))
  return next
}

/** Every message as plain text, to keep after the wall is closed. */
export const keepsake = (wall: Wall) => [
  wall.title || 'Party wall',
  '',
  ...wall.posts.map(p => `${p.name} (${new Date(p.at).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}): ${p.text}`),
  '',
].join('\n')
