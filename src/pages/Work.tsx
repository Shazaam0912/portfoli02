import { useState, useMemo, useRef } from "react";
import { motion, Variants } from "framer-motion";
import { ControlsBar } from "@/components/Work/ControlsBar";
import { ProjectsGrid } from "@/components/Work/ProjectsGrid";
import { ProjectsIndex } from "@/components/Work/ProjectsIndex";
import { Footer } from "@/components/layout/Footer";
import { projects } from "@/data/projects";

// AnimatedText component, originally in Hero.tsx
type AnimatedTextProps = {
    text: string;
    el?: 'h1' | 'h2' | 'p';
    className?: string;
    stagger?: number;
    delay?: number;
};

const motionComponents = {
    h1: motion.h1,
    h2: motion.h2,
    p: motion.p,
};

const AnimatedText = ({ text, el = "p", className, stagger = 0.02, delay = 0 }: AnimatedTextProps) => {
    const letters = text.split("");

    const container: Variants = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: stagger, delayChildren: (delay || 0) + 0.2 * i },
        }),
    };

    const child: Variants = {
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring" as const,
                damping: 15,
                stiffness: 80,
            },
        },
        hidden: {
            opacity: 0,
            y: 40,
            transition: {
                type: "spring" as const,
                damping: 15,
                stiffness: 80,
            },
        },
    };

    const MotionComponent = motionComponents[el] || motion.p;

    return (
        <MotionComponent
            variants={container}
            initial="hidden"
            animate="visible"
            className={className}
        >
            {letters.map((letter, index) => (
                <motion.span variants={child} key={index}>
                    {letter === " " ? "\u00A0" : letter}
                </motion.span>
            ))}
        </MotionComponent>
    );
};


const WorkPage = () => {
  const [viewMode, setViewMode] = useState<"grid" | "index">("grid");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const sectionRef = useRef(null);

  const sectionVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
          opacity: 1,
          transition: {
              duration: 0.8,
              ease: "easeInOut",
          },
      },
  };

  const categories = [
    "all", 
    "Brand Identity", 
    "Verbal Identity", 
    "Packaging Design", 
    "Food and Beverage"
  ];

  const filteredProjects = useMemo(() => {
    if (selectedCategory === "all") {
      return projects;
    }
    return projects.filter(project => 
      project.tags?.includes(selectedCategory)
    );
  }, [selectedCategory]);

  return (
      <main>
        {/* Hero Section Content */}
        <motion.section
            ref={sectionRef}
            className="w-full text-black bg-white font-satoshi text-sm"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            style={{ backgroundImage: 'url("/noise.png")' }}
        >
            <motion.div className="mt-16 sm:mt-20">
                <div className="w-full max-w-5xl text-5xl md:text-6xl font-general-sans !leading-snug">
                    <div className="grid grid-cols-2">
                        <div></div>
                        <AnimatedText
                            el="h2"
                            text="I design with intelligence from expressive"
                            className="text-right"
                            stagger={0.025}
                            delay={0.8}
                        />
                    </div>
                    <AnimatedText
                        el="h2"
                        text="animations to advanced AI automation,
from emerging ideas "
                        stagger={0.025}
                        delay={1.4}
                    />
                    <AnimatedText
                        el="h2"
                        text="to evolving digital brands."
                        stagger={0.025}
                        delay={2.0}
                    />
                </div>
            </motion.div>
        </motion.section>
        
        <ControlsBar
          projectCount={filteredProjects.length}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {viewMode === "grid" ? (
          <ProjectsGrid projects={filteredProjects} key={selectedCategory} />
        ) : (
          <ProjectsIndex projects={filteredProjects} key={selectedCategory} />
        )}

      <Footer />
      </main>
  );
};

export default WorkPage;
