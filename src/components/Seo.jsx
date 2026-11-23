import React from "react";
import { Helmet } from "react-helmet-async";
import { PAGES, NOT_FOUND_PAGE, DEFAULT_OG_IMAGE, SITE_NAME, canonicalFor, faqSchema } from "@/seo/pages";

/**
 * Sayfa meta etiketleri (istemci tarafı geçişlerde document.title ve meta'ları günceller).
 * Veriler src/seo/pages.js'ten gelir; aynı veri build'de statik HTML'e de yazılır.
 */
const Seo = ({ path, notFound = false }) => {
  const page = notFound ? NOT_FOUND_PAGE : PAGES[path];
  if (!page) return null;
  const url = notFound ? null : canonicalFor(path);
  const image = page.ogImage || DEFAULT_OG_IMAGE;
  return (
    <Helmet prioritizeSeoTags>
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      {page.noindex ? <meta name="robots" content="noindex, follow" /> : <meta name="robots" content="index, follow, max-image-preview:large" />}
      {url && <link rel="canonical" href={url} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={page.ogType || "website"} />
      <meta property="og:title" content={page.title} />
      <meta property="og:description" content={page.description} />
      {url && <meta property="og:url" content={url} />}
      <meta property="og:image" content={image} />
      <meta name="twitter:title" content={page.title} />
      <meta name="twitter:description" content={page.description} />
      <meta name="twitter:image" content={image} />
      {page.faq && <script type="application/ld+json">{JSON.stringify(faqSchema(page.faq))}</script>}
    </Helmet>
  );
};

export default Seo;
