type Phone = { share?: (data: { title: string; url: string }) => Promise<void>; clipboard?: { writeText: (text: string) => Promise<void> } }

/** Hands a link to the phone's share sheet, or copies it where there is none. */
export async function shareLink(title: string, url: string, phone: Phone = navigator): Promise<'sent' | 'copied' | 'cancelled' | 'failed'> {
  try {
    if (phone.share) { await phone.share({ title, url }); return 'sent' }
    await phone.clipboard!.writeText(url)
    return 'copied'
  } catch (e) {
    return (e as Error).name === 'AbortError' ? 'cancelled' : 'failed'
  }
}
