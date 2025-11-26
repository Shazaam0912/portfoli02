
import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import React, { useRef, useEffect, useState } from 'react';
import { useSidebar } from "../ui/sidebar";

// --- Interfaces ---

interface GooglyEyesProps {
  /**
   * The width of the component in pixels.
   * @default 120
   */
  size?: number;
  /**
   * Optional class name for the root container.
   */
  className?: string;
}

const GooglyEyes: React.FC<GooglyEyesProps> = ({ size = 120, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // SVG Elements
  const leftPupilRef = useRef<SVGCircleElement>(null);
  const rightPupilRef = useRef<SVGCircleElement>(null);
  const leftScleraRef = useRef<SVGEllipseElement>(null);
  const rightScleraRef = useRef<SVGEllipseElement>(null);

  // --- State ---
  const mouseRef = useRef({ x: 0, y: 0, isInside: false, lastMoveTime: Date.now() });
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  // Physics State
  const physicsRef = useRef({
    left: { x: 0, y: 0, pupilRadius: 18 },
    right: { x: 0, y: 0, pupilRadius: 18 },
  });

  // --- Design Constants ---
  const VIEWBOX_W = 200;
  const VIEWBOX_H = 120;
  
  const EYE_RX = 42; 
  const EYE_RY_OPEN = 58;
  const EYE_RY_BLINK = 2;
  const EYE_RY_SQUINT = 24;
  
  const PUPIL_MIN = 15;
  const PUPIL_MAX = 24;

  const LEFT_EYE_CENTER = { x: 55, y: 60 };
  const RIGHT_EYE_CENTER = { x: 145, y: 60 };
  
  const MAX_MOVEMENT = 20;

  // --- 1. Global Mouse Tracking ---
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { 
        x: e.clientX, 
        y: e.clientY, 
        isInside: true,
        lastMoveTime: Date.now()
      };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { ...mouseRef.current, isInside: false };
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  // --- 2. Blinking Engine ---
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const triggerBlink = () => {
      if (isPressed) return;
      
      setIsBlinking(true);
      
      setTimeout(() => {
        setIsBlinking(false);
        timeout = setTimeout(triggerBlink, Math.random() * 4000 + 2000);
      }, 180);
    };
    
    timeout = setTimeout(triggerBlink, 3000);
    
    return () => clearTimeout(timeout);
  }, [isPressed]);

  // --- 3. Animation & Physics Loop ---
  useEffect(() => {
    let rAF: number;

    const animate = () => {
      if (!containerRef.current || !leftPupilRef.current || !rightPupilRef.current) {
        rAF = requestAnimationFrame(animate);
        return;
      }

      const rect = containerRef.current.getBoundingClientRect();
      if (rect.width === 0) return;
      const scaleX = rect.width / VIEWBOX_W;
      const scaleY = rect.height / VIEWBOX_H;

      const { x: mouseX, y: mouseY, isInside, lastMoveTime } = mouseRef.current;
      const now = Date.now();
      
      const isIdle = isInside && (now - lastMoveTime > 1500);
      
      const getTarget = (eyeCenterX: number, eyeCenterY: number) => {
        let tx = 0, ty = 0;
        if (isInside) {
          const screenEyeX = rect.left + eyeCenterX * scaleX;
          const screenEyeY = rect.top + eyeCenterY * scaleY;
          
          const rawDx = (mouseX - screenEyeX) / scaleX;
          const rawDy = (mouseY - screenEyeY) / scaleY;
          
          const dist = Math.sqrt(rawDx*rawDx + rawDy*rawDy);
          const limit = dist > MAX_MOVEMENT ? MAX_MOVEMENT / dist : 1;
          
          tx = rawDx * limit;
          ty = rawDy * limit;

          if (isIdle) {
            ty += 6;
            tx *= 0.5;
          }
        }
        return { x: tx, y: ty };
      };

      const targetL = getTarget(LEFT_EYE_CENTER.x, LEFT_EYE_CENTER.y);
      const targetR = getTarget(RIGHT_EYE_CENTER.x, RIGHT_EYE_CENTER.y);

      const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
      
      const left = physicsRef.current.left;
      const right = physicsRef.current.right;

      left.x = lerp(left.x, targetL.x, 0.16);
      left.y = lerp(left.y, targetL.y, 0.16);
      right.x = lerp(right.x, targetR.x, 0.12);
      right.y = lerp(right.y, targetR.y, 0.12);

      const velL = Math.sqrt((targetL.x - left.x)**2 + (targetL.y - left.y)**2);
      const targetRadius = Math.max(PUPIL_MIN, Math.min(PUPIL_MAX, PUPIL_MAX - velL * 2));
      
      left.pupilRadius = lerp(left.pupilRadius, targetRadius, 0.1);
      right.pupilRadius = lerp(right.pupilRadius, targetRadius, 0.1);

      const visibility = isBlinking ? 'hidden' : 'visible';
      
      leftPupilRef.current.setAttribute('transform', `translate(${left.x}, ${left.y})`);
      leftPupilRef.current.setAttribute('r', left.pupilRadius.toFixed(2));
      leftPupilRef.current.style.visibility = visibility;

      rightPupilRef.current.setAttribute('transform', `translate(${right.x}, ${right.y})`);
      rightPupilRef.current.setAttribute('r', right.pupilRadius.toFixed(2));
      rightPupilRef.current.style.visibility = visibility;

      rAF = requestAnimationFrame(animate);
    };
    
    rAF = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rAF);
  }, [isBlinking, isPressed]);

  const currentRy = isBlinking ? EYE_RY_BLINK : (isPressed ? EYE_RY_SQUINT : EYE_RY_OPEN);

  return (
    <div
      ref={containerRef}
      className={className}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      style={{
        width: size,
        height: size * (VIEWBOX_H / VIEWBOX_W),
        position: 'relative',
        cursor: 'pointer',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.2))',
      }}
      role="img"
      aria-label="Interactive Eyes"
    >
      <svg
        viewBox={`0 0 ${VIEWBOX_W} ${VIEWBOX_H}`}
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block', overflow: 'visible' }}
      >
        <style>{`
          .sclera { 
            transition: ry 0.12s cubic-bezier(0.25, 0.46, 0.45, 0.94); 
          }
        `}</style>

        {/* --- Left Eye --- */}
        <ellipse
          ref={leftScleraRef}
          className="sclera"
          cx={LEFT_EYE_CENTER.x}
          cy={LEFT_EYE_CENTER.y}
          rx={EYE_RX}
          ry={currentRy}
          fill="none"
          stroke="black"
          strokeWidth="2"
        />
        <circle
          ref={leftPupilRef}
          cx={LEFT_EYE_CENTER.x}
          cy={LEFT_EYE_CENTER.y}
          r={18}
          fill="black"
        />

        {/* --- Right Eye --- */}
        <ellipse
          ref={rightScleraRef}
          className="sclera"
          cx={RIGHT_EYE_CENTER.x}
          cy={RIGHT_EYE_CENTER.y}
          rx={EYE_RX}
          ry={currentRy}
          fill="none"
          stroke="black"
          strokeWidth="2"
        />
        <circle
          ref={rightPupilRef}
          cx={RIGHT_EYE_CENTER.x}
          cy={RIGHT_EYE_CENTER.y}
          r={18}
          fill="black"
        />
      </svg>
    </div>
  );
};


const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Work", href: "/work" },
  { name: "Contact", href: "/contact" },
];

export const Navigation = () => {
  const { state } = useSidebar();
  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1, x: state === "expanded" ? "8rem" : "1.5rem" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-4 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg z-[999]"
    >
      <nav className="flex items-center justify-center px-8 py-3">
        <NavLink to="/" className="mr-12 flex items-center">
          <GooglyEyes size={64} />
        </NavLink>
        <ul className="flex items-center gap-x-12">
          {navLinks.map((link) => (
            <li key={link.name}>
              <NavLink
                to={link.href}
                className={({ isActive }) =>
                  `text-xl font-semibold ${
                    isActive ? "text-blue-600" : "text-black"
                  } hover:text-blue-600 transition-colors`
                }
              >
                {link.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </motion.header>
  );
};
