"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

interface Prop {
    name: string;
    href: string;
    title: string;
    logo: { src: string | null; type: string | null; alt: string };
    start: string;
    end?: string;
    description?: string[];
    links?: { name: string; href: string }[];
}

const TimelineItem = ({
    name,
    href,
    title,
    logo,
    start,
    end,
    description,
    links,
}: Prop) => {
    const [isOpen, setIsOpen] = useState(false);
    const panelId = useId();

    const hasContent =
        (description && description.length > 0) || (links && links.length > 0);

    const row = (
        <>
            <span className="flex min-w-0 items-baseline gap-2">
                {/*{logo.src && (
                    <img
                        src={logo.src}
                        alt={logo.alt}
                        className="size-4 shrink-0 self-center rounded-[4px]"
                    />
                )}*/}
                <span className=" text-[15px] text-foreground">{name}</span>
                <span className="truncate text-[14px] text-foreground/50">{title}</span>
                {hasContent && (
                    <motion.span
                        initial={false}
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ type: "spring", stiffness: 480, damping: 28 }}
                        className={`inline-flex shrink-0 self-center text-foreground/40 transition-opacity duration-200 group-hover:opacity-100 ${
                            isOpen ? "opacity-100" : "opacity-0"
                        }`}
                    >
                        <CaretDownIcon className="size-3" />
                    </motion.span>
                )}
            </span>

            <span className="shrink-0 text-foreground/50 tabular-nums">
                {start}
                {(end || start) && " \u2013 "}
                {end ?? "Present"}
            </span>
        </>
    );

    const rowClass =
        "group flex w-full items-baseline justify-between gap-4 py-1 text-left text-[15px] outline-none focus-visible:underline";

    return (
        <li>
            {hasContent ? (
                <button
                    type="button"
                    className={`${rowClass} cursor-pointer`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setIsOpen((o) => !o)}
                >
                    {row}
                </button>
            ) : href ? (
                <Link
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={rowClass}
                >
                    {row}
                </Link>
            ) : (
                <div className={rowClass}>{row}</div>
            )}

            {hasContent && (
                <motion.div
                    id={panelId}
                    initial={false}
                    animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                    transition={{
                        height: { duration: 0.3, ease: "easeOut" },
                        opacity: { duration: 0.2, ease: "easeOut" },
                    }}
                    className="overflow-hidden"
                    // keeps collapsed links out of the tab order
                    inert={!isOpen}
                >
                    <div className="flex flex-col gap-2 pb-2 pt-1 text-[13px] leading-tight text-foreground/50">
                        {description?.map((desc, i) => (
                            <p key={i} className="pl-4 max-w-prose">
                                {desc}
                            </p>
                        ))}
                        {links && links.length > 0 && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {links.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-foreground underline-offset-4 hover:underline"
                                    >
                                        {link.name}
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
        </li>
    );
};

export default TimelineItem;
