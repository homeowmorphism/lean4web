import { useRef, useState } from 'react'

import { Popup } from '../navigation/Popup'
import { formatArgs } from '../store/url-converters'

/** Snapshot the code, without carrying over import URLs or session settings. */
export function embedHTML(project: string, code: string) {
  const src = new URL(window.location.origin)
  src.pathname = window.location.pathname
  src.search = '?mobile=true&wordWrap=true'
  src.hash = formatArgs({ project, code })

  // Let the browser escape the URL as an HTML attribute.
  const frame = document.createElement('iframe')
  frame.title = 'Lean 4 editor and InfoView'
  frame.src = src.href
  frame.loading = 'lazy'
  frame.referrerPolicy = 'no-referrer'
  frame.style.width = '100%'
  frame.style.border = '0'
  frame.height = '500'
  return frame.outerHTML
}

export default function EmbedPopup({
  html,
  handleClose,
}: {
  html: string
  handleClose: () => void
}) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [status, setStatus] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(html)
      setStatus('HTML copied.')
    } catch {
      field.current?.focus()
      field.current?.select()
      setStatus('Copy the selected HTML manually.')
    }
  }

  return (
    <Popup open handleClose={handleClose}>
      <h2>Embed Lean</h2>
      <p>
        Paste this HTML into a page to let readers edit and check a copy of your
        code. Anyone who can view the page can read the code.
      </p>
      <textarea
        aria-label="Embed HTML"
        className="embed-html"
        ref={field}
        readOnly
        value={html}
        onFocus={(event) => event.currentTarget.select()}
      />
      <button type="button" onClick={copy}>
        Copy HTML
      </button>
      <output>{status}</output>
    </Popup>
  )
}
