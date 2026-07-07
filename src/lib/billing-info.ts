/**
 * Coordonnées de facturation WeeAds (émetteur des factures de dépôt).
 * Surchargables par variables d'environnement pour éviter tout redéploiement
 * en cas de changement administratif.
 */
export const BILLING = {
  name: process.env.BILLING_NAME || 'WeeAds — Adrien LAINE',
  address: process.env.BILLING_ADDRESS || '44 rue Linard, 08170 Fromelennes, France',
  siren: process.env.BILLING_SIREN || '',
  vatNote: process.env.BILLING_VAT_NOTE || 'TVA non applicable, art. 293 B du CGI',
  email: process.env.BILLING_EMAIL || 'support@weeads.com',
  site: 'https://adnow-production.up.railway.app',
}
