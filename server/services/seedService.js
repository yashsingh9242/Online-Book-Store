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
const { generateEditorialCover } = require('../utils/coverGenerator');

const computeIsbn13 = (prefix12) => {
  const digits = String(prefix12).replace(/\D/g, '').slice(0, 12);
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += Number(digits[i]) * (i % 2 === 0 ? 1 : 3);
  }
  const check = (10 - (sum % 10)) % 10;
  return `${digits}${check}`;
};

const findOrCreateUser = async (userData) => {
  const existing = await User.findOne({ email: userData.email.toLowerCase() });
  if (existing) return existing;
  return User.create(userData);
};

/**
 * Populates initial catalog, accounts, and library records.
 * When reset=false, existing users and settings are preserved safely.
 */
const seedDatabase = async ({ reset = true } = {}) => {
  if (reset) {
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
  }

  const existingSettings = await SiteSetting.findOne({ key: 'global' });
  if (!existingSettings) {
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
  }

  const adminUser = await findOrCreateUser({
    name: process.env.ADMIN_NAME || 'BookNest Administrator',
    email: process.env.ADMIN_EMAIL || 'admin@booknest.com',
    password: process.env.ADMIN_PASSWORD || 'Admin@12345',
    role: 'admin',
    phone: '+91 98000 10001',
  });

  const librarianUser = await findOrCreateUser({
    name: process.env.LIBRARIAN_NAME || 'Clara Vance (Head Librarian)',
    email: process.env.LIBRARIAN_EMAIL || 'librarian@booknest.com',
    password: process.env.LIBRARIAN_PASSWORD || 'Librarian@12345',
    role: 'librarian',
    phone: '+91 98000 10002',
  });

  const customer1 = await findOrCreateUser({
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 98450 22110',
    libraryCardNumber: 'BN-2026-104210',
  });

  const customer2 = await findOrCreateUser({
    name: 'Meera Iyer',
    email: 'meera@example.com',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 98450 33990',
    libraryCardNumber: 'BN-2026-104211',
  });

  const existingAddress = await Address.findOne({ user: customer1._id });
  if (!existingAddress) {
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
  }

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

  await Review.insertMany([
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
  ]);

  if ((await Coupon.countDocuments()) === 0) {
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
  }

  if ((await Banner.countDocuments()) === 0) {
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
  }

  if ((await Order.countDocuments()) === 0) {
    const insertedOrders = await Order.insertMany([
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
    ]);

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
  }

  if ((await BorrowRecord.countDocuments()) === 0) {
    const now = new Date();
    const inTenDays = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000);
    const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
    const eighteenDaysAgo = new Date(now.getTime() - 18 * 24 * 60 * 60 * 1000);

    await BorrowRecord.create({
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
  }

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
};

/**
 * Automatically populates an empty production database on first server startup.
 */
const ensureDatabaseSeeded = async () => {
  if (process.env.AUTO_SEED === 'false') return;
  const [bookCount, categoryCount] = await Promise.all([
    Book.countDocuments(),
    Category.countDocuments(),
  ]);
  if (bookCount === 0 && categoryCount === 0) {
    console.log('Empty catalog detected — auto-seeding initial BookNest books and categories...');
    await seedDatabase({ reset: false });
  }
};

module.exports = {
  seedDatabase,
  ensureDatabaseSeeded,
};
