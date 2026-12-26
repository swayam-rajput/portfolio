'use client'

import { useState } from 'react'
import type { Book } from '@/lib/openlibrary'
import type { Movie } from '@/lib/film-posters'
import { BookItem } from './BookItem'
import { FilmItem } from './FilmItem'

const tabs = ['books', 'films'] as const

function Shelf({ books }: { books: Book[] }) {
    return (
        <ul className="mt-5 flex flex-wrap items-start gap-5">
            {books.map((book, i) => (
                <BookItem key={`${book.title}-${i}`} book={book} />
            ))}
        </ul>
    )
}

export function LibraryLayout({
    books,
    movies = [],
}: {
    books: Book[]
    movies?: Movie[]
}) {
    const [tab, setTab] = useState<(typeof tabs)[number]>('books')

    const sections = [
        { title: 'in progress', shelf: 'currently-reading' },
        { title: 'finished', shelf: 'read' },
        { title: 'to read', shelf: 'to-read' },
    ].map((s) => ({ ...s, list: books.filter((b) => b.shelf === s.shelf) }))

    const filmSections = [
        { title: 'in progress', shelf: 'watching' },
        { title: 'finished', shelf: 'watched' },
        { title: 'to watch', shelf: 'to-watch' },
    ].map((s) => ({ ...s, list: movies.filter((m) => m.shelf === s.shelf) }))

    return (
        <main className="min-h-screen bg-background bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-[length:28px_28px] py-14">
            <h1 className="font-sans text-4xl font-semibold tracking-tight text-foreground">
                library
            </h1>

            <nav className="mt-6 flex gap-5">
                {tabs.map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        aria-pressed={tab === t}
                        className={`border-b pb-1 ${
                            tab === t
                                ? 'border-foreground text-foreground'
                                : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        {t}
                    </button>
                ))}
            </nav>

            {(tab === 'films' && movies.length === 0) ? (
                <p className="mt-20 text-sm text-muted-foreground">nothing here yet.</p>
            ) : tab === 'films' ? (
                filmSections
                    .filter(({ list }) => list.length > 0)
                    .map(({ title, list }) => (
                        <section key={title} className="mt-4">
                            <h2 className="border-b border-border pb-3 text-[15px] font-semibold text-muted-foreground/70">
                                {title}
                                <span className="ml-4 font-normal">{list.length}</span>
                            </h2>
                            <ul className="mt-5 flex flex-wrap items-start gap-5">
                                {list.map((movie, i) => (
                                    <FilmItem key={`${movie.title}-${i}`} movie={movie} />
                                ))}
                            </ul>
                        </section>
                    ))
            ) : (
                sections.map(({ title, list }) => (
                    <section key={title} className="mt-4">
                        <h2 className="border-b border-border pb-3 text-[15px] font-semibold text-muted-foreground/70">
                            {title}
                            <span className="ml-4 font-normal">{list.length}</span>
                        </h2>
                        <Shelf books={list} />
                    </section>
                ))
            )}
        </main>
    )
}