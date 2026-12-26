export interface Book {
    title: string
    author: string
    shelf: string
    date_read: string | null
    my_rating: number | null
    average_rating?: number | null
    series?: { name: string; number: number | null } | null
    /** Add this to a book in books.json to skip the lookup and pin a cover yourself */
    cover?: string | null
    cover_image_url?: string | null
}

const REVALIDATE = 60 * 60 * 24 * 30 // covers rarely change: cache for 30 days
const CONCURRENCY = 4

// "A Book of Five Rings: The Classic Guide..." -> "A Book of Five Rings"
// "Blood Meridian, or, the Evening Redness..." -> "Blood Meridian"
const simplify = (title: string) => title.split(/:|,\s*or,/i)[0].trim()

async function search(query: string): Promise<string | null> {
    const q = new URLSearchParams({
        q: `${query} AND mediatype:texts`,
        'fl[]': 'identifier',
        'sort[]': 'downloads desc', // popular scans tend to be the better ones
        rows: '1',
        output: 'json',
    })

    try {
        const res = await fetch(`https://archive.org/advancedsearch.php?${q}`, {
            next: { revalidate: REVALIDATE },
        })
        if (!res.ok) {
            console.warn(`Internet Archive ${res.status} for "${query}"`)
            return null
        }
        const json: { response?: { docs?: { identifier: string }[] } } = await res.json()
        const id = json.response?.docs?.[0]?.identifier
        return id ? `https://archive.org/services/img/${encodeURIComponent(id)}` : null
    } catch {
        return null
    }
}

async function findCover(b: Book): Promise<string | null> {
    const title = simplify(b.title).replace(/"/g, '')
    // Creators are often stored as "Herbert, Frank", so match on the last name only
    const surname = b.author.trim().split(/\s+/).pop()
    return search(`title:"${title}" AND creator:(${surname})`)
}

export async function withCovers(books: Book[]): Promise<Book[]> {
    const out: Book[] = new Array(books.length)
    let next = 0

    // A small pool of workers keeps the request rate polite
    const worker = async () => {
        while (next < books.length) {
            const i = next++
            const b = books[i]
            out[i] = { ...b, cover: b.cover ?? b.cover_image_url ?? (await findCover(b)) }
        }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker))
    return out
}