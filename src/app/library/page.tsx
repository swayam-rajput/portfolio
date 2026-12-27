import { LibraryLayout } from "@/components/LibraryLayout";
import booksData from "../../../_data/books.json";
import moviesData from "../../../_data/films.json";
import { withCovers } from '@/lib/openlibrary'
import { withPosters } from '@/lib/film-posters'

export default async function LibraryPage() {
  const top50 = [...moviesData]
    .sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0))
    .slice(0, 500)
    .map((film) => ({
      ...film,
      year: Number(film.year),
      shelf: 'watched' as const,
    }))
  const [books, movies] = await Promise.all([
    withCovers(booksData),
    withPosters(top50),
  ])
  return <LibraryLayout books={books} movies={movies} />
}