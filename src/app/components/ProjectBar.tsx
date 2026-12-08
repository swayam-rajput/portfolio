import Link from "next/link";
import {
    GithubLogoIcon,
    ArrowBendUpRightIcon,
} from "@phosphor-icons/react";

export interface projectBarProps {
    img_src: string;
    title: string;
    description: string;
    link: string;
    link_url: string;
}

export const ProjectBar = ({
    img_src,
    title,
    description,
    link,
    link_url,
}: projectBarProps) => {
    const isGithub = link_url?.toLowerCase().includes("github");

    return (
        <li className="group relative px-2">
            {/* Background = foreground color (visible text color), hidden at bottom, grows UP on hover */}
            <div className="absolute inset-x-0 bottom-0 h-0 bg-foreground/5 rounded-md transition-all duration-500 ease-[cubic-bezier(0.175, 0.885, 0.32, 1.275)] group-hover:h-full" />

            {/* Content above background */}
            <div className="relative z-10 flex items-center gap-3 py-2.5">

                {/* Thumbnail */}
                <div className="size-11 shrink-0 overflow-hidden rounded border border-border/50 bg-muted/30 flex-shrink-0">
                    {img_src ? (
                        <img
                            src={img_src}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                        </div>
                    )}
                </div>

                {/* Project details */}
                <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-0.5">
                        {/* Title row */}
                        <div className="flex items-center gap-1">
                            {link_url ? (
                                <Link
                                    href={link_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-1 transition-colors duration-200"
                                    aria-label={`View ${title} on ${isGithub ? 'GitHub' : 'external site'}`}
                                >
                                    {/* Text: foreground → background on hover (inverts) */}
                                    <span className="text-sm font-medium tracking-tight text-foreground transition-colors duration-300 ">
                                        {title}
                                    </span>

                                    {isGithub ? (
                                        <GithubLogoIcon
                                            className="size-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 "
                                            weight="regular"
                                        />
                                    ) : (
                                        <ArrowBendUpRightIcon
                                            className="size-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 "
                                            weight="regular"
                                        />
                                    )}
                                </Link>
                            ) : (
                                <span className="text-sm font-medium tracking-tight text-foreground transition-colors duration-300 ">{title}</span>
                            )}
                        </div>

                        {/* Description */}
                        <p
                            className="truncate text-xs text-muted-foreground transition-colors duration-300 /70"
                        >
                            {description}
                        </p>
                    </div>
                </div>
            </div>
        </li>
    );
};
