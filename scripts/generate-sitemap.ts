/**
 * Genera sitemap.xml includendo opere, mostre, video e progetti pubblicati.
 * Esegui con: npx tsx scripts/generate-sitemap.ts
 */

import { getArtworksByDiscipline } from "../src/lib/artworkData";
import { criticisms, otherProjects } from "../src/lib/archiveData";
import { writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));

const BASE = "https://www.massimodistefano.com";

const staticPages = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/bio", priority: "0.8", changefreq: "monthly" },
  { path: "/painting", priority: "0.9", changefreq: "weekly" },
  { path: "/photography", priority: "0.9", changefreq: "weekly" },
  { path: "/digital-art", priority: "0.9", changefreq: "weekly" },
  { path: "/t-shirt", priority: "0.9", changefreq: "weekly" },
  { path: "/archive", priority: "0.7", changefreq: "monthly" },
  { path: "/archive/mostre", priority: "0.6", changefreq: "monthly" },
  { path: "/archive/mostre/percorso-espositivo", priority: "0.7", changefreq: "monthly" },
  { path: "/archive/video", priority: "0.6", changefreq: "monthly" },
  { path: "/archive/download", priority: "0.6", changefreq: "monthly" },
  { path: "/archive/critiche", priority: "0.7", changefreq: "monthly" },
  { path: "/archive/progetti", priority: "0.6", changefreq: "monthly" },
  { path: "/contact", priority: "0.6", changefreq: "monthly" },
  { path: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/cookie-policy", priority: "0.3", changefreq: "yearly" },
  { path: "/condizioni-vendita", priority: "0.4", changefreq: "monthly" },
];

const disciplines = ["painting", "photography", "digital-art", "t-shirt"];

const artworkUrls = disciplines.flatMap((d) =>
  getArtworksByDiscipline(d)
    .filter((a) => a.published)
    .map((a) => ({ path: `/${d}/${a.id}`, priority: "0.6", changefreq: "monthly" }))
);

const archiveUrls = [
  ...criticisms.filter((c) => c.published).map((c) => ({
    path: `/archive/critiche/${c.slug}`,
    priority: "0.5",
    changefreq: "monthly",
  })),
  ...otherProjects.filter((p) => p.published).map((p) => ({
    path: `/archive/progetti/${p.slug}`,
    priority: "0.5",
    changefreq: "monthly",
  })),
];

const italianUrls = [...staticPages, ...artworkUrls, ...archiveUrls];

// Versione inglese: stessi indirizzi con prefisso /en, in coda a quelli italiani (che restano invariati)
const englishUrls = italianUrls.map((u) => ({ ...u, path: u.path === "/" ? "/en" : `/en${u.path}` }));

const allUrls = [...italianUrls, ...englishUrls];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) =>
      `  <url><loc>${BASE}${u.path}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
  )
  .join("\n")}
</urlset>
`;

const outPath = resolve(HERE, "../public/sitemap.xml");
writeFileSync(outPath, xml, "utf-8");
console.log(`✅ Sitemap generata con ${allUrls.length} URL → public/sitemap.xml`);
console.log(`   • ${italianUrls.length} indirizzi italiani + ${englishUrls.length} inglesi (/en)`);
console.log(`   • ${staticPages.length} pagine statiche`);
console.log(`   • ${artworkUrls.length} opere pubblicate`);
console.log(`   • ${archiveUrls.length} elementi archive pubblicati`);
