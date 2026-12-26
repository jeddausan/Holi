import { expect, test } from 'vitest'
import { shareLink } from '../src/lib/share'

const URL_ = 'https://example.test/#card/AB'

test('the share sheet is used when the phone has one', async () => {
  const sent: unknown[] = []
  expect(await shareLink('Holi', URL_, { share: async d => { sent.push(d) } })).toBe('sent')
  expect(sent).toEqual([{ title: 'Holi', url: URL_ }])
})
test('otherwise the link is copied', async () => {
  let copied = ''
  expect(await shareLink('Holi', URL_, { clipboard: { writeText: async t => { copied = t } } })).toBe('copied')
  expect(copied).toBe(URL_)
})
test('closing the share sheet is not an error, anything else is', async () => {
  const stop = (name: string) => async () => { throw Object.assign(new Error(), { name }) }
  expect(await shareLink('Holi', URL_, { share: stop('AbortError') })).toBe('cancelled')
  expect(await shareLink('Holi', URL_, { share: stop('NotAllowedError') })).toBe('failed')
  expect(await shareLink('Holi', URL_, {})).toBe('failed')
})
