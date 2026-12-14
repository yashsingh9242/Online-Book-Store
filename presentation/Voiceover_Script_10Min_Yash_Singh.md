# BookNest — 10-Minute Video Assessment Voiceover Script

**Topic:** Library Management Web Application  
**Assessment Goal:** Develop a database-driven application for managing books and basic library records (with Online Bookstore mini-project)  
**Presenter:** Yash Singh  
**Total Duration:** 10:00 (16 Slides · ~130–145 words/min natural speaking pace)  
**Presentation File:** `BookNest_Library_Management_Yash_Singh.pptx` *(also embedded in PowerPoint Speaker Notes for every slide)*

---

## Slide 1 — Title Slide `[00:00 – 00:45]` *(45s)*
> **On Screen:** Dark title slide — *BookNest: Library Management & Online Bookstore · Presented by Yash Singh*

**Voiceover:**  
"Hello everyone, my name is Yash Singh. Today, I am demonstrating BookNest — a full-stack, database-driven Library Management Web Application paired with an Online Bookstore. Have you ever wondered how a modern library tracks hundreds of physical copies, prevents double-borrowing, calculates overdue fines automatically, and still runs an online bookstore side-by-side without ever mixing up inventory? Behind the interface of every reliable web application is a structured database and a strict backend API. In this ten-minute walkthrough, we will explore the database design, book management CRUD operations, library circulation records, and a live demonstration of the working MERN application."

---

## Slide 2 — Core System Pillars `[00:45 – 01:25]` *(40s)*
> **On Screen:** 4-card overview grid (*Database Engine · RESTful Backend · Dual Inventory · Role Portals*)

**Voiceover:**  
"Before diving into the code and live screens, let us look at the four core pillars that power BookNest. First, our Database Engine built on MongoDB and Mongoose, storing structured collections for books, members, borrow records, fines, and orders. Second, our Backend REST API powered by Node.js and Express, which enforces validation, authentication, and business rules. Third, Dual Inventory Isolation, guaranteeing that physical library copies and online retail stock are tracked separately. And fourth, Role-Based Portals providing tailored workspaces for Readers, Librarians, and Administrators."

---

## Slide 3 — MERN Client-Server Model `[01:25 – 02:10]` *(45s)*
> **On Screen:** Client → Express REST API → MongoDB architecture diagram + Request-Response Flow

**Voiceover:**  
"BookNest follows a classic three-tier Client-Server architecture using the MERN stack. On the client side, React, Vite, and Tailwind CSS render a responsive user interface. Every user action—whether searching the catalog, requesting a book, or approving a loan—triggers an HTTP request via Axios with a JSON Web Token in the authorization header. Our Express server receives that request, validates inputs, enforces role permissions, and interacts with MongoDB via Mongoose models before returning a structured JSON payload—or even a dynamically generated PDF invoice."

---

## Slide 4 — Part 01 Divider `[02:10 – 02:20]` *(10s)*
> **On Screen:** Blue divider — *Part 01: Database & Schema Design*

**Voiceover:**  
"Now let us move into Part One: Database and Schema Design—the foundation that makes this entire library application database-driven."

---

## Slide 5 — Relational MongoDB Data Model `[02:20 – 03:10]` *(50s)*
> **On Screen:** 6 Mongoose entity cards + Schema Integrity rules

**Voiceover:**  
"Rather than storing static arrays or flat files, BookNest persists every operation across twenty-three interconnected Mongoose collections. At the center is the Book model, which references normalized Author, Publisher, and Category documents using MongoDB ObjectIds. User accounts hold bcrypt-hashed passwords, roles, and unique digital library card numbers. Whenever a member interacts with the library, relational records are created in BorrowRequest, BorrowRecord, Reservation, and Fine collections—indexed on status, user, and due dates for fast queries."

---

## Slide 6 — Strict Dual Inventory Isolation `[03:10 – 03:55]` *(45s)*
> **On Screen:** Side-by-side comparison cards — *PHYSICAL LIBRARY vs ONLINE BOOKSTORE*

**Voiceover:**  
"One of the most important architectural decisions in BookNest is strict dual inventory separation inside the Book schema. On the left, Physical Library Inventory tracks total copies, currently available copies, and currently borrowed copies—governed by a pre-validation rule so available plus borrowed copies can never exceed total copies. On the right, Online Bookstore Inventory tracks retail stock, price, discounts, and sales count. Buying a book online never reduces a library shelf copy, and borrowing a book never touches retail stock. Every change is logged in an InventoryTransaction audit collection."

---

## Slide 7 — Part 02 Divider `[03:55 – 04:05]` *(10s)*
> **On Screen:** Blue divider — *Part 02: Managing Books & Catalog*

**Voiceover:**  
"Moving to Part Two: Managing Books and the Library Catalog."

---

## Slide 8 — Book Management & Discovery `[04:05 – 04:55]` *(50s)*
> **On Screen:** 3 feature cards — *CRUD + UPLOAD · VALIDATION · SEARCH & FILTER*

**Voiceover:**  
"Complete book management is implemented end-to-end through protected REST endpoints. First, admins can create, edit, and delete titles while uploading cover images through Multer to Cloudinary or local storage. Second, before any record enters MongoDB, our backend validates the ISBN-10 or ISBN-13 checksum mathematically and generates unique URL slugs. Third, on the storefront and catalog pages, users can search simultaneously across book titles, author names, and ISBN numbers, and filter by category, price range, minimum rating, and store or library availability with full pagination."

---

## Slide 9 — Part 03 Divider `[04:55 – 05:05]` *(10s)*
> **On Screen:** Blue divider — *Part 03: Library Records & Circulation*

**Voiceover:**  
"Now let us examine Part Three: Library Records and Circulation Management—the heart of our assessment topic."

---

## Slide 10 — The Lending Cycle at a Glance `[05:05 – 05:50]` *(45s)*
> **On Screen:** 4-step numbered timeline (*1. Borrow Request → 2. Issue & Approve → 3. Loan & Renewal → 4. Return & Sync*)

**Voiceover:**  
"The library lending lifecycle operates in four clear database-driven stages. Step one: a member submits a borrow request, while the backend verifies their active membership, checks for unpaid fines, and enforces their borrowing limit. Step two: the librarian approves the request or issues a copy directly; MongoDB decrements available library copies by one and creates a BorrowRecord with a fourteen-day due date. Step three: members can renew active loans online up to two times if no one is waiting. Step four: when the book is returned, the librarian inspects its condition, restores shelf availability, and automatically notifies the next person in the reservation queue."

---

## Slide 11 — Reservations, Overdue & Fine Engine `[05:50 – 06:40]` *(50s)*
> **On Screen:** Circulation ledger status preview + Automated Library Rules

**Voiceover:**  
"Beyond standard issue and return, BookNest automates exception handling for library records. When all physical copies of a title are checked out, readers can join a numbered Reservation waiting list; as soon as a copy is returned, the top reservation moves to Ready status with a forty-eight-hour hold notification. Additionally, our overdue synchronization service scans active BorrowRecords against the current date, marks late books as Overdue, and automatically calculates a daily fine—set to ten rupees per day by default—generating an unpaid Fine record that librarians can mark as paid via cash or UPI."

---

## Slide 12 — Role-Based Access & Security `[06:40 – 07:25]` *(45s)*
> **On Screen:** Horizontal permission strips (*Customer · Librarian · Admin*)

**Voiceover:**  
"Security and clean separation of duties are enforced across every route using role-based access control middleware. Customers can manage their cart, submit borrow requests, track orders, and inspect their personal fine history. Librarians access a dedicated circulation desk to issue copies, accept returns, manage member borrow limits, and record fine payments—while being strictly blocked from super-admin settings. Administrators control the full catalog, analytics, staff accounts, reports, and global settings."

---

## Slide 13 — Part 04 Divider `[07:25 – 07:35]` *(10s)*
> **On Screen:** Blue divider — *Part 04: Online Bookstore & Live Demo*

**Voiceover:**  
"Now let us move to Part Four: the Online Bookstore integration and Live Demonstration."

---

## Slide 14 — Online Bookstore E-Commerce Pipeline `[07:35 – 08:25]` *(50s)*
> **On Screen:** 4-step pipeline (*Cart & Coupons → Checkout & Pay → Order & Stock → Track & Invoice*)

**Voiceover:**  
"Alongside the library system, our mini-project Online Bookstore implements a full e-commerce pipeline backed by MongoDB. Customers add retail copies to a persistent server-side cart, apply promo codes like READ15, and select a saved delivery address. At checkout, they can place a Cash on Delivery order or pay online via Razorpay with cryptographic HMAC-SHA256 signature verification on the backend. Once confirmed, the system generates a unique order and invoice number, tracks shipment milestones, supports order cancellation with automatic stock restoration, and streams a downloadable PDF tax invoice built with PDFKit."

---

## Slide 15 — Live Application Demonstration `[08:25 – 09:20]` *(55s)*
> **On Screen:** 4 Live Demo Steps + Stylized Dashboard KPI Preview *(Switch to browser `http://localhost:5173` while speaking if recording live!)*

**Voiceover:**  
"Now let us look at the live running BookNest application. During this screen demonstration, we verify four key flows directly against our MongoDB database. First, browsing the catalog and submitting a Borrow Request on a book as a registered member. Second, switching to the Librarian Desk to approve the request, accept a book return, and record an overdue fine payment. Third, logging into the Admin Dashboard to view live KPI cards, Recharts revenue and borrowing analytics, and adding a new book record. And finally, completing an Online Bookstore checkout and downloading the generated PDF invoice."

*(Live Demo Quick Credentials: Customer `aarav@example.com` / `Password@123` · Librarian `librarian@booknest.com` / `Librarian@12345` · Admin `admin@booknest.com` / `Admin@12345`)*

---

## Slide 16 — Closing Slide `[09:20 – 10:00]` *(40s)*
> **On Screen:** Dark closing slide — *Built with Database Integrity · Presented by Yash Singh · Thank You for Watching*

**Voiceover:**  
"To summarize, BookNest demonstrates how a well-structured MongoDB database, combined with Express APIs and a thoughtful React interface, can reliably manage books, library circulation records, fines, reservations, and online store orders in one unified platform. All data—from ISBN catalog entries to overdue fine ledgers—persists cleanly in MongoDB without static shortcuts. Thank you so much for watching my presentation. I am Yash Singh, and I hope you found this walkthrough helpful."
