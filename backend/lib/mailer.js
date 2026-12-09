// İletişim formu bildirimi: her yeni mesaj, şirketin Gmail adresine e-posta olarak gönderilir.
// Gmail SMTP + "Uygulama şifresi" kullanılır (Gmail hesabında 2 adımlı doğrulama açık olmalıdır).
//
// backend/.env:
//   MAIL_USER=sirket@gmail.com          gönderen Gmail hesabı
//   MAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx  Google Hesabı → Güvenlik → Uygulama şifreleri
//   MAIL_TO=sirket@gmail.com            (isteğe bağlı) alıcı; boşsa MAIL_USER
//
// Değişkenler tanımlı değilse bildirim atlanır; mesaj yine veritabanına kaydedilir ve panelde görünür.
const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass: pass.replace(/\s+/g, '') },
    });
  }
  return transporter;
};

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Konu ve ad başlık satırlarına girer: satır sonları kaldırılır (başlık enjeksiyonu engellenir)
const oneLine = (s) => String(s).replace(/[\r\n]+/g, ' ').trim();

const isMailConfigured = () => Boolean(process.env.MAIL_USER && process.env.MAIL_APP_PASSWORD);

async function sendContactNotification({ name, email, content }) {
  const t = getTransporter();
  if (!t) return { skipped: true };

  const from = process.env.MAIL_USER;
  const to = process.env.MAIL_TO || from;
  const safeName = oneLine(name).slice(0, 100);
  const date = new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' });

  await t.sendMail({
    from: { name: 'Blurry Ajans Web Sitesi', address: from },
    to,
    // "Yanıtla" denince doğrudan müşteriye yazılır
    replyTo: { name: safeName, address: email },
    subject: `Yeni çekim talebi: ${safeName}`,
    text: [
      'blurryajans.com iletişim formundan yeni bir mesaj geldi.',
      '',
      `Ad Soyad : ${safeName}`,
      `E-posta  : ${email}`,
      `Tarih    : ${date}`,
      '',
      'Mesaj:',
      content,
      '',
      'Bu e-postayı yanıtladığınızda yanıtınız doğrudan müşteriye gider.',
      'Tüm mesajlar yönetim panelinde de saklanır: https://blurryajans.com/admin',
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;color:#1A1A1A">
        <h2 style="color:#8A6D2E;margin:0 0 12px">Yeni çekim talebi</h2>
        <p style="margin:0 0 16px;color:#555">blurryajans.com iletişim formundan yeni bir mesaj geldi.</p>
        <table style="border-collapse:collapse;margin-bottom:16px">
          <tr><td style="padding:4px 12px 4px 0;color:#777">Ad Soyad</td><td style="padding:4px 0"><b>${esc(safeName)}</b></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#777">E-posta</td><td style="padding:4px 0"><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#777">Tarih</td><td style="padding:4px 0">${esc(date)}</td></tr>
        </table>
        <div style="white-space:pre-wrap;background:#FAFAF8;border:1px solid #E5DCC5;border-radius:8px;padding:14px">${esc(content)}</div>
        <p style="font-size:12px;color:#777;margin-top:16px">
          Bu e-postayı yanıtladığınızda yanıtınız doğrudan müşteriye gider.
          Tüm mesajlar <a href="https://blurryajans.com/admin">yönetim panelinde</a> de saklanır.
        </p>
      </div>`,
  });
  return { sent: true };
}

module.exports = { sendContactNotification, isMailConfigured };
