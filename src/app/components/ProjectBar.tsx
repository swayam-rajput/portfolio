'use client'

import Link from 'next/link'
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { GithubLogoIcon, ArrowUpRightIcon } from '@phosphor-icons/react'
import { HighlightItem } from '@/components/ui/highlight'

export interface projectBarProps {
    img_src: string
    title: string
    /** Short line shown on the right side of the row. */
    tagline?: string
    description: string
    link: string
    link_url: string
    /** Optional, so existing usages keep working. */
    year?: string | number
}

interface PreviewControls {
    show: (src: string, e: React.PointerEvent) => void
    move: (e: React.PointerEvent) => void
}

const PreviewContext = createContext<PreviewControls | null>(null)

const OFFSET_X = 120
const OFFSET_Y = -60

/** Wrap the whole project list in this. It renders ONE preview card for all rows. */
export const ProjectPreview = ({ children }: { children: React.ReactNode }) => {
    const [src, setSrc] = useState('')
    const [open, setOpen] = useState(false)

    // The preview card eases toward the cursor instead of snapping to it
    const previewRef = useRef<HTMLDivElement>(null)
    const pos = useRef({ x: 0, y: 0, tx: 0, ty: 0 })
    const raf = useRef(0)
    const openRef = useRef(false)

    const controls = useMemo<PreviewControls>(() => {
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

        const move = (e: React.PointerEvent) => {
            if (e.pointerType !== 'mouse') return
            pos.current.tx = e.clientX + OFFSET_X
            pos.current.ty = e.clientY + OFFSET_Y
            if (!raf.current) raf.current = requestAnimationFrame(loop)
        }

        const show = (nextSrc: string, e: React.PointerEvent) => {
            if (e.pointerType !== 'mouse') return

            // Snap into place only on first open. Between rows, keep gliding.
            if (!openRef.current) {
                const x = e.clientX + OFFSET_X
                const y = e.clientY + OFFSET_Y
                pos.current = { x, y, tx: x, ty: y }
                apply()
            } else {
                move(e)
            }

            if (nextSrc) setSrc(nextSrc)
            openRef.current = Boolean(nextSrc)
            setOpen(Boolean(nextSrc))
        }

        return { show, move }
    }, [])

    const hide = () => {
        openRef.current = false
        setOpen(false)
    }

    useEffect(() => () => cancelAnimationFrame(raf.current), [])

    return (
        <PreviewContext.Provider value={controls}>
            <div onPointerLeave={hide}>{children}</div>

            <div
                ref={previewRef}
                aria-hidden
                className="pointer-events-none fixed left-0 top-0 z-50 hidden md:block"
            >
                <div className={`h-46 w-88 overflow-hidden rounded-xl shadow-[0_24px_60px_-12px_rgba(0,0,0,0.3)] transition-[opacity,transform]  ease-out ${open ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
                    <div className="relative h-full w-full  from-muted to-muted-foreground/30">
                        {src && (
                            <img
                                src={src}
                                alt=""
                                decoding="async"
                                className="h-24 object-cover"
                            />
                        )}
                    </div>
                </div>
            </div>
        </PreviewContext.Provider>
    )
}

export const ProjectBar = ({
    img_src,
    title,
    tagline,
    description,
    link_url,
    year,
}: projectBarProps) => {
    const isGithub = link_url?.toLowerCase().includes('github')
    const Icon = isGithub ? GithubLogoIcon : ArrowUpRightIcon
    const preview = useContext(PreviewContext)

    // Preload so switching rows doesn't wait on the network
    useEffect(() => {
        if (img_src) new window.Image().src = img_src
    }, [img_src])

    const row = (
        <>
            <span className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1">
                    <span className="text-[15px] font-medium tracking-tight text-foreground">
                        {title}
                    </span>
                    {link_url && (
                        <Icon className="size-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    )}
                </span>

                {tagline && (
                    <span className="text-right sm:block  text-sm pr-4 group-hover:opacity-0 text-foreground/60">{tagline}</span>
                )}
            </span>

            {/* 0fr -> 1fr animates the row open without measuring heights */}
            <span
                className="
                    grid grid-rows-[0fr] opacity-0
                    transition-[grid-template-rows,opacity] duration-300 ease-out
                    group-hover:grid-rows-[1fr] group-hover:opacity-100
                    group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100
                    [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100
                "
            >
                <span className="min-h-0 overflow-hidden hidden sm:block text-sm text-foreground/50">
                    <span className="block pt-0.5">{description}</span>
                </span>
            </span>
        </>
    )

    const rowClass =
        'flex flex-col py-0.5 group-hover:py-2 outline-none transition-transform  ease-out group-hover:translate-x-4 group-focus-within:translate-x-2'

    return (
        <HighlightItem forceUpdateBounds>
            <li
                className="group relative opacity-100 transition-opacity group-hover/projects:opacity-40 hover:!opacity-100"
                onPointerEnter={(e) => preview?.show(img_src, e)}
                onPointerMove={(e) => preview?.move(e)}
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
            </li>
        </HighlightItem>
    )
}
