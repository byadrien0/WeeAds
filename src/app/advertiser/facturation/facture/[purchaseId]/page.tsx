import { notFound } from 'next/navigation'
import { requireUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { formatCents } from '@/lib/money'
import { BILLING } from '@/lib/billing-info'
import { PrintButton } from '@/components/advertiser/PrintButton'

/**
 * Facture imprimable d'un dépôt de crédit publicitaire.
 * « Télécharger en PDF » = impression navigateur (Ctrl+P → PDF), sans
 * dépendance serveur. Numérotation : ADN-{année}-{8 premiers du cuid}.
 */
export default async function InvoicePage({ params }: { params: { purchaseId: string } }) {
  const user = await requireUser()
  const purchase = await prisma.purchase.findUnique({
    where: { id: params.purchaseId },
    include: { advertiser: { select: { name: true, email: true } } },
  })

  if (!purchase || purchase.advertiserId !== user.id || purchase.status !== 'PAID') notFound()

  const number = `ADN-${purchase.createdAt.getFullYear()}-${purchase.id.slice(-8).toUpperCase()}`
  const date = purchase.updatedAt.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <a href="/advertiser/facturation" className="btn btn-ghost">← Facturation</a>
        <PrintButton />
      </div>

      <div className="panel p-10 print:border-0 print:p-0 print:shadow-none">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-display text-2xl font-bold">WeeAds</div>
            <p className="mt-1 text-xs text-muted">
              {BILLING.name}
              <br />
              {BILLING.address}
              {BILLING.siren && (
                <>
                  <br />
                  SIREN : {BILLING.siren}
                </>
              )}
              <br />
              {BILLING.email} · {BILLING.site}
            </p>
          </div>
          <div className="text-right">
            <div className="section-title text-lg">Facture</div>
            <p className="mt-1 text-xs text-muted">
              N° {number}
              <br />
              Date : {date}
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-control border border-[var(--border)] p-4 text-sm">
          <div className="text-xs font-bold uppercase tracking-wide text-subtle">Facturé à</div>
          <p className="mt-1">
            {purchase.advertiser.name}
            <br />
            <span className="text-muted">{purchase.advertiser.email}</span>
          </p>
        </div>

        <table className="mt-8 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wide text-subtle">
              <th className="pb-2">Description</th>
              <th className="pb-2 text-right">Montant</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--border)]">
              <td className="py-4">
                Crédit publicitaire WeeAds — dépôt prépayé
                <div className="text-xs text-subtle">Réglé par carte via Stripe · Réf. {purchase.stripePaymentIntentId ?? purchase.id}</div>
              </td>
              <td className="py-4 text-right font-semibold">{formatCents(purchase.amountCents)}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td className="pt-4 text-right font-bold">Total</td>
              <td className="pt-4 text-right font-display text-lg font-bold">{formatCents(purchase.amountCents)}</td>
            </tr>
          </tfoot>
        </table>

        <p className="mt-8 text-xs text-subtle">
          {BILLING.vatNote}. Facture acquittée — le crédit est utilisable immédiatement pour financer des
          campagnes sur weeads.com et n&apos;expire pas.
        </p>
      </div>
    </div>
  )
}
