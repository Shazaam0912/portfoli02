import { motion } from "framer-motion";
import { Project } from "@/types/project";
import { useState, useEffect } from "react";
import { TitlePill } from "./TitlePill";
import { useCursorStore } from "@/hooks/use-cursor-store";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export const ProjectCard = ({ project, index }: ProjectCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { setIsHovering } = useCursorStore();

  useEffect(() => {
    let imageInterval: NodeJS.Timeout;
    if (isHovered) {
      imageInterval = setInterval(() => {
        setCurrentImageIndex(prevIndex => (prevIndex + 1) % project.thumbnails.length);
      }, 1000); // 1 second interval
    } else {
      setCurrentImageIndex(0);
    }

    return () => clearInterval(imageInterval);
  }, [isHovered, project.thumbnails.length]);

  return (
    <motion.article
      initial="rest"
      whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: index * 0.1 } }}
      viewport={{ once: true, margin: "-100px" }}
      whileHover="hover"
      variants={{
        rest: { scale: 1, y: 0 },
        hover: { scale: 0.97, y: -5 },
      }}
      className="group relative bg-white shadow-card-sm hover:shadow-card-hover rounded-2xl"
      onMouseEnter={() => {
        setIsHovered(true);
        setIsHovering(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setIsHovering(false);
      }}
    >
      <div className="relative overflow-hidden rounded-2xl">
        <TitlePill title={project.title} />
        
        <a
          href={`/projects/${project.id}`}
          className="block relative aspect-square"
        >
          <img
            src={project.thumbnails[currentImageIndex]}
            alt={project.alt}
            key={currentImageIndex} // Add key to force re-render
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </a>
      </div>
    </motion.article>
  );
};
