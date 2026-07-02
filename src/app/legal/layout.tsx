import { SiteNav } from '@/components/marketing/SiteNav'
import { SiteFooter } from '@/components/marketing/SiteFooter'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className="shell py-16">
        <div className="mx-auto max-w-3xl">
          <article className="legal-prose">{children}</article>
        </div>
      </main>
      <SiteFooter />

      <style>{`
        .legal-prose h1 { font-family: var(--font-display); font-size: 34px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 8px; }
        .legal-prose .legal-updated { color: var(--text-subtle); font-size: 13px; margin-bottom: 40px; }
        .legal-prose h2 { font-family: var(--font-display); font-size: 20px; font-weight: 750; margin-top: 36px; margin-bottom: 12px; }
        .legal-prose h3 { font-size: 15px; font-weight: 700; margin-top: 22px; margin-bottom: 8px; }
        .legal-prose p { color: var(--text-muted); font-size: 14.5px; line-height: 1.75; margin-bottom: 14px; }
        .legal-prose ul { color: var(--text-muted); font-size: 14.5px; line-height: 1.75; margin-bottom: 14px; padding-left: 20px; list-style: disc; }
        .legal-prose li { margin-bottom: 6px; }
        .legal-prose strong { color: var(--text); font-weight: 650; }
        .legal-prose .placeholder { background: var(--warning-bg); border: 1px solid var(--warning-border); color: var(--warning-ink); padding: 1px 6px; border-radius: 6px; font-size: 13px; }
        .legal-prose a { color: var(--brand); text-decoration: underline; text-underline-offset: 2px; }
      `}</style>
    </>
  )
}
