export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="section-kicker">Legal &amp; Governance</p>
      <h1 className="mt-1 font-serif text-4xl font-bold text-navy">Terms &amp; Conditions</h1>
      <p className="mt-2 text-xs text-slate">Effective Date: January 1, 2026</p>

      <div className="card-surface mt-8 space-y-6 p-8 text-sm leading-relaxed text-charcoal/90">
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">1. Bookstore Purchases</h2>
          <p className="mt-2 text-slate">
            All bookstore orders are subject to online store stock availability. Confirmed orders may be cancelled prior to dispatch, upon which store stock is immediately restored.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">2. Library Lending Rules</h2>
          <p className="mt-2 text-slate">
            Members may borrow up to their configured borrowing limit (default: 4 books) for 14 days. Books may be renewed up to 2 times online if not overdue and if no member is waiting in the reservation queue.
          </p>
        </section>
        <section>
          <h2 className="font-serif text-2xl font-semibold text-navy">3. Overdue Fines &amp; Reservations</h2>
          <p className="mt-2 text-slate">
            Overdue library books accrue a daily late fee (default: ₹10/day). Unpaid fines restrict new borrow requests until settled at the library desk. Ready reservations are held for 48 hours.
          </p>
        </section>
      </div>
    </div>
  );
}
