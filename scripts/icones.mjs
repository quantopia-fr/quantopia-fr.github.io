// Génère le logo et toutes les icônes du site à partir d'un seul dessin (atome : noyau + deux orbites dorée et bleue).
//   public/favicon.svg            icône vectorielle (navigateurs récents)
//   public/favicon.ico            16, 32 et 48 px (Google, Windows, anciens navigateurs)
//   public/apple-touch-icon.png   180 px (écran d'accueil iPhone / iPad)
//   public/icon-192.png, icon-512.png + site.webmanifest (Android, installation)
// À relancer seulement si le logo change : node scripts/icones.mjs
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';

const pub = (f) => new URL(`../public/${f}`, import.meta.url);

/** Le logo, dessiné sur une grille de 64. `fond` : carré arrondi sombre (icônes) ou transparent. */
export const logoSvg = ({ fond = true, marge = 0 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-marge} ${-marge} ${64 + 2 * marge} ${64 + 2 * marge}">
  ${fond ? '<rect width="64" height="64" rx="14" fill="#0d1428"/>' : ''}
  <g transform="translate(32 32)" fill="none" stroke-width="4" stroke-linecap="round">
    <ellipse rx="25" ry="9.5" stroke="#f2b84b" transform="rotate(-32)"/>
    <ellipse rx="25" ry="9.5" stroke="#7fa6ff" transform="rotate(32)"/>
  </g>
  <circle cx="32" cy="32" r="7" fill="#eaf1ff"/>
</svg>
`;

// Icône ICO contenant des images PNG (format accepté par tous les navigateurs depuis Windows Vista).
function ico(pngs) {
  const entete = Buffer.alloc(6);
  entete.writeUInt16LE(0, 0); entete.writeUInt16LE(1, 2); entete.writeUInt16LE(pngs.length, 4);
  let decalage = 6 + 16 * pngs.length;
  const repertoire = pngs.map(({ taille, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(taille >= 256 ? 0 : taille, 0); e.writeUInt8(taille >= 256 ? 0 : taille, 1);
    e.writeUInt8(0, 2); e.writeUInt8(0, 3); e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(decalage, 12);
    decalage += data.length;
    return e;
  });
  return Buffer.concat([entete, ...repertoire, ...pngs.map((p) => p.data)]);
}

const png = (svg, taille) => sharp(Buffer.from(svg), { density: 72 * (taille / 64) * 4 }).resize(taille, taille).png().toBuffer();

await writeFile(pub('favicon.svg'), logoSvg());
const icoPngs = await Promise.all([16, 32, 48].map(async (taille) => ({ taille, data: await png(logoSvg(), taille) })));
await writeFile(pub('favicon.ico'), ico(icoPngs));
// Écran d'accueil : fond plein (iOS remplit la transparence en noir) et un peu de marge autour du dessin.
await writeFile(pub('apple-touch-icon.png'), await png(logoSvg({ marge: 4 }), 180));
await writeFile(pub('icon-192.png'), await png(logoSvg(), 192));
await writeFile(pub('icon-512.png'), await png(logoSvg(), 512));
await writeFile(pub('site.webmanifest'), JSON.stringify({
  name: 'Quantopia',
  short_name: 'Quantopia',
  description: 'La physique quantique expliquée simplement · Quantum physics explained simply',
  start_url: '/',
  display: 'standalone',
  background_color: '#070b18',
  theme_color: '#070b18',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
}, null, 2) + '\n');
console.log('Icônes générées dans public/');
