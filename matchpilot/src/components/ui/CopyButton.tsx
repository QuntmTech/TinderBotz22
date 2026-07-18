import { useState } from 'react'

export function CopyButton({
  text,
  label = 'Copy',
  className = '',
}: {
  text: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked — non-fatal */
    }
  }

  return (
    <button type="button" onClick={copy} className={`btn btn-secondary ${className}`}>
      {copied ? '✓ Copied' : label}
    </button>
  )
}
