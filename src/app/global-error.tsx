'use client'

import { useEffect } from 'react'

// Filet de sécurité ultime : capture les erreurs du layout racine lui-même.
// Doit fournir ses propres balises <html>/<body>.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[global-error]', error.digest ?? '', error)
  }, [error])

  return (
    <html lang="fr">
      <body
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: '1rem',
          background: '#f7f9f8',
          color: '#06382c',
        }}
      >
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Service momentanément indisponible</h1>
        <p style={{ marginTop: '0.5rem', color: '#4b5563', maxWidth: 420 }}>
          Une erreur critique est survenue. Merci de réessayer dans quelques instants.
        </p>
        <button
          onClick={reset}
          style={{
            marginTop: '1rem',
            padding: '0.6rem 1.2rem',
            borderRadius: 10,
            border: 'none',
            background: '#06382c',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 600,
          }}
        >
          Réessayer
        </button>
      </body>
    </html>
  )
}
