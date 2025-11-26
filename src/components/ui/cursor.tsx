import { motion, useSpring } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const CURSOR_SIZE = 80;

const LEFT_EYE_CENTER = { x: 25, y: 30 };
const RIGHT_EYE_CENTER = { x: 55, y: 30 };
const EYE_RX = 12;
const EYE_RY_MAX = 12;
const EYE_RY_MIN = 2;
const PUPIL_RX = 4;
const PUPIL_RY = 4;

export const Cursor = () => {
  const [isMounted, setIsMounted] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const mousePosition = useRef({ x: 0, y: 0 });
  const cursorRef = useRef<HTMLDivElement>(null);
  const leftScleraRef = useRef<SVGEllipseElement>(null);
  const rightScleraRef = useRef<SVGEllipseElement>(null);

  const springConfig = { damping: 30, stiffness: 200, mass: 0.5 };

  const dx = useSpring(0, springConfig);
  const dy = useSpring(0, springConfig);
  const angle = useSpring(0, springConfig);
  const currentRy = useSpring(EYE_RY_MAX, {
    damping: 20,
    stiffness: 300,
  });

  useEffect(() => {
    setIsMounted(true);
    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener("mousemove", handleMouseMove);

    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      currentRy.set(EYE_RY_MIN);
      setTimeout(() => {
        currentRy.set(EYE_RY_MAX);
        setIsBlinking(false);
      }, 150);
    }, 5000);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      clearInterval(blinkInterval);
    };
  }, [currentRy]);

  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      if (cursorRef.current) {
        const { x, y } = mousePosition.current;
        const cursorRect = cursorRef.current.getBoundingClientRect();
        const cursorCenter = {
          x: cursorRect.left + cursorRect.width / 2,
          y: cursorRect.top + cursorRect.height / 2,
        };

        const newDx = x - cursorCenter.x;
        const newDy = y - cursorCenter.y;
        dx.set(newDx);
        dy.set(newDy);

        const newAngle = (Math.atan2(newDy, newDx) * 180) / Math.PI;
        angle.set(newAngle);

        if (leftScleraRef.current && rightScleraRef.current) {
          const leftScleraRect = leftScleraRef.current.getBoundingClientRect();
          const rightScleraRect = rightScleraRef.current.getBoundingClientRect();

          const leftPupilCenter = {
            x: leftScleraRect.left + leftScleraRect.width / 2,
            y: leftScleraRect.top + leftScleraRect.height / 2,
          };
          const rightPupilCenter = {
            x: rightScleraRect.left + rightScleraRect.width / 2,
            y: rightScleraRect.top + rightScleraRect.height / 2,
          };

          const leftPupilDx = x - leftPupilCenter.x;
          const leftPupilDy = y - leftPupilCenter.y;
          const rightPupilDx = x - rightPupilCenter.x;
          const rightPupilDy = y - rightPupilCenter.y;

          const leftPupilTranslateX =
            (leftPupilDx / window.innerWidth) * (EYE_RX - PUPIL_RX) * 50;
          const leftPupilTranslateY =
            (leftPupilDy / window.innerHeight) * (EYE_RY_MAX - PUPIL_RY) * 50;
          const rightPupilTranslateX =
            (rightPupilDx / window.innerWidth) * (EYE_RX - PUPIL_RX) * 50;
          const rightPupilTranslateY =
            (rightPupilDy / window.innerHeight) * (EYE_RY_MAX - PUPIL_RY) * 50;

          const leftPupil = document.getElementById("left-pupil");
          const rightPupil = document.getElementById("right-pupil");

          if (leftPupil && rightPupil) {
            leftPupil.style.transform = `translate(${Math.min(
              EYE_RX - PUPIL_RX,
              Math.max(-(EYE_RX - PUPIL_RX), leftPupilTranslateX)
            )}px, ${Math.min(
              EYE_RY_MAX - PUPIL_RY,
              Math.max(-(EYE_RY_MAX - PUPIL_RY), leftPupilTranslateY)
            )}px)`;

            rightPupil.style.transform = `translate(${Math.min(
              EYE_RX - PUPIL_RX,
              Math.max(-(EYE_RX - PUPIL_RX), rightPupilTranslateX)
            )}px, ${Math.min(
              EYE_RY_MAX - PUPIL_RY,
              Math.max(-(EYE_RY_MAX - PUPIL_RY), rightPupilTranslateY)
            )}px)`;
          }
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [dx, dy, angle]);

  if (!isMounted) return null;

  return (
    <motion.div
      ref={cursorRef}
      className="fixed top-0 left-0 pointer-events-none z-[9999]"
      style={{
        width: CURSOR_SIZE,
        height: CURSOR_SIZE,
        x: dx,
        y: dy,
      }}
    >
      <svg
        width={CURSOR_SIZE}
        height={CURSOR_SIZE}
        viewBox={`0 0 ${CURSOR_SIZE} ${CURSOR_SIZE}`}
        style={{
          transform: `rotate(${angle.get()}deg)`,
          transition: "transform 0.2s ease-out",
        }}
      >
        {/* Left Eye */}
        <ellipse
          ref={leftScleraRef}
          className="sclera"
          cx={LEFT_EYE_CENTER.x}
          cy={LEFT_EYE_CENTER.y}
          rx={EYE_RX}
          ry={currentRy}
          fill="white"
          stroke="black"
          strokeWidth="2"
        />
        <g id="left-pupil">
          <ellipse
            className="pupil"
            cx={LEFT_EYE_CENTER.x}
            cy={LEFT_EYE_CENTER.y}
            rx={PUPIL_RX}
            ry={PUPIL_RY}
            fill="black"
          />
        </g>

        {/* Right Eye */}
        <ellipse
          ref={rightScleraRef}
          className="sclera"
          cx={RIGHT_EYE_CENTER.x}
          cy={RIGHT_EYE_CENTER.y}
          rx={EYE_RX}
          ry={currentRy}
          fill="white"
          stroke="black"
          strokeWidth="2"
        />
        <g id="right-pupil">
          <ellipse
            className="pupil"
            cx={RIGHT_EYE_CENTER.x}
            cy={RIGHT_EYE_CENTER.y}
            rx={PUPIL_RX}
            ry={PUPIL_RY}
            fill="black"
          />
        </g>
      </svg>
    </motion.div>
  );
};
