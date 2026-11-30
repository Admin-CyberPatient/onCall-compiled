// Saves a file the Admin made (a rotation's JSON, cases.json). In the published prototype the claude.ai viewer blocks
// plain downloads, so it asks the viewer through the `downloads` capability (declared when publishing); anywhere else
// (the dev server, a saved copy) it uses an ordinary browser download.
type Downloads = { save: (r: { filename: string; data: string }) => Promise<{ status: 'saved' | 'delivered' }> }
type ClaudeUse = { use: (name: 'downloads') => Promise<Downloads | null> }

/** 'saved', 'declined' (the viewer said no), or an error sentence to show. */
export type SaveOutcome = 'saved' | 'declined' | string

function browserDownload(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  Object.assign(document.createElement('a'), { href: url, download: filename }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function saveFile(filename: string, text: string): Promise<SaveOutcome> {
  const claude = (window as unknown as { claude?: ClaudeUse }).claude
  const downloads = claude?.use ? await claude.use('downloads').catch(() => null) : null
  if (!downloads) { browserDownload(filename, text); return 'saved' }
  try {
    await downloads.save({ filename, data: text })
    return 'saved'
  } catch (e) {
    const code = (e as { code?: string })?.code
    if (code === 'declined') return 'declined'
    if (code === 'rate_limited') return 'A save is already waiting for you. Answer it, then try again.'
    return 'This view can’t save files. Use Copy JSON instead.'
  }
}
