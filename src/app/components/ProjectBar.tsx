
import Link from "next/link";
import {
    GithubLogoIcon,
    ArrowBendUpRightIcon,
} from "@phosphor-icons/react";

export interface ProjectBarProps {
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
}: ProjectBarProps) => {
    const isGithub = link_url?.toLowerCase().includes("github");

    return (
        <li className="group mr-2">
            <div className="flex items-center gap-3 py-3">

                {/* Thumbnail */}
                <div className="size-12 shrink-0 overflow-hidden rounded-sm border border-border/60 bg-muted/40">
                    {img_src ? (
                        <img
                            src={img_src}
                            alt={title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full w-full flex-col justify-center gap-1.5 p-2.5">
                            <div className="h-1 w-3 rounded-full bg-muted-foreground/30" />
                            <div className="h-px w-full bg-muted-foreground/20" />
                            <div className="h-px w-3/4 bg-muted-foreground/20" />
                        </div>
                    )}
                </div>

                {/* Project details */}
                <div className="min-w-0 flex-1">
                    <div className=" text-base font-medium tracking-tight">
                        {link_url ? (
                            <Link
                                href={link_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1"
                            >
                                {title}

                                {isGithub ? (
                                    <GithubLogoIcon
                                        className="size-4 opacity-0 transition-opacity group-hover:opacity-100"

                                    />
                                ) : (
                                  <ArrowBendUpRightIcon
                                        className="size-4 opacity-0 transition-opacity group-hover:opacity-100"
                                        weight="regular"
                                    />
                                )}
                            </Link>
                        ) : (
                            title
                        )}
                    </div>

                    <p
                        title={description}
                        className="truncate line-clamp-2 text-sm text-muted-foreground"
                    >
                        {description}
                    </p>
                </div>
            </div>
        </li>
    );
};
