export interface Movie {
    title: string
    year?: number | null
    shelf: string
    /** Set this in movies.json to skip the lookup */
    cover?: string | null
}

const HEADERS = { 'User-Agent': 'portfolio-library (you@example.com)' } // put your own email here
const REVALIDATE = 60 * 60 * 24 * 30

async function findPoster(movie: Movie): Promise<string | null> {
    const q = new URLSearchParams({
        action: 'query',
        format: 'json',
        generator: 'search',
        gsrsearch: `${movie.title} ${movie.year ?? ''} film`,
        gsrlimit: '1',
        prop: 'pageimages',
        piprop: 'thumbnail',
        pithumbsize: '342',
        pilicense: 'any', // film posters are non-free images, skipped by default
        
    })

    try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?${q}`, {
            headers: HEADERS,
            next: { revalidate: REVALIDATE },
        })
        if (!res.ok) {
            console.warn(`Wikipedia ${res.status} for "${movie.title}"`)
            return null
        }
        const json: {
            query?: { pages?: Record<string, { thumbnail?: { source: string } }> }
        } = await res.json()
        return Object.values(json.query?.pages ?? {})[0]?.thumbnail?.source ?? null
    } catch {
        return null
    }
}

// one at a time, to go easy on Wikipedia
export async function withPosters(movies: Movie[]): Promise<Movie[]> {
    const out: Movie[] = []
    for (const m of movies) {
        const cover = m.cover ?? (await findPoster(m))
        if (cover) out.push({ ...m, cover })
    }
    return out
}