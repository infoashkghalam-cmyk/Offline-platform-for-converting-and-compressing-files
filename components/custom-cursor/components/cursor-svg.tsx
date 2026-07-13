import { motion, MotionValue } from "motion/react";

interface CursorSvgProps {
  isVisible: boolean;
  isClickable: boolean;
  isHoveringText: boolean;
  isMouseDown: boolean;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export function CursorSvg({
  isVisible,
  isClickable,
  isHoveringText,
  isMouseDown,
  mouseX,
  mouseY,
}: CursorSvgProps) {
  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[9999] hidden sm:block will-change-transform"
      style={{
        x: mouseX,
        y: mouseY,
        opacity: isVisible ? 1 : 0,
      }}
    >
      <motion.div
        animate={{
          rotateX: isMouseDown ? 25 : 0,
          rotateY: isMouseDown ? -25 : 0,
          rotateZ: isHoveringText ? 15 : (isClickable ? -5 : 0),
          scale: isClickable ? 1.1 : 1,
        }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        style={{
          originX: 0.146,
          originY: 0.089,
          marginLeft: "-9px",
          marginTop: "-2.86px",
        }}
      >
        <svg width="32" height="32" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_8px_16px_rgba(0,0,0,0.5)]">
          <path
            d="M4.093 2.502a1.08 1.08 0 0 1 1.405-1.405l20.407 8.163a1.08 1.08 0 0 1 .032 1.996l-8.547 4.274-4.274 8.547a1.08 1.08 0 0 1-1.996-.032L4.093 2.502Z"
            fill="url(#cursor-gradient)"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="cursor-gradient" x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
              <stop stopColor="rgba(255,255,255,1)" />
              <stop offset="1" stopColor="rgba(200,200,210,0.7)" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
    </motion.div>
  );
}

