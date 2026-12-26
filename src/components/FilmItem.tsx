import type { Movie } from '@/lib/film-posters'

export function FilmItem({ movie }: { movie: Movie }) {
    return (
        <li className="flex w-[100px] flex-col">
            <div className="aspect-[2/3] w-full overflow-hidden rounded-[3px] bg-muted shadow-md transition-transform hover:-translate-y-1 motion-reduce:transition-none">
                {movie.cover ? (
                    <img
                        src={movie.cover}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-end bg-emerald-900/10 p-2 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                        {movie.title}
                    </div>
                )}
            </div>
            <div className="mt-2 flex hidden flex-col gap-0.5 ">
                <span title={movie.title} className="line-clamp-2 text-[13px] leading-snug text-foreground">
                    {movie.title}
                </span>
                {movie.year && (
                    <span className="text-xs text-muted-foreground">{movie.year}</span>
                )}
            </div>
        </li>
    )
}