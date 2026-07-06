import nodemailer from 'nodemailer'

/**
 * Envoi d'email transactionnel via SMTP. Si SMTP_HOST n'est pas configuré,
 * l'envoi est loggé et silencieusement ignoré (dev local).
 */
export async function sendMail(to: string, subject: string, html: string): Promise<boolean> {
  const host = process.env.SMTP_HOST
  if (!host) {
    console.warn(`[email] SMTP non configuré — email non envoyé à ${to} : ${subject}`)
    return false
  }

  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  })

  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'WeeAds <no-reply@weeads.com>',
    to,
    subject,
    html,
  })
  return true
}

/** Gabarit générique aux couleurs WeeAds (encre + menthe). */
export function brandedEmailHtml(title: string, bodyHtml: string, cta?: { label: string; url: string }): string {
  return `
  <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
    <div style="font-size:18px;font-weight:800;color:#0c110e;margin-bottom:16px">WeeAds</div>
    <h1 style="font-size:20px;color:#0c110e">${title}</h1>
    <div style="color:#59615c;font-size:14px;line-height:1.6">${bodyHtml}</div>
    ${
      cta
        ? `<a href="${cta.url}" style="display:inline-block;background:#0c110e;color:#ffffff;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;text-decoration:none;margin:20px 0 8px">${cta.label}</a>`
        : ''
    }
    <p style="color:#9aa39d;font-size:12px;margin-top:20px">WeeAds — la régie publicitaire des créateurs gaming · weeads.com</p>
  </div>`
}

export function verificationEmailHtml(verifyUrl: string): string {
  return `
  <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px">
    <h1 style="font-size:20px;color:#0c110e">Vérifie ton adresse email</h1>
    <p style="color:#59615c;font-size:14px;line-height:1.6">
      Clique sur le bouton ci-dessous pour confirmer ton adresse et débloquer les retraits
      et la création de campagnes sur WeeAds.
    </p>
    <a href="${verifyUrl}"
       style="display:inline-block;background:#0c110e;color:#ffffff;padding:12px 24px;border-radius:999px;font-size:14px;font-weight:600;text-decoration:none;margin:16px 0">
      Vérifier mon email
    </a>
    <p style="color:#9aa39d;font-size:12px">Ce lien expire dans 24 heures. Si tu n'es pas à l'origine de cette demande, ignore cet email.</p>
  </div>`
}
