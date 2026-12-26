import type { Book } from '@/lib/openlibrary'

export function BookItem({ book, large = false }: { book: Book; large?: boolean }) {
    return (
        <li className={`flex group flex-col ${large ? 'w-[170px]' : 'w-[100px]'}`}>
            <div className="aspect w-full overflow-hidden rounded-[3px] bg-muted shadow-md transition-transform hover:-translate-y-1 motion-reduce:transition-none">
                {book.cover ? (
                    <img
                        src={book.cover}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-end bg-emerald-900/10 p-2 text-xs font-medium text-emerald-900 dark:text-emerald-200">
                        {book.title}
                    </div>
                )}
            </div>
            <div className="mt-2 hidden flex flex-col gap-0.5 ">
                <span title={book.title} className="line-clamp-2 text-[13px] leading-snug text-foreground">
                    {book.title}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                    {book.author}
                </span>
            </div>
        </li>
    )
}