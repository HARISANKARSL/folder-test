import BookTile from './BookTile';
import './bookshelf.css';

type Location = { state: string; district: string; village?: string };
export type BahiBook = {
  id: string;
  title: string;
  location: Location;
  caste?: string;
  year?: number;
  pages?: number;
  status: 'completed' | 'partial' | 'processing';
  coverUrl: string;
  documentData?: any; // Optional field to store full document data from API
};

interface BookshelfProps {
  books: BahiBook[];
  onBookClick: (book: BahiBook) => void;
}

export default function Bookshelf({ books, onBookClick }: BookshelfProps) {
  return (
    <section aria-label="Bahi Books Bookshelf" className="w-full">
      <div className="text-sm font-medium text-gray-700 mb-4">
        {books.length} Book Found
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((book) => (
          <BookTile key={book.id} book={book} onClick={onBookClick} />
        ))}
      </div>
    </section>
  );
}