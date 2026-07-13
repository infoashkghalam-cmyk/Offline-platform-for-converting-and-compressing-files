import { useState } from "react";
import { useMotionValue } from "motion/react";
import { useCursorListeners } from "./use-cursor-listeners";

/**
 * Hook to manage the global state and position of the custom kinematic cursor.
 */
export function useCursorState() {
  const [isVisible, setIsVisible] = useState(false);
  const [isClickable, setIsClickable] = useState(false);
  const [isHoveringText, setIsHoveringText] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  useCursorListeners({
    mouseX,
    mouseY,
    setIsVisible,
    setIsMouseDown,
    setIsClickable,
    setIsHoveringText
  });

  return {
    isVisible,
    isClickable,
    isHoveringText,
    isMouseDown,
    mouseX,
    mouseY,
  };
}
