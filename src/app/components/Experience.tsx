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
            className="text-lg text-muted-foreground"
          >
            {sections[active].label}
          </motion.span>
        </AnimatePresence>
        <ArrowsLeftRightIcon className="size-3.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100" />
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
