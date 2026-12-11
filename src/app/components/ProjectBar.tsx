'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { GithubLogoIcon, ArrowUpRightIcon } from '@phosphor-icons/react'
import { HighlightItem } from '@/components/ui/highlight'
export interface projectBarProps {
    img_src: string
    title: string
    description: string
    link: string
    link_url: string
    /** Shown in the right-hand column. Optional, so existing usages keep working. */
    year?: string | number
}

export const ProjectBar = ({
    img_src,
    title,
    description,
    link_url,
    year,
}: projectBarProps) => {
    const isGithub = link_url?.toLowerCase().includes('github')
    const Icon = isGithub ? GithubLogoIcon : ArrowUpRightIcon

    // The preview card eases toward the cursor instead of snapping to it
    const previewRef = useRef<HTMLDivElement>(null)
    const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
    const raf = useRef(0)

    const apply = () => {
        const p = pos.current
        if (previewRef.current) {
            previewRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`
        }
    }

    const loop = () => {
        const p = pos.current
        p.x += (p.tx - p.x) * 0.16
        p.y += (p.ty - p.y) * 0.16
        apply()
        if (Math.abs(p.tx - p.x) > 0.1 || Math.abs(p.ty - p.y) > 0.1) {
            raf.current = requestAnimationFrame(loop)
        } else {
            raf.current = 0
        }
    }

    const OFFSET_X = 150

    const onEnter = (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const x = e.clientX + OFFSET_X
        pos.current = { x, y: e.clientY, tx: x, ty: e.clientY }
        apply()
    }

    const onMove = (e: React.PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        pos.current.tx = e.clientX + OFFSET_X
        pos.current.ty = e.clientY
        if (!raf.current) raf.current = requestAnimationFrame(loop)
    }

    useEffect(() => () => cancelAnimationFrame(raf.current), [])

    const row = (
        <>
            <span className="flex min-w-0 items-center gap-1">
                <span className="truncate text-[15px] font-medium tracking-tight text-foreground transition-colors duration-300 group-hover:text-foreground">
                    {title}
                </span>
                {link_url && (
                    <Icon

                        className="size-3.5 opacity-0 transition-all duration-300 group-hover:opacity-100"
                    />
                )}
            </span>

            <span className="hidden truncate text-sm text-foreground/50 sm:block">
                {description}
            </span>

        </>
    )

    const rowClass =
        'grid px-3 py-3.5 outline-none'

  return (
      <HighlightItem >

        <li
        className="group relative opacity-100 transition-opacity group-hover/projects:opacity-40 hover:!opacity-100"
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        >
            {link_url ? (
                <Link
                    href={link_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                    aria-label={`View ${title} on ${isGithub ? 'GitHub' : 'external site'}`}
                >
                    {row}
                </Link>
            ) : (
                <div className={rowClass}>{row}</div>
            )}

            <div
                ref={previewRef}
                aria-hidden
                className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block"
            >
                <div className="h-46 w-88 scale-95 overflow-hidden rounded-xl opacity-0 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.3)] transition-[opacity,transform]  ease-out group-hover:scale-100 group-hover:opacity-100">
                    <div className="relative h-full w-full  from-muted to-muted-foreground/30">
                        {img_src && (
                            <img
                                src={img_src}
                                alt=""
                                decoding="async"
                                className="h-24 object-cover"
                            />
                        )}

                        {/* Frosted title pill */}
                        {/*<div className="absolute inset-0 flex items-center justify-center">
                            <div className="flex items-center gap-2 rounded-2xl bg-white/25 py-2 pl-2 pr-3.5 text-sm font-medium text-white shadow-sm ring-1 ring-white/30 backdrop-blur-md">
                                <span className="flex size-6 items-center justify-center rounded-md bg-white text-xs font-semibold text-black">
                                    {title.charAt(0)}
                                </span>
                                {title}
                            </div>
                        </div>*/}
                    </div>
                </div>
            </div>
        </li>
      </HighlightItem>

    )
}
