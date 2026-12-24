import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Timeline } from "./Timeline";
import career from "@/app/data/work.json";

type Section = "work" | "education";

const sections = {
  work: {
    label: "Work",
    info: career.career,
    icon: "M5 2h16v20H3V2zm14 18V4H5v16zM7 6h10v2H7zm10 4H7v2h10zM7 14h7v2H7z",
  },
  education: {
    label: "Education",
    info: career.education,
    icon: "M3 3h8v2H3v12h8V5h2v12h8V5h-8V3h10v16H13v2h-2v-2H1V3zm16 7h-4v2h4zm-4-3h4v2h-4zm2 6h-2v2h2z",
  },
} as const;

const Experience = () => {
  const [active, setActive] = useState<Section>("work");
  const [hasClicked, setHasClicked] = useState(false);

  // The active section always sits first, so selecting the other one swaps them.
  const order: Section[] =
    active === "work" ? ["work", "education"] : ["education", "work"];

  return (
    <div className="mx-1 my-6 flex flex-col">
      <LayoutGroup>
        <div className="mb-3 flex items-center gap-2">
          {[order[0], "slash" as const, order[1]].map((id) => {
            // A stable key lets the slash slide along with the tabs.
            if (id === "slash") {
              return (
                <motion.span
                  key="slash"
                  layout="position"
                  aria-hidden="true"
                  className="text-lg text-muted-foreground opacity-20"
                >
                  /
                </motion.span>
              );
            }

            const isActive = id === active;

            return (
              <motion.button
                key={id}
                type="button"
                layout="position"
                onClick={() => {
                  setActive(id);
                  setHasClicked(true);
                }}
                aria-pressed={isActive}
                initial={false}
                animate={{ opacity: isActive ? 1 : 0.2 }}
                whileHover={{ opacity: isActive ? 1 : 0.7 }}
                whileFocus={{ opacity: isActive ? 1 : 0.7 }}
                transition={{ duration: 0.15, ease: "easeIn" }}
                className="flex w-fit cursor-pointer items-center gap-1 rounded-sm text-lg text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                data-cuelume-press={isActive ? undefined : "error"}
                data-cuelume-emphasis="subtle"
              >
                { isActive && (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path fill="currentColor" d={sections[id].icon} />
                  </svg>
                )}
                {sections[id].label}
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>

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