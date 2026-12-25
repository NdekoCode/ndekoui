'use client';

import { useState } from 'react';

import { BookOpenIcon } from '@/registry/ndeko/lib/icons';
import { countOf } from '@/registry/ndeko/lib/words';
import { Button } from '@/registry/ndeko/ui/button';
import { EmptyState } from '@/registry/ndeko/ui/empty-state';
import { MeshTile } from '@/registry/ndeko/ui/mesh-tile';
import { Rating, ratingTextOf } from '@/registry/ndeko/ui/rating';

const FRAME =
  'bg-background hairline-ring ring-border flex w-full min-w-0 max-w-lg flex-col gap-1 rounded-2xl p-1';

const SHELF =
  'bg-card hairline-ring ring-border flex min-h-72 flex-col rounded-xl p-2 shadow-[0_1px_2px_rgb(0_0_0/0.04)]';

type Book = {
  title: string;
  author: string;
  mine: number;
};

const FIRST_BOOKS: Book[] = [
  { title: 'The Weir Keeper', author: 'Odile Brannt', mine: 4.5 },
  { title: 'A Field of Lamps', author: 'Tomas Rehn', mine: 3 },
  { title: 'Winter Ledger', author: 'Nadia Cole', mine: 5 },
  { title: 'Small Machines', author: 'Ivo Sandler', mine: 0 },
  { title: 'The Ferry Year', author: 'Lena Quist', mine: 2.5 },
];

function ranked(books: Book[], least: number) {
  const kept = books.filter((book) => book.mine >= least);
  return kept.sort((first, second) => second.mine - first.mine);
}

function filterTextOf(least: number, count: number) {
  const books = countOf(count, 'book');
  if (least === 0) {
    return `${books}, any rating`;
  }
  const stars = ratingTextOf(least, 5);
  return `${books} at ${stars} or more`;
}

function withMine(books: Book[], title: string, mine: number) {
  return books.map((book) => {
    if (book.title === title) {
      return { ...book, mine };
    }
    return book;
  });
}

export default function Rating03() {
  const [books, setBooks] = useState(FIRST_BOOKS);
  const [least, setLeast] = useState(0);
  const shown = ranked(books, least);
  const isEmpty = shown.length === 0;

  return (
    <section aria-label='Reading shelf' className={FRAME}>
      <div className='flex flex-wrap items-center justify-between gap-2 px-3 py-2'>
        <p aria-live='polite' className='text-[13px] tabular-nums'>
          {filterTextOf(least, shown.length)}
        </p>
        <div className='flex items-center gap-2'>
          <span className='text-muted-foreground text-xs'>At least</span>
          <Rating
            label='Lowest rating shown'
            size='sm'
            value={least}
            onValueChange={setLeast}
          />
        </div>
      </div>
      <div className={SHELF}>
        {isEmpty && (
          <EmptyState
            title='No book is rated that high'
            description='Lower the filter, or rate a book again.'
            icon={<BookOpenIcon />}
          >
            <Button variant='outline' onClick={() => setLeast(0)}>
              Show every book
            </Button>
          </EmptyState>
        )}
        <ul>
          {shown.map((book) => (
            <li
              key={book.title}
              className='flex items-center gap-3 rounded-lg p-2 transition-opacity duration-150 starting:opacity-0'
            >
              <MeshTile
                seed={book.title}
                className='h-12 w-9 shrink-0 rounded-sm'
              />
              <div className='min-w-0 flex-1'>
                <p className='truncate text-[13px] font-medium'>{book.title}</p>
                <p className='text-muted-foreground truncate text-xs'>
                  {book.author}
                </p>
              </div>
              <div className='flex flex-col items-end gap-0.5'>
                <Rating
                  label={`Your rating of ${book.title}`}
                  step='half'
                  size='sm'
                  value={book.mine}
                  onValueChange={(next) =>
                    setBooks(withMine(books, book.title, next))
                  }
                />
                <span className='text-muted-foreground text-xs tabular-nums'>
                  {ratingTextOf(book.mine, 5)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
