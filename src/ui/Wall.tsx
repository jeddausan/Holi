import { useEffect, useRef, useState } from 'react'
import { cleanCode } from '../lib/bingo'
import type { Saved } from '../lib/store'
import { HOST, keepsake, TEXT_MAX } from '../lib/wall'
import { useAwake } from './hooks'
import { shareLink } from '../lib/share'
import { QrScreen } from './QrScreen'
import type { PartyWall } from './useWall'

type Props = { party: PartyWall; saved: Saved; save: (part: Partial<Saved>) => void; invite?: string }

export function Wall({ party, saved, save, invite }: Props) {
  const { wall, you, code, online, hosting, note } = party
  const [tab, setTab] = useState<'messages' | 'members'>('messages')
  const [text, setText] = useState('')
  const [qr, setQr] = useState(false)
  const [sent, setSent] = useState('')
  const [title, setTitle] = useState('')
  const [typed, setTyped] = useState('')
  useAwake() // a locked host phone would take the wall away from everyone
  const name = saved.name.trim()
  const link = `${location.href.split('#')[0]}#wall/${code}`
  // the box empties only once the message is on the wall, so a refused one is not lost
  const mine = wall?.posts.findLast(p => p.by === you)?.id
  const before = useRef(mine)
  useEffect(() => { if (mine !== before.current) { before.current = mine; setText('') } }, [mine])

  const other = !!invite && invite !== code
  const enter = (to: string) => {
    if (code && !confirm(hosting ? 'Joining closes your own wall. Continue?' : 'Leave your current wall and join this one?')) return
    party.join(to, name)
    location.hash = 'wall'
  }
  if (!code || other) return (
    <>
      <section className="card">
        <label htmlFor="w-name">Your name</label>
        <input id="w-name" maxLength={20} autoComplete="nickname" value={saved.name} onChange={e => save({ name: e.target.value })} />
      </section>
      {invite ? (
        <section className="card">
          <button className="main" disabled={!name} onClick={() => enter(invite)}>Join wall {invite}</button>
          {!name && <span>Type your name first.</span>}
          {note && <p role="status" className="bad">{note}</p>}
        </section>
      ) : (
        <>
          <section className="card">
            <label htmlFor="w-code">Join with a wall code</label>
            <input id="w-code" autoCapitalize="characters" autoComplete="off" value={typed} onChange={e => setTyped(cleanCode(e.target.value))} />
            <button className="main" disabled={!name || typed.length < 6} onClick={() => enter(typed)}>Join</button>
            {!name && <span>Type your name first.</span>}
            {note && <p role="status" className="bad">{note}</p>}
          </section>
          <section className="card">
            <label htmlFor="w-title">Name your wall</label>
            <input id="w-title" maxLength={30} value={title} onChange={e => setTitle(e.target.value)} />
            <button disabled={!name} onClick={() => party.create(name, title)}>Create a wall</button>
          </section>
        </>
      )}
    </>
  )

  const invitePeople = async () => {
    const how = await shareLink(`Join ${wall?.title || 'my party wall'} on Holi`, link)
    if (how === 'copied') setSent('Link copied.')
    if (how === 'failed') setSent(link)
  }
  const saveMessages = async () => {
    const file = new File([keepsake(wall!)], 'holi-party-wall.txt', { type: 'text/plain' })
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return }
      catch (e) { if ((e as Error).name === 'AbortError') return }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(file)
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const members = wall?.members.filter(m => !m.removed) ?? []
  const here = wall ? tab : 'messages'
  return (
    <>
      {note && <p className="card bad" role="status">{note}</p>}
      <section className="card">
        <strong className="wall-title">{wall?.title || 'Party wall'}</strong>
        <span>Code {code}</span>
        {hosting && (
          <div className="row2">
            <button className="main" onClick={invitePeople}>Send the link</button>
            <button onClick={() => setQr(true)}>QR code</button>
          </div>
        )}
        {sent && <span role="status">{sent}</span>}
      </section>
      {wall && (
        <div className="choices w-tabs" role="group" aria-label="Show">
          <button aria-pressed={here === 'messages'} onClick={() => setTab('messages')}>Messages ({wall.posts.length})</button>
          <button aria-pressed={here === 'members'} onClick={() => setTab('members')}>Members ({members.length})</button>
        </div>
      )}
      {here === 'messages' && (
        <section className="card">
          <label htmlFor="w-text">Your message</label>
          <textarea id="w-text" rows={3} maxLength={TEXT_MAX} value={text} onChange={e => setText(e.target.value)} />
          <button className="main" disabled={!online || !wall || !text.trim()} onClick={() => party.send({ type: 'post', text })}>Post</button>
        </section>
      )}
      {wall && here === 'messages' && [...wall.posts].reverse().map(p => (
        <section className="card post" key={p.id}>
          <strong>{p.by === you ? 'You' : p.name}</strong>
          <p>{p.text}</p>
          <small>{new Date(p.at).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</small>
          {(hosting || p.by === you) && <button disabled={!online} onClick={() => { if (confirm('Delete this message?')) party.send({ type: 'delete', id: p.id }) }}>Delete</button>}
        </section>
      ))}
      {here === 'members' && (
        <section className="card">
          {members.map(m => (
            <div className="member" key={m.id}>
              <span>{m.id === you ? `${m.name} (you)` : m.name}</span>
              <small>{m.id === HOST ? 'Host' : m.online ? '' : 'Away'}</small>
              {hosting && m.id !== HOST && <button onClick={() => { if (confirm(`Remove ${m.name} from the wall?`)) party.send({ type: 'remove', member: m.id }) }}>Remove</button>}
            </div>
          ))}
        </section>
      )}
      {here === 'messages' && !!wall?.posts.length && <button onClick={saveMessages}>Save the messages</button>}
      <button className="b-leave" onClick={() => { if (!wall || confirm(hosting ? 'Close the wall? All its messages will be deleted. Save them first if you want to keep them.' : 'Leave this wall?')) party.leave() }}>
        {hosting ? 'Close the wall' : wall ? 'Leave the wall' : 'Cancel'}
      </button>
      {qr && <QrScreen heading="Point your camera here to join" link={link} close={() => setQr(false)} />}
    </>
  )
}
