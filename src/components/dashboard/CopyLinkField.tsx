'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

export function CopyLinkField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)

  return (
    <div className="flex items-center gap-2">
      <input readOnly className="input font-mono text-xs" value={value} onFocus={(e) => e.target.select()} />
      <button
        className="btn btn-secondary shrink-0"
        onClick={() => {
          navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
    </div>
  )
}
