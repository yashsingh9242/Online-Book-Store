require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Author = require('../models/Author');
const Publisher = require('../models/Publisher');
const Book = require('../models/Book');
const Coupon = require('../models/Coupon');
const Banner = require('../models/Banner');
const SiteSetting = require('../models/SiteSetting');
const Address = require('../models/Address');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const BorrowRecord = require('../models/BorrowRecord');
const BorrowRequest = require('../models/BorrowRequest');
const Reservation = require('../models/Reservation');
const Fine = require('../models/Fine');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { toSlug } = require('../utils/slugify');

const computeIsbn13 = (prefix12) => {
  const digits = String(prefix12).replace(/\D/g, '').slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits}${check}`;
};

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
  const words = title.split(' ');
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

const generateEditorialCover = (slug, title, authorName, categoryName, idx) => {
  const dir = path.join(__dirname, '..', 'uploads', 'covers');
  fs.mkdirSync(dir, { recursive: true });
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
  <text x="54" y="74" font-family="sans-serif" font-size="11" font-weight="700" letter-spacing="3.5" fill="${theme.accent}">${escapeXml(categoryName.toUpperCase())}</text>
  <line x1="54" y1="90" x2="145" y2="90" stroke="${theme.accent}" stroke-width="2" />
  ${titleSvg}
  ${motif}
  <line x1="54" y1="490" x2="386" y2="490" stroke="${theme.accent}" stroke-width="0.7" opacity="0.35" />
  <text x="54" y="524" font-family="sans-serif" font-size="16" font-weight="600" letter-spacing="0.4" fill="${theme.text}">${escapeXml(authorName)}</text>
  <text x="54" y="550" font-family="Georgia, serif" font-size="11" letter-spacing="2.5" fill="${theme.sub}">BOOKNEST COLLECTOR EDITION</text>
</svg>`;

  const filename = `${slug}.svg`;
  fs.writeFileSync(path.join(dir, filename), svg, 'utf8');
  return `/uploads/covers/${filename}`;
};

const seed = async () => {
  await connectDB();

  console.log('Clearing existing BookNest collections...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Author.deleteMany({}),
    Publisher.deleteMany({}),
    Book.deleteMany({}),
    Coupon.deleteMany({}),
    Banner.deleteMany({}),
    SiteSetting.deleteMany({}),
    Address.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    BorrowRecord.deleteMany({}),
    BorrowRequest.deleteMany({}),
    Reservation.deleteMany({}),
    Fine.deleteMany({}),
    Review.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  await SiteSetting.create({
    key: 'global',
    storeName: 'BookNest',
    tagline: 'Independent Bookstore & Lending Library',
    contactEmail: 'concierge@booknest.local',
    contactPhone: '+91 80 4120 8890',
    address: '42 Heritage Arcade, Church Street, Bengaluru 560001',
    currencySymbol: '₹',
    shippingFee: 60,
    freeShippingThreshold: 799,
    defaultBorrowDays: 14,
    finePerDay: 10,
    defaultMaxBorrowLimit: 4,
    reservationHoldHours: 48,
    enableCod: true,
    enableRazorpay: true,
  });

  const adminUser = await User.create({
    name: process.env.ADMIN_NAME || 'BookNest Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@booknest.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
    phone: '+91 98000 10001',
  });

  const librarianUser = await User.create({
    name: process.env.LIBRARIAN_NAME || 'Clara Vance (Head Librarian)',
    email: process.env.LIBRARIAN_EMAIL || 'librarian@booknest.com',
    password: process.env.LIBRARIAN_PASSWORD || 'Librarian@12345',
    role: 'librarian',
    phone: '+91 98000 10002',
  });

  const customer1 = await User.create({
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 98450 22110',
    libraryCardNumber: 'BN-2026-104210',
  });

  const customer2 = await User.create({
    name: 'Meera Iyer',
    email: 'meera@example.com',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 98450 33990',
    libraryCardNumber: 'BN-2026-104211',
  });

  await Address.create({
    user: customer1._id,
    fullName: 'Aarav Mehta',
    phone: '+91 98450 22110',
    line1: '18 Rest House Crescent, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    country: 'India',
    label: 'Home',
    isDefault: true,
  });

  const categories = await Category.insertMany([
    {
      name: 'Literary Fiction',
      slug: 'literary-fiction',
      description: 'Acclaimed contemporary novels and timeless character studies.',
      sortOrder: 1,
    },
    {
      name: 'History & Civilization',
      slug: 'history-civilization',
      description: 'Narrative histories, cultural chronicles, and archival essays.',
      sortOrder: 2,
    },
    {
      name: 'Science & Philosophy',
      slug: 'science-philosophy',
      description: 'Inquiry into physics, biology, logic, and human thought.',
      sortOrder: 3,
    },
    {
      name: 'Design & Architecture',
      slug: 'design-architecture',
      description: 'Monographs on typography, spatial craft, and visual culture.',
      sortOrder: 4,
    },
    {
      name: 'Technology & Craft',
      slug: 'technology-craft',
      description: 'Software architecture, systems thinking, and engineering mastery.',
      sortOrder: 5,
    },
    {
      name: 'Classics & Poetry',
      slug: 'classics-poetry',
      description: 'Essential clothbound editions and enduring verse.',
      sortOrder: 6,
    },
  ]);

  const authors = await Author.insertMany([
    {
      name: 'Kazuo Ishiguro',
      slug: 'kazuo-ishiguro',
      nationality: 'British-Japanese',
      bio: 'Nobel Prize-winning novelist celebrated for quiet precision and memory-haunted prose.',
    },
    {
      name: 'Jhumpa Lahiri',
      slug: 'jhumpa-lahiri',
      nationality: 'American',
      bio: 'Pulitzer Prize-winning author exploring belonging, diaspora, and translation.',
    },
    {
      name: 'Carlo Rovelli',
      slug: 'carlo-rovelli',
      nationality: 'Italian',
      bio: 'Theoretical physicist and luminous essayist on time and quantum gravity.',
    },
    {
      name: 'William Dalrymple',
      slug: 'william-dalrymple',
      nationality: 'Scottish',
      bio: 'Historian of South Asia and author of richly researched narrative histories.',
    },
    {
      name: 'Don Norman',
      slug: 'don-norman',
      nationality: 'American',
      bio: 'Cognitive scientist and pioneer of human-centered design.',
    },
    {
      name: 'Martin Kleppmann',
      slug: 'martin-kleppmann',
      nationality: 'German-British',
      bio: 'Distributed systems researcher and author on reliable data architecture.',
    },
    {
      name: 'Ocean Vuong',
      slug: 'ocean-vuong',
      nationality: 'Vietnamese-American',
      bio: 'Poet and novelist known for lyrical tenderness and historical resonance.',
    },
    {
      name: 'Mary Beard',
      slug: 'mary-beard',
      nationality: 'British',
      bio: 'Classicist and Cambridge professor bringing ancient Rome vividly to life.',
    },
  ]);

  const publishers = await Publisher.insertMany([
    {
      name: 'Faber & Faber',
      slug: 'faber-faber',
      country: 'United Kingdom',
      description: 'Independent London literary publisher founded in 1929.',
    },
    {
      name: 'Penguin Classics',
      slug: 'penguin-classics',
      country: 'United Kingdom',
      description: 'Global home of enduring literature and annotated editions.',
    },
    {
      name: 'MIT Press',
      slug: 'mit-press',
      country: 'United States',
      description: 'Academic publisher at the intersection of science, design, and computing.',
    },
    {
      name: 'Bloomsbury Publishing',
      slug: 'bloomsbury-publishing',
      country: 'United Kingdom',
      description: 'Independent international house for fiction, history, and essays.',
    },
    {
      name: "O'Reilly Media",
      slug: 'oreilly-media',
      country: 'United States',
      description: 'Technical and engineering literature for practitioners.',
    },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c]));
  const authMap = Object.fromEntries(authors.map((a) => [a.slug, a]));
  const pubMap = Object.fromEntries(publishers.map((p) => [p.slug, p]));

  const bookSeeds = [
    {
      title: 'The Remains of the Day',
      isbnPrefix: '978067973172',
      author: 'kazuo-ishiguro',
      publisher: 'faber-faber',
      category: 'literary-fiction',
      price: 540,
      discountPercent: 10,
      pages: 258,
      publicationDate: '1989-05-01',
      format: 'Paperback',
      storeStock: 24,
      libraryTotalCopies: 5,
      libraryBorrowedCopies: 1,
      shelfLocation: 'Aisle A · Shelf 2',
      salesCount: 142,
      borrowCount: 38,
      isFeatured: true,
      isBestSeller: true,
      description:
        'In the summer of 1956, Stevens, a long-serving English butler, embarks on a motoring trip through the West Country—and an unforgettable reckoning with dignity, loyalty, and unspoken love.',
    },
    {
      title: 'The Namesake',
      isbnPrefix: '978061848522',
      author: 'jhumpa-lahiri',
      publisher: 'penguin-classics',
      category: 'literary-fiction',
      price: 499,
      discountPercent: 0,
      pages: 291,
      publicationDate: '2003-09-01',
      format: 'Trade Paperback',
      storeStock: 18,
      libraryTotalCopies: 4,
      libraryBorrowedCopies: 4,
      shelfLocation: 'Aisle A · Shelf 4',
      salesCount: 98,
      borrowCount: 44,
      isFeatured: true,
      isTrending: true,
      description:
        'A deeply moving portrait of the Ganguli family across Calcutta and Cambridge, tracing how a single Russian surname binds two generations.',
    },
    {
      title: 'The Order of Time',
      isbnPrefix: '978073521610',
      author: 'carlo-rovelli',
      publisher: 'penguin-classics',
      category: 'science-philosophy',
      price: 620,
      discountPercent: 15,
      pages: 240,
      publicationDate: '2018-05-08',
      format: 'Hardcover',
      storeStock: 15,
      libraryTotalCopies: 3,
      libraryBorrowedCopies: 1,
      shelfLocation: 'Aisle C · Shelf 1',
      salesCount: 115,
      borrowCount: 29,
      isBestSeller: true,
      isSpecialOffer: true,
      description:
        'Carlo Rovelli unpacks the mystery of time—from thermodynamics to quantum loops—revealing why we remember the past and not the future.',
    },
    {
      title: 'The Anarchy',
      isbnPrefix: '978163557395',
      author: 'william-dalrymple',
      publisher: 'bloomsbury-publishing',
      category: 'history-civilization',
      price: 799,
      discountPercent: 12,
      pages: 576,
      publicationDate: '2019-09-10',
      format: 'Hardcover',
      storeStock: 20,
      libraryTotalCopies: 4,
      libraryBorrowedCopies: 1,
      shelfLocation: 'Aisle B · Shelf 3',
      salesCount: 164,
      borrowCount: 51,
      isFeatured: true,
      isBestSeller: true,
      isTrending: true,
      description:
        'The gripping chronicle of how a joint-stock trading corporation replaced the Mughal Empire and reshaped the modern world.',
    },
    {
      title: 'The Design of Everyday Things',
      isbnPrefix: '978046505065',
      author: 'don-norman',
      publisher: 'mit-press',
      category: 'design-architecture',
      price: 695,
      discountPercent: 10,
      pages: 368,
      publicationDate: '2013-11-05',
      format: 'Trade Paperback',
      storeStock: 30,
      libraryTotalCopies: 6,
      libraryBorrowedCopies: 2,
      shelfLocation: 'Aisle D · Shelf 1',
      salesCount: 210,
      borrowCount: 62,
      isBestSeller: true,
      isTrending: true,
      description:
        'The foundational treatise on affordances, signifiers, conceptual models, and why great design feels effortless.',
    },
    {
      title: 'Designing Data-Intensive Applications',
      isbnPrefix: '978144937332',
      author: 'martin-kleppmann',
      publisher: 'oreilly-media',
      category: 'technology-craft',
      price: 1290,
      discountPercent: 18,
      pages: 611,
      publicationDate: '2017-03-16',
      format: 'Paperback',
      storeStock: 14,
      libraryTotalCopies: 5,
      libraryBorrowedCopies: 2,
      shelfLocation: 'Aisle E · Shelf 2',
      salesCount: 188,
      borrowCount: 73,
      isFeatured: true,
      isBestSeller: true,
      isSpecialOffer: true,
      description:
        'The definitive guide to the big ideas behind reliable, scalable, and maintainable distributed systems.',
    },
    {
      title: 'On Earth We Are Briefly Gorgeous',
      isbnPrefix: '978052556202',
      author: 'ocean-vuong',
      publisher: 'penguin-classics',
      category: 'classics-poetry',
      price: 480,
      discountPercent: 0,
      pages: 256,
      publicationDate: '2019-06-04',
      format: 'Paperback',
      storeStock: 22,
      libraryTotalCopies: 3,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle F · Shelf 1',
      salesCount: 84,
      borrowCount: 25,
      isTrending: true,
      description:
        'Written as a letter from a son to a mother who cannot read, this incandescent debut meditates on family, memory, and survival.',
    },
    {
      title: 'SPQR: A History of Ancient Rome',
      isbnPrefix: '978163149222',
      author: 'mary-beard',
      publisher: 'bloomsbury-publishing',
      category: 'history-civilization',
      price: 750,
      discountPercent: 20,
      pages: 608,
      publicationDate: '2015-10-20',
      format: 'Hardcover',
      storeStock: 11,
      libraryTotalCopies: 3,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle B · Shelf 5',
      salesCount: 92,
      borrowCount: 33,
      isSpecialOffer: true,
      description:
        'Mary Beard sweeps away imperial myths to uncover how Rome grew from a modest Iron Age village into an empire spanning three continents.',
    },
    {
      title: 'Klara and the Sun',
      isbnPrefix: '978057136487',
      author: 'kazuo-ishiguro',
      publisher: 'faber-faber',
      category: 'literary-fiction',
      price: 590,
      discountPercent: 15,
      pages: 320,
      publicationDate: '2021-03-02',
      format: 'Hardcover',
      storeStock: 16,
      libraryTotalCopies: 4,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle A · Shelf 3',
      salesCount: 109,
      borrowCount: 28,
      isFeatured: true,
      isSpecialOffer: true,
      description:
        'Told through the observant gaze of an Artificial Friend waiting in a sunlit shop window, exploring what it means to love.',
    },
    {
      title: 'Seven Brief Lessons on Physics',
      isbnPrefix: '978039918441',
      author: 'carlo-rovelli',
      publisher: 'penguin-classics',
      category: 'science-philosophy',
      price: 395,
      discountPercent: 5,
      pages: 96,
      publicationDate: '2016-03-01',
      format: 'Hardcover',
      storeStock: 27,
      libraryTotalCopies: 5,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle C · Shelf 2',
      salesCount: 156,
      borrowCount: 41,
      isTrending: true,
      description:
        'A crystalline pocket introduction to relativity, quantum mechanics, black holes, and our place in the cosmos.',
    },
    {
      title: 'Whereabouts',
      isbnPrefix: '978059331831',
      author: 'jhumpa-lahiri',
      publisher: 'bloomsbury-publishing',
      category: 'literary-fiction',
      price: 460,
      discountPercent: 0,
      pages: 176,
      publicationDate: '2021-04-27',
      format: 'Trade Paperback',
      storeStock: 19,
      libraryTotalCopies: 3,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle A · Shelf 6',
      salesCount: 64,
      borrowCount: 17,
      description:
        'Originally composed in Italian, forty-six luminous vignettes follow a solitary woman drifting through piazzas, train stations, and quiet mornings.',
    },
    {
      title: 'Night Sky with Exit Wounds',
      isbnPrefix: '978155659495',
      author: 'ocean-vuong',
      publisher: 'faber-faber',
      category: 'classics-poetry',
      price: 430,
      discountPercent: 10,
      pages: 104,
      publicationDate: '2016-04-05',
      format: 'Paperback',
      storeStock: 14,
      libraryTotalCopies: 2,
      libraryBorrowedCopies: 0,
      shelfLocation: 'Aisle F · Shelf 3',
      salesCount: 58,
      borrowCount: 19,
      isSpecialOffer: true,
      description:
        'Winner of the T.S. Eliot Prize, an intimate collection weaving myth, inheritance, and modern lyricism.',
    },
  ];

  const createdBooks = [];
  for (let i = 0; i < bookSeeds.length; i++) {
    const b = bookSeeds[i];
    const slug = toSlug(b.title);
    const authorDoc = authMap[b.author];
    const categoryDoc = catMap[b.category];
    const publisherDoc = pubMap[b.publisher];
    const coverImage = generateEditorialCover(
      slug,
      b.title,
      authorDoc.name,
      categoryDoc.name,
      i
    );

    const book = await Book.create({
      title: b.title,
      slug,
      isbn: computeIsbn13(b.isbnPrefix),
      author: authorDoc._id,
      publisher: publisherDoc._id,
      category: categoryDoc._id,
      description: b.description,
      coverImage,
      price: b.price,
      discountPercent: b.discountPercent,
      pages: b.pages,
      publicationDate: new Date(b.publicationDate),
      format: b.format,
      storeStock: b.storeStock,
      libraryTotalCopies: b.libraryTotalCopies,
      libraryAvailableCopies: b.libraryTotalCopies - b.libraryBorrowedCopies,
      libraryBorrowedCopies: b.libraryBorrowedCopies,
      shelfLocation: b.shelfLocation,
      salesCount: b.salesCount,
      borrowCount: b.borrowCount,
      isFeatured: Boolean(b.isFeatured),
      isBestSeller: Boolean(b.isBestSeller),
      isTrending: Boolean(b.isTrending),
      isSpecialOffer: Boolean(b.isSpecialOffer),
      ratingAverage: 4.7,
      ratingCount: 2,
    });
    createdBooks.push(book);
  }

  // Reviews for realistic testimonials and ratings
  const sampleReviews = [
    {
      user: customer1._id,
      book: createdBooks[0]._id,
      rating: 5,
      title: 'Quiet, devastating perfection',
      comment:
        'Ishiguro builds an entire emotional universe out of restraint and memory. The BookNest paperback print quality is crisp and durable.',
    },
    {
      user: customer2._id,
      book: createdBooks[3]._id,
      rating: 5,
      title: 'Reads like an epic novel',
      comment:
        'Dalrymple weaves archival letters into vivid storytelling. Borrowed from the reading room first, then bought my own hardcover copy.',
    },
    {
      user: customer1._id,
      book: createdBooks[5]._id,
      rating: 5,
      title: 'Essential engineering reference',
      comment:
        'Every chapter on replication, consensus, and stream processing pays dividends. Arrived neatly wrapped in archival paper.',
    },
    {
      user: customer2._id,
      book: createdBooks[2]._id,
      rating: 4,
      title: 'Poetic physics',
      comment:
        'Rare to find theoretical physics written with such literary warmth. Ideal weekend reading.',
    },
  ];
  await Review.insertMany(sampleReviews);

  // Coupons
  await Coupon.insertMany([
    {
      code: 'READ15',
      description: '15% off on bookstore orders above ₹500',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 500,
      maxDiscountAmount: 300,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    },
    {
      code: 'WELCOME100',
      description: 'Flat ₹100 off on orders above ₹700',
      discountType: 'fixed',
      discountValue: 100,
      minOrderAmount: 700,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    },
  ]);

  // Banners
  await Banner.insertMany([
    {
      title: 'Books Worth Keeping. A Library Worth Visiting.',
      subtitle:
        'Discover curated editions for your personal shelf, or borrow from our quiet lending collection with instant online reservations.',
      badgeText: 'AUTUMN CURATION · 2026',
      ctaText: 'Browse Bookstore',
      ctaLink: '/books',
      placement: 'hero',
      sortOrder: 1,
    },
    {
      title: 'Use code READ15 for 15% off curated hardcovers',
      subtitle: 'Complimentary archival packaging & free delivery on orders above ₹799.',
      badgeText: 'READER PRIVILEGE',
      ctaText: 'Shop Special Offers',
      ctaLink: '/books?specialOffer=true',
      placement: 'offer',
      sortOrder: 2,
    },
  ]);

  // Sample Orders across recent months for authentic admin charts
  const sampleOrders = [
    {
      orderNumber: 'BN-ORD-260101',
      invoiceNumber: 'INV-260101',
      user: customer1._id,
      items: [
        {
          book: createdBooks[0]._id,
          title: createdBooks[0].title,
          isbn: createdBooks[0].isbn,
          coverImage: createdBooks[0].coverImage,
          quantity: 1,
          unitPrice: 540,
          discountPercent: 10,
          effectiveUnitPrice: 486,
          lineTotal: 486,
        },
        {
          book: createdBooks[2]._id,
          title: createdBooks[2].title,
          isbn: createdBooks[2].isbn,
          coverImage: createdBooks[2].coverImage,
          quantity: 1,
          unitPrice: 620,
          discountPercent: 15,
          effectiveUnitPrice: 527,
          lineTotal: 527,
        },
      ],
      shippingAddress: {
        fullName: 'Aarav Mehta',
        phone: '+91 98450 22110',
        line1: '18 Rest House Crescent, Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
        country: 'India',
      },
      paymentMethod: 'cod',
      paymentStatus: 'paid',
      orderStatus: 'delivered',
      subtotal: 1013,
      discountAmount: 0,
      shippingFee: 0,
      totalAmount: 1013,
      trackingNumber: 'TRK-260101',
      trackingHistory: [
        { status: 'confirmed', note: 'Order confirmed' },
        { status: 'shipped', note: 'Dispatched from Bengaluru warehouse' },
        { status: 'delivered', note: 'Delivered to recipient' },
      ],
      createdAt: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000),
    },
    {
      orderNumber: 'BN-ORD-260102',
      invoiceNumber: 'INV-260102',
      user: customer2._id,
      items: [
        {
          book: createdBooks[5]._id,
          title: createdBooks[5].title,
          isbn: createdBooks[5].isbn,
          coverImage: createdBooks[5].coverImage,
          quantity: 1,
          unitPrice: 1290,
          discountPercent: 18,
          effectiveUnitPrice: 1057.8,
          lineTotal: 1057.8,
        },
      ],
      shippingAddress: {
        fullName: 'Meera Iyer',
        phone: '+91 98450 33990',
        line1: '92 Alwarpet Street',
        city: 'Chennai',
        state: 'Tamil Nadu',
        postalCode: '600018',
        country: 'India',
      },
      paymentMethod: 'cod',
      paymentStatus: 'pending',
      orderStatus: 'shipped',
      subtotal: 1057.8,
      discountAmount: 100,
      couponCode: 'WELCOME100',
      shippingFee: 0,
      totalAmount: 957.8,
      trackingNumber: 'TRK-260102',
      trackingHistory: [
        { status: 'confirmed', note: 'Order confirmed' },
        { status: 'shipped', note: 'In transit via BlueDart' },
      ],
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
  ];
  const insertedOrders = await Order.insertMany(sampleOrders);

  await Payment.insertMany([
    {
      user: customer1._id,
      order: insertedOrders[0]._id,
      paymentType: 'order',
      gateway: 'cod',
      amount: insertedOrders[0].totalAmount,
      status: 'paid',
      notes: 'Collected on delivery',
    },
    {
      user: customer2._id,
      order: insertedOrders[1]._id,
      paymentType: 'order',
      gateway: 'cod',
      amount: insertedOrders[1].totalAmount,
      status: 'created',
      notes: 'Cash on Delivery pending',
    },
  ]);

  // Sample Library Borrowings (including one overdue book with an unpaid fine!)
  const now = new Date();
  const inTenDays = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
  const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
  const eighteenDaysAgo = new Date(now.getTime() - 18 * 24 * 60 * 60 * 1000);

  const borrow1 = await BorrowRecord.create({
    user: customer1._id,
    book: createdBooks[0]._id,
    issuedBy: librarianUser._id,
    issueDate: fourDaysAgo,
    dueDate: inTenDays,
    status: 'borrowed',
  });

  const borrow2 = await BorrowRecord.create({
    user: customer2._id,
    book: createdBooks[3]._id,
    issuedBy: librarianUser._id,
    issueDate: eighteenDaysAgo,
    dueDate: fourDaysAgo,
    status: 'overdue',
  });

  await Fine.create({
    user: customer2._id,
    borrowRecord: borrow2._id,
    book: createdBooks[3]._id,
    overdueDays: 4,
    ratePerDay: 10,
    amount: 40,
    status: 'unpaid',
  });

  // Note: createdBooks[1] ("The Namesake") has 4/4 library copies borrowed so users can test Reservations!
  await BorrowRecord.create({
    user: customer1._id,
    book: createdBooks[1]._id,
    issuedBy: librarianUser._id,
    issueDate: fourDaysAgo,
    dueDate: inTenDays,
    status: 'borrowed',
  });

  await BorrowRequest.create({
    user: customer1._id,
    book: createdBooks[4]._id,
    requestedDays: 14,
    requestNote: 'Needed for interface architecture seminar.',
    status: 'pending',
  });

  await Reservation.create({
    user: customer2._id,
    book: createdBooks[1]._id,
    queuePosition: 1,
    status: 'waiting',
  });

  await Notification.create({
    user: customer1._id,
    title: 'Welcome to BookNest Library',
    message: `Your library card ${customer1.libraryCardNumber} is active with a 4-book borrowing allowance.`,
    type: 'system',
    link: '/my-borrowed',
  });

  await ActivityLog.create({
    user: adminUser._id,
    role: 'admin',
    action: 'SYSTEM_SEEDED',
    entityType: 'System',
    description: 'Initial BookNest database catalog, users, and library records seeded.',
  });

  console.log('Seed completed successfully!');
  console.log('--- Demo Accounts ---');
  console.log(`Admin:     ${adminUser.email} / ${process.env.ADMIN_PASSWORD || 'Admin@12345'}`);
  console.log(`Librarian: ${librarianUser.email} / ${process.env.LIBRARIAN_PASSWORD || 'Librarian@12345'}`);
  console.log(`Customer1: ${customer1.email} / Password@123`);
  console.log(`Customer2: ${customer2.email} / Password@123`);

  await mongoose.connection.close();
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
