import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowsLeftRightIcon } from "@phosphor-icons/react";
import { Timeline } from "./Timeline";
import career from "@/app/data/work.json";

type Section = "work" | "education";

const sections = {
  work: { label: "Work", info: career.career },
  education: { label: "Education", info: career.education },
} as const;

const Experience = () => {
  const [active, setActive] = useState<Section>("work");
  const next: Section = active === "work" ? "education" : "work";

  return (
    <div className="mx-1 my-6 flex flex-col">
      <button
        type="button"
        onClick={() => setActive(next)}
        aria-label={`Showing ${sections[active].label}. Switch to ${sections[next].label}`}
        className="group mb-3 flex w-fit cursor-pointer items-center gap-1.5 text-base  outline-none transition-all hover:text-foreground focus-visible:text-foreground"
        data-cuelume-press="error"
        data-cuelume-emphasis="subtle"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="text-lg flex text-muted-foreground items-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
            {sections[active].label === 'Education' ? <path fill="currentColor" d="M3 3h8v2H3v12h8V5h2v12h8V5h-8V3h10v16H13v2h-2v-2H1V3zm16 7h-4v2h4zm-4-3h4v2h-4zm2 6h-2v2h2z" /> :<path fill="currentColor" d="M5 2h16v20H3V2zm14 18V4H5v16zM7 6h10v2H7zm10 4H7v2h10zM7 14h7v2H7z"/>
            }
            </svg>
            {sections[active].label}
          </motion.span>
        </AnimatePresence>
        {/*<ArrowsLeftRightIcon className="size-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100" />*/}
      </button>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <Timeline info={sections[active].info} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Experience;
