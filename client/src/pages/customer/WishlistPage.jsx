import { Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import BookCard from '../../components/BookCard';
import EmptyState from '../../components/EmptyState';

export default function WishlistPage() {
  const { wishlist } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-beige pb-5">
        <p className="section-kicker">Saved Editions</p>
        <h1 className="mt-1 font-serif text-4xl font-bold text-navy">My Wishlist</h1>
        <p className="mt-1 text-sm text-slate">
          {wishlist.length} saved title{wishlist.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="mt-8">
        {wishlist.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your Wishlist is Empty"
            description="Tap the heart icon on any book in the catalog to keep a reading list for later."
            actionLabel="Explore Catalog"
            actionTo="/books"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {wishlist.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
