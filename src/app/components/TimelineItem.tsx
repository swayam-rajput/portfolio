"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { HighlightItem } from '@/components/ui/highlight';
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
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 sm:flex-nowrap">
                {/*{logo.src && (
                    <img
                        src={logo.src}
                        alt={logo.alt}
                        className="size-4 shrink-0 self-center rounded-[4px]"
                    />
                )}*/}
                <span className="order-1 text-[15px] group-hover:opacity-70 text-foreground">{name}</span>
                <span className="order-3 w-full min-w-0 text-[14px] text-foreground/50 sm:order-2 sm:w-auto sm:truncate">
                    {title}
                </span>

            </span>

            <span className="whitespace-nowrap text-[12px] text-foreground/50 tabular-nums sm:text-[13px]">
                {start}
                {(end || start) && " \u2013 "}
                {end ?? "Present"}
            </span>

            {/* phones: name + caret, title underneath. sm up: one line */}
        </>
    );

    const rowClass =
        "grid w-full transition-all grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 py-2 text-left text-[15px] outline-none focus-visible:underline sm:gap-x-4 sm:py-1 group-hover/tl:translate-x-3 group-hover/tl:pr-6 ";

  return (

        <li className="group/tl">
          <HighlightItem >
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
          </HighlightItem>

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
                    <div className="flex flex-col gap-2 pb-3 pt-1 text-[13px] leading-normal text-foreground/50 sm:pb-2 sm:leading-tight">
                        {description?.map((desc, i) => (
                            <p key={i} className="max-w-prose break-words sm:pl-4">
                                {desc}
                            </p>
                        ))}
                        {links && links.length > 0 && (
                            <div className="flex flex-wrap gap-x-4 gap-y-1 sm:pl-4">
                                {links.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="py-1 text-foreground underline underline-offset-4 sm:py-0 sm:no-underline sm:hover:underline"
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
