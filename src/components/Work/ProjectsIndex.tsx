
import { motion, AnimatePresence } from "framer-motion";
import { Project } from "@/types/project";
import { useState } from "react";

interface ProjectsIndexProps {
  projects: Project[];
}

export const ProjectsIndex = ({ projects }: ProjectsIndexProps) => {
  return (
    // Increased horizontal padding for better spacing on wider screens
    <div className="px-12 mb-24 bg-white">
      {/* Removed max-w-6xl and mx-auto to allow the component to fill the width */}
      <motion.div layout className="border-t">
        <AnimatePresence mode="popLayout">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                duration: 0.3,
                delay: index * 0.03,
                layout: { duration: 0.3 },
              }}
            >
              <ProjectIndexItem project={project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const ProjectIndexItem = ({ project }: { project: Project }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <a
      href={`/projects/${project.id}`}
      className="block relative border-b transition-colors hover:bg-muted/50"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Adjusted column spans for a more balanced layout */}
      <div className="grid grid-cols-12 items-center gap-6 py-6">
        <div className="col-span-5">
          <h3 className="text-lg font-medium text-foreground">
            {project.title}
          </h3>
        </div>
        <div className="col-span-5">
          {project.subtitle && (
            <p className="text-base text-muted-foreground">{project.subtitle}</p>
          )}
        </div>
        <div className="col-span-2 text-right">
          {project.year && (
            <span className="text-base text-muted-foreground">
              {project.year}
            </span>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isHovered && (
          <motion.div
            /* Centered the hover image for a better visual effect */
            className="absolute top-1/2 left-1/2 transform -translate-y-1/2 -translate-x-1/2 w-80 h-60 pointer-events-none"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <img
              src={project.thumbnails[0]}
              alt={project.alt}
              className="w-full h-full object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </a>
  );
};
