export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="section-kicker">Legal &amp; Governance</p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate">Effective Date: January 1, 2026</p>

      <div className="card-surface mt-8 space-y-6 p-8 text-sm leading-relaxed text-charcoal/90">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">1. Information We Collect</h2>
          <p className="mt-2 text-slate">
            BookNest collects only the information required to fulfill bookstore orders and operate library lending services: your name, email address, phone number, shipping addresses, library card number, and transaction history.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">2. Security &amp; Credentials</h2>
          <p className="mt-2 text-slate">
            Passwords are encrypted using bcrypt hashing and never stored in plaintext. Online payments via Razorpay are processed over encrypted channels and verified via cryptographic signatures on our backend.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">3. Library Records Confidentiality</h2>
          <p className="mt-2 text-slate">
            Borrowing records, reservations, and fine histories are accessible only to you and authorized BookNest library staff for circulation management.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">4. Contact</h2>
          <p className="mt-2 text-slate">
            For data corrections or account deletion inquiries, contact concierge@booknest.local.
          </p>
        </section>
      </div>
    </div>
  );
}
