'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { useToast } from '@/components/Toast'

export function CopyLinkField({ value }: { value: string }) {
  const [copied, setCopied] = useState(false)
  const toast = useToast()

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast('Copié dans le presse-papier.', 'success')
      setTimeout(() => setCopied(false), 1500)
    } catch {
      toast('Impossible de copier — copie manuelle nécessaire.', 'error')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input readOnly className="input font-mono text-xs" value={value} onFocus={(e) => e.target.select()} />
      <button className="btn btn-secondary shrink-0" onClick={copy} aria-label="Copier">
        {copied ? <Check size={15} /> : <Copy size={15} />}
      </button>
    </div>
  )
}
