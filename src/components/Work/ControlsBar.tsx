import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useRef, useEffect } from "react";

interface ControlsBarProps {
  projectCount: number;
  viewMode: "grid" | "index";
  onViewModeChange: (mode: "grid" | "index") => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const ControlsBar = ({ 
  projectCount, 
  viewMode, 
  onViewModeChange,
  categories,
  selectedCategory,
  onCategoryChange
}: ControlsBarProps) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formatCategoryName = (category: string) => {
    if (category === "all") return "All";
    return category.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="flex items-center justify-between mb-16 px-8"
    >
      {/* Left Section: Project Count and View Toggle */}
      <div className="flex items-center gap-4">
        <motion.div
          key={projectCount}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-center w-14 h-14 rounded-full bg-blue-700 text-white shadow-lg"
        >
          <span className="text-xl font-bold">{projectCount}</span>
        </motion.div>

        <div className="flex items-center gap-2 bg-white rounded-full p-2 shadow-lg">
          <Button
            variant="ghost"
            onClick={() => onViewModeChange("grid")}
            className={`rounded-full px-7 py-2.5 text-xl font-semibold transition-colors h-auto ${
              viewMode === "grid"
                ? "text-blue-700"
                : "text-black hover:text-blue-700"
            }`}
            aria-pressed={viewMode === "grid"}
          >
            Grid
          </Button>
          <Button
            variant="ghost"
            onClick={() => onViewModeChange("index")}
            className={`rounded-full px-7 py-2.5 text-xl font-semibold transition-colors h-auto ${
              viewMode === "index"
                ? "text-blue-700"
                : "text-black hover:text-blue-700"
            }`}
            aria-pressed={viewMode === "index"}
          >
            Index
          </Button>
        </div>
      </div>

      {/* Right Section: Category Filter Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="flex items-center justify-between bg-neutral-100 rounded-full px-9 py-4 text-2xl font-bold text-black transition-colors min-w-[220px] gap-4 shadow-lg"
          aria-expanded={isDropdownOpen}
        >
          <span>{formatCategoryName(selectedCategory)}</span>
          <motion.div
            animate={{ rotate: isDropdownOpen ? 180 : 0 }}
            transition={{ duration: 0.3 }}
          >
            <ChevronDown className="w-8 h-8" />
          </motion.div>
        </button>

        <AnimatePresence>
          {isDropdownOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute right-0 mt-2 w-full bg-neutral-100 rounded-3xl shadow-xl overflow-hidden z-50"
            >
              <div className="py-2.5">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => {
                      onCategoryChange(category);
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full px-9 py-4 text-2xl text-left transition-colors ${
                      selectedCategory === category
                        ? "text-blue-700"
                        : "text-black hover:bg-black/5"
                    }`}
                  >
                    {formatCategoryName(category)}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
