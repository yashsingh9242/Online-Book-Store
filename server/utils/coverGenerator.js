const fs = require('fs');
const path = require('path');

const COVER_THEMES = [
  { bg: '#13203A', bg2: '#0B1324', accent: '#D8B778', text: '#FAF7F2', sub: '#BAC6DA', badge: '#9E3E33' },
  { bg: '#F2EAE0', bg2: '#E4D8C7', accent: '#13203A', text: '#13203A', sub: '#6A5E52', badge: '#9E3E33' },
  { bg: '#7E2E26', bg2: '#551C16', accent: '#F2D9AE', text: '#FAF7F2', sub: '#E6C2BC', badge: '#C9A25D' },
  { bg: '#224136', bg2: '#152B23', accent: '#E4D1AC', text: '#FAF7F2', sub: '#B9CFC6', badge: '#C9A25D' },
  { bg: '#212733', bg2: '#141820', accent: '#DDA75F', text: '#FAF7F2', sub: '#B3BAC7', badge: '#9E3E33' },
  { bg: '#E6DACA', bg2: '#D5C3AE', accent: '#7E2E26', text: '#13203A', sub: '#5A6270', badge: '#13203A' },
];

const escapeXml = (str = '') =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const wrapTitle = (title, maxChars = 15) => {
  const words = String(title || '').split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
};

const MOTIFS = [
  (a) => `<circle cx="220" cy="405" r="56" fill="none" stroke="${a}" stroke-width="1.5" opacity="0.65"/><circle cx="220" cy="405" r="38" fill="${a}" opacity="0.14"/><circle cx="220" cy="405" r="14" fill="none" stroke="${a}" stroke-width="1.5"/><line x1="145" y1="405" x2="295" y2="405" stroke="${a}" stroke-width="1" opacity="0.5"/>`,
  (a) => `<path d="M160 445 L160 390 Q220 340 280 390 L280 445 Z" fill="${a}" opacity="0.14" stroke="${a}" stroke-width="1.5"/><path d="M180 445 L180 400 Q220 365 260 400 L260 445" fill="none" stroke="${a}" stroke-width="1.2" opacity="0.75"/>`,
  (a) => `<polygon points="220,348 272,405 220,462 168,405" fill="${a}" opacity="0.14" stroke="${a}" stroke-width="1.5"/><polygon points="220,368 254,405 220,442 186,405" fill="none" stroke="${a}" stroke-width="1.2" opacity="0.75"/>`,
  (a) => `<ellipse cx="220" cy="405" rx="64" ry="26" fill="none" stroke="${a}" stroke-width="1.4" transform="rotate(-22 220 405)"/><ellipse cx="220" cy="405" rx="64" ry="26" fill="none" stroke="${a}" stroke-width="1.4" transform="rotate(22 220 405)"/><circle cx="220" cy="405" r="10" fill="${a}" opacity="0.8"/>`,
];

const COVERS_DIR = path.join(__dirname, '..', 'uploads', 'covers');

/**
 * Generates an editorial collector-edition SVG cover in server/uploads/covers.
 */
const generateEditorialCover = (slug, title, authorName, categoryName, idx = 0, targetFilename = null) => {
  fs.mkdirSync(COVERS_DIR, { recursive: true });
  const theme = COVER_THEMES[idx % COVER_THEMES.length];
  const lines = wrapTitle(title, 14);
  const titleSvg = lines
    .map(
      (line, i) =>
        `<text x="54" y="${152 + i * 42}" font-family="Georgia, 'Times New Roman', serif" font-size="33" font-weight="bold" fill="${theme.text}">${escapeXml(line)}</text>`
    )
    .join('\n');

  const motif = MOTIFS[idx % MOTIFS.length](theme.accent);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="620" viewBox="0 0 440 620">
  <defs>
    <linearGradient id="bg_${idx}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bg}"/>
      <stop offset="100%" stop-color="${theme.bg2}"/>
    </linearGradient>
    <linearGradient id="spine_${idx}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.32"/>
      <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="440" height="620" fill="url(#bg_${idx})" />
  <rect x="0" y="0" width="22" height="620" fill="url(#spine_${idx})" />
  <line x1="22" y1="0" x2="22" y2="620" stroke="#000000" stroke-opacity="0.18" stroke-width="1" />
  <rect x="36" y="24" width="380" height="572" fill="none" stroke="${theme.accent}" stroke-width="1.4" opacity="0.6" />
  <rect x="44" y="32" width="364" height="556" fill="none" stroke="${theme.accent}" stroke-width="0.6" opacity="0.3" />
  <text x="54" y="74" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="3.5" fill="${theme.accent}">${escapeXml(String(categoryName || 'COLLECTION').toUpperCase())}</text>
  <line x1="54" y1="90" x2="145" y2="90" stroke="${theme.accent}" stroke-width="2" />
  ${titleSvg}
  ${motif}
  <line x1="54" y1="490" x2="386" y2="490" stroke="${theme.accent}" stroke-width="0.7" opacity="0.35" />
  <text x="54" y="524" font-family="sans-serif" font-size="16" font-weight="600" letter-spacing="0.4" fill="${theme.text}">${escapeXml(authorName || 'BookNest Press')}</text>
  <text x="54" y="550" font-family="Georgia, serif" font-size="11" letter-spacing="2.5" fill="${theme.sub}">BOOKNEST COLLECTOR EDITION</text>
</svg>`;

  const filename = targetFilename || `${slug}.svg`;
  fs.writeFileSync(path.join(COVERS_DIR, filename), svg, 'utf8');
  return `/uploads/covers/${filename}`;
};

/**
 * Ensures any book referencing /uploads/covers/*.svg has its SVG file on disk (useful after ephemeral restarts).
 */
const ensureBookCoversExist = async (BookModel) => {
  const books = await BookModel.find({ coverImage: /^\/uploads\/covers\/.*\.svg$/i })
    .populate('author', 'name')
    .populate('category', 'name')
    .sort({ createdAt: 1 });

  let restored = 0;
  books.forEach((book, idx) => {
    const filename = path.basename(book.coverImage);
    const fullPath = path.join(COVERS_DIR, filename);
    if (!fs.existsSync(fullPath)) {
      generateEditorialCover(
        book.slug,
        book.title,
        book.author?.name || 'BookNest Press',
        book.category?.name || 'Collection',
        idx,
        filename
      );
      restored += 1;
    }
  });

  if (restored > 0) {
    console.log(`Restored ${restored} editorial book cover(s) on disk.`);
  }
};

module.exports = {
  generateEditorialCover,
  ensureBookCoversExist,
};
