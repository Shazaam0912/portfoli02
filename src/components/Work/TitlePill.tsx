import { motion } from "framer-motion";

interface TitlePillProps {
  title: string;
}

const pillAnimation = {
  rest: { y: "-150%" },
  hover: { y: 0 },
};

export const TitlePill = ({ title }: TitlePillProps) => {
  return (
    // A parent div handles robust centering with flexbox.
    <div className="absolute inset-0 flex justify-center pointer-events-none z-10">
      <motion.div
        variants={pillAnimation}
        // The spring animation is tuned for a smoother, less bouncy effect.
        transition={{ type: "spring", stiffness: 200, damping: 30 }}
        // A subtle inner ring and shadow give the pill a premium, tactile feel.
        className="relative top-4 bg-white text-black text-base font-['Inter'] font-normal px-7 py-3 rounded-full shadow-lg ring-1 ring-black ring-opacity-0 w-fit h-fit"
      >
        {title}
      </motion.div>
    </div>
  );
};
