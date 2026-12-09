import React from "react";
import { Link } from "react-router-dom";
import LegalLayout from "@/pages/legal/LegalLayout";
import { LEGAL } from "@/pages/legal/legalInfo";

// Genel bir şablon olarak hazırlanmıştır; yayından önce bir hukukçunun gözden geçirmesi önerilir.
const KullanimKosullari = () => (
  <LegalLayout
    path="/kullanim-kosullari"
    title="Kullanım Koşulları"
    description="blurryajans.com web sitesinin kullanım koşulları."
  >
    <p>
      Bu metin, {LEGAL.domain} web sitesinin (“Site”) kullanımına ilişkin koşulları düzenler. Site,{" "}
      {LEGAL.controller} (“{LEGAL.brand}”) tarafından işletilmektedir. Siteyi ziyaret eden veya kullanan herkes bu
      koşulları kabul etmiş sayılır. Koşulları kabul etmiyorsanız lütfen Siteyi kullanmayınız.
    </p>

    <h2>1. Sitenin Amacı</h2>
    <p>
      Site; {LEGAL.brand}'ın fotoğraf ve video çekim hizmetlerini tanıtmak, örnek çalışmalarını sergilemek ve
      ziyaretçilerin çekim talebi ile soru iletebilmesini sağlamak amacıyla bilgilendirme niteliğinde yayınlanmaktadır.
      Sitede yer alan bilgiler bir teklif veya sözleşme niteliği taşımaz; hizmetlerin kapsamı, ücreti ve teslim koşulları
      taraflar arasında ayrıca yapılacak yazılı anlaşmayla belirlenir.
    </p>

    <h2>2. Fikri Mülkiyet ve Görsellerin Kullanımı</h2>
    <ul>
      <li>
        Sitedeki tüm fotoğraf, video, logo, metin ve tasarımlar {LEGAL.brand}'a veya izin alınarak kullanılan hak
        sahiplerine aittir ve 5846 sayılı Fikir ve Sanat Eserleri Kanunu kapsamında korunmaktadır.
      </li>
      <li>
        Bu içerikler yazılı izin alınmadan kopyalanamaz, çoğaltılamaz, değiştirilemez, ticari amaçla kullanılamaz,
        yapay zekâ eğitiminde kullanılamaz ve başka mecralarda yayınlanamaz.
      </li>
      <li>
        Sosyal medyada paylaşım yapmak isteyenler, kaynak olarak {LEGAL.brand} ve {LEGAL.domain} adresini belirterek
        bağlantı vermek suretiyle paylaşım yapabilir; görselin kendisinin indirilip yeniden yüklenmesi izne tabidir.
      </li>
      <li>
        Portfolyoda yer alan kişilerin görüntüleri, ilgili kişilerin izniyle yayınlanmaktadır. Görüntünüzün
        kaldırılmasını talep ediyorsanız <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> adresine veya{" "}
        <a href={LEGAL.phoneHref}>{LEGAL.phone}</a> numarasına başvurabilirsiniz; talebiniz en kısa sürede
        değerlendirilir.
      </li>
    </ul>

    <h2>3. Kullanıcının Yükümlülükleri</h2>
    <p>Siteyi kullanırken aşağıdaki davranışlarda bulunmamayı kabul edersiniz:</p>
    <ul>
      <li>İletişim formu aracılığıyla gerçeğe aykırı, başkasına ait veya hukuka aykırı bilgi göndermek,</li>
      <li>Toplu, otomatik veya reklam amaçlı ileti (spam) göndermek,</li>
      <li>Sitenin işleyişini bozmaya, güvenliğini aşmaya veya yönetim paneline yetkisiz erişmeye çalışmak,</li>
      <li>Sitedeki içerikleri otomatik araçlarla (bot, kazıyıcı vb.) toplu olarak indirmek.</li>
    </ul>

    <h2>4. Sorumluluğun Sınırlandırılması</h2>
    <p>
      {LEGAL.brand}, Sitedeki bilgilerin doğru ve güncel olması için özen gösterir; ancak bilgilerin eksiksiz veya hatasız
      olduğunu garanti etmez. Sitenin kesintisiz veya hatasız çalışacağı taahhüt edilmez. Bakım, güncelleme veya teknik
      arızalar nedeniyle Siteye erişim geçici olarak durdurulabilir. Sitenin kullanımından doğabilecek dolaylı
      zararlardan, kanunen izin verilen ölçüde, {LEGAL.brand} sorumlu tutulamaz.
    </p>

    <h2>5. Üçüncü Taraf Bağlantıları ve İçerikler</h2>
    <p>
      Sitede Instagram, WhatsApp ve Google Haritalar gibi üçüncü taraf hizmetlerine bağlantılar veya gömülü içerikler yer
      alabilir. Bu hizmetlerin içeriğinden ve gizlilik uygulamalarından ilgili sağlayıcılar sorumludur. Gömülü içerikler
      yalnızca onayınızla yüklenir; ayrıntılar için <Link to="/cerez-politikasi">Çerez Politikası</Link>.
    </p>

    <h2>6. Kişisel Veriler</h2>
    <p>
      Site aracılığıyla paylaştığınız kişisel veriler <Link to="/kvkk-aydinlatma-metni">KVKK Aydınlatma Metni</Link> ve{" "}
      <Link to="/gizlilik-politikasi">Gizlilik Politikası</Link> kapsamında işlenir. Çerez tercihlerinizi sayfanın
      altındaki “Çerez Tercihleri” bağlantısından istediğiniz zaman değiştirebilirsiniz.
    </p>

    <h2>7. Değişiklikler</h2>
    <p>
      {LEGAL.brand}, bu koşulları önceden bildirimde bulunmaksızın güncelleyebilir. Güncel metin her zaman bu sayfada
      yayınlanır; sayfanın üstündeki “Son güncelleme” tarihi değişikliğin yürürlük tarihini gösterir.
    </p>

    <h2>8. Uygulanacak Hukuk ve Yetkili Mahkeme</h2>
    <p>
      Bu koşulların yorumlanmasında ve uygulanmasında Türkiye Cumhuriyeti hukuku uygulanır. Doğabilecek
      uyuşmazlıklarda Trabzon Mahkemeleri ve İcra Daireleri yetkilidir; tüketici sıfatıyla hareket eden kullanıcıların
      6502 sayılı Kanun'dan doğan hakları saklıdır.
    </p>

    <h2>9. İletişim</h2>
    <p>
      Sorularınız için: {LEGAL.address} · <a href={LEGAL.phoneHref}>{LEGAL.phone}</a> ·{" "}
      <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>. Hizmet sağlayıcı bilgileri için{" "}
      <Link to="/kunye">Künye</Link>.
    </p>
  </LegalLayout>
);

export default KullanimKosullari;
