import data from "../data/projects.json";
import { ProjectCard } from "./ProjectCard";
import { useState } from "react";
import { ProjectBar, ProjectPreview } from "./ProjectBar";
import { Highlight, HighlightItem } from "@/components/ui/highlight";

export interface Project {
    img_src: string;
    title: string;
    description: string;
    tech_stack: string[];
    link: string;
    link_url: string;
}

interface Props {
    limit?: number;
    compact?: boolean;
}

const projects = data as Project[];

// How many projects get the big image card on the full page. The rest become compact rows.
const FEATURED_COUNT = 100;

// Filters are derived from the data you already have, so no new fields are needed.
const FILTERS: Record<string, (p: Project) => boolean> = {
    all: () => true,
    ai: (p) => p.tech_stack.some((t) => ["RAG", "Ollama", "Hugging Face", "LangGraph"].includes(t)),
    cli: (p) => /\b(CLI|TUI|terminal)\b/i.test(p.description),
    web: (p) => p.tech_stack.some((t) => ["NextJS", "Django"].includes(t)),
};



export const Projects = ({ limit, compact = false }: Props) => {
    const [filter, setFilter] = useState<string>("all");

    if (limit) {
        const visibleProjects = projects.slice(0, limit);

        if (compact) {
          return (
              <ProjectPreview>

                <ul className='group/projects '>
                <Highlight exitDelay={-0.55} className="rounded-lg focus-visible:bg-background/10" hover mode='parent' controlledItems>

                      {visibleProjects.map((project) => (
                          <ProjectBar
                              key={project.title}
                              {...project}
                          />
                      ))}
                </Highlight>
                </ul>
              </ProjectPreview>
            );
        }

        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {visibleProjects.map((project) => (
                    <ProjectCard key={project.title} {...project} />
                ))}
            </div>
        );
    }

    // Keep the rest of your existing full-page implementation unchanged.

    // Full page: filters, featured cards, then compact rows.
    const filtered = projects.filter(FILTERS[filter]);
    const featured = filtered.slice(0, FEATURED_COUNT);
    const rest = filtered.slice(FEATURED_COUNT);

    return (
        <div className="flex flex-col gap-12">

            {featured.length > 0 && (
                <section>
                  <div className="flex mb-5 items-center justify-between">


                    <nav aria-label="Filter projects" className="-ml-2 text-sm">
                      <Highlight
                        
                        mode="parent"
                        controlledItems
                        containerClassName="flex flex-row gap-1"
                      >
                        {Object.keys(FILTERS).map((key) => (
                          <HighlightItem key={key} activeClassName="bg-ring/10" data-cuelume-press="select">
                            <button
                              type="button"
                              aria-pressed={filter === key}
                              onClick={() => setFilter(key)}
                              className="relative flex cursor-pointer px-2 py-0.5"
                            >
                              <span
                                className={`lowercase transition hover:text-foreground ${
                                  filter === key ? "text-muted-foreground " : "text-muted-foreground"
                                }`}
                              >
                                {key}
                              </span>
                              {/*{filter === key && <span>({filtered.length})</span>}*/}
                            </button>
                          </HighlightItem>
                        ))}
                      </Highlight>
                    </nav>
                  </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {featured.map((project) => (
                            <ProjectCard key={project.title} {...project} />
                        ))}
                    </div>
                </section>
            )}

            {rest.length > 0 && (
                <section>
                    <h2 className="mb-3 font-mono text-xs uppercase tracking-wide text-muted-foreground">
                        more
                    </h2>

                    <ul className="">
                        {rest.map((project) => (
                          <ProjectBar
                                key={project.title}
                                {...project}
                            />
                        ))}
                    </ul>
                </section>
            )}

            {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground">Nothing matches that filter.</p>
            )}
        </div>
    );
};
