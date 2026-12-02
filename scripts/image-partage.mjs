// Génère les images de partage (Open Graph, 1200 × 630) : public/partage-fr.png et public/partage-en.png.
// À relancer seulement si le nom du site ou l'accroche changent : node scripts/image-partage.mjs
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const textes = {
  fr: { nom: 'Quantique pour tous', accroche: 'La physique quantique expliquée simplement', bas: 'Encyclopédie illustrée · FR / EN' },
  en: { nom: 'Quantum for Everyone', accroche: 'Quantum physics explained simply', bas: 'Illustrated encyclopedia · EN / FR' },
};

// Particules discrètes, positions fixes (pseudo-aléatoire reproductible).
let graine = 7;
const alea = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
const particules = Array.from({ length: 70 }, () => {
  const x = (alea() * 1200).toFixed(0), y = (alea() * 630).toFixed(0), r = (0.6 + alea() * 1.8).toFixed(1), o = (0.15 + alea() * 0.5).toFixed(2);
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfe0ff" opacity="${o}"/>`;
}).join('');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
for (const [lang, t] of Object.entries(textes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><radialGradient id="g" cx="50%" cy="-10%" r="90%"><stop offset="0" stop-color="#142046"/><stop offset="0.6" stop-color="#070b18"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  ${particules}
  <g transform="translate(1030,315) scale(0.85)">
    <circle r="150" fill="none" stroke="#cfe0ff" stroke-opacity=".25" stroke-dasharray="6 9" stroke-width="3"/>
    <circle r="95" fill="none" stroke="#cfe0ff" stroke-opacity=".18" stroke-width="3"/>
    <ellipse rx="150" ry="52" fill="none" stroke="#f2b84b" stroke-opacity=".55" stroke-width="3" transform="rotate(-30)"/>
    <ellipse rx="150" ry="52" fill="none" stroke="#7fa6ff" stroke-opacity=".55" stroke-width="3" transform="rotate(30)"/>
    <circle r="22" fill="#cfe0ff"/>
    <circle cx="130" cy="-75" r="9" fill="#f2b84b"/>
    <circle cx="-130" cy="-75" r="9" fill="#7fa6ff"/>
  </g>
  <text x="80" y="270" font-family="Atkinson Hyperlegible, Segoe UI, Arial, sans-serif" font-size="66" font-weight="700" fill="#ffffff">${esc(t.nom)}</text>
  <text x="80" y="345" font-family="Atkinson Hyperlegible, Segoe UI, Arial, sans-serif" font-size="38" fill="#cfe0ff">${esc(t.accroche)}</text>
  <text x="80" y="540" font-family="Atkinson Hyperlegible, Segoe UI, Arial, sans-serif" font-size="26" fill="#b4b9c4">${esc(t.bas)}</text>
</svg>`;
  const sortie = fileURLToPath(new URL(`../public/partage-${lang}.png`, import.meta.url));
  await sharp(Buffer.from(svg)).png().toFile(sortie);
  console.log('écrit', sortie);
}
