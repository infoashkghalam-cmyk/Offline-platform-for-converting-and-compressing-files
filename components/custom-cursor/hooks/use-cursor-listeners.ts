import { useEffect, useRef } from "react";
import { MotionValue } from "motion/react";
import { 
  isTouchDevice, 
  checkClickable, 
  checkHoveringText 
} from "./utils/cursor-detection";

interface CursorListenersProps {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  setIsVisible: (visible: boolean) => void;
  setIsMouseDown: (down: boolean) => void;
  setIsClickable: (clickable: boolean) => void;
  setIsHoveringText: (hovering: boolean) => void;
}

export function useCursorListeners({
  mouseX,
  mouseY,
  setIsVisible,
  setIsMouseDown,
  setIsClickable,
  setIsHoveringText
}: CursorListenersProps) {
  const isVisibleRef = useRef(false);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isTouchDevice()) return;

    const onMouseMove = (e: MouseEvent) => {
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    
    const onMouseLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };
    
    const onMouseEnter = () => {
      isVisibleRef.current = true;
      setIsVisible(true);
    };
    
    const onMouseDownEvent = () => setIsMouseDown(true);
    const onMouseUpEvent = () => setIsMouseDown(false);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });
    document.addEventListener("mouseenter", onMouseEnter, { passive: true });
    document.addEventListener("mousedown", onMouseDownEvent, { passive: true });
    document.addEventListener("mouseup", onMouseUpEvent, { passive: true });
    
    const handleMouseOver = (e: MouseEvent) => {
      if (isScrollingRef.current) return;
      const target = e.target as HTMLElement;
      const clickable = checkClickable(target);
      setIsClickable(clickable);
      setIsHoveringText(checkHoveringText(target, clickable));
    };

    const onScroll = () => {
      if (!isScrollingRef.current) {
        isScrollingRef.current = true;
        setIsClickable(false);
        setIsHoveringText(false);
      }
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false;
      }, 100);
    };
    
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.body.style.cursor = 'none';

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("mousedown", onMouseDownEvent);
      document.removeEventListener("mouseup", onMouseUpEvent);
      document.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("scroll", onScroll);
      
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      document.body.style.cursor = 'auto';
    };
  }, [mouseX, mouseY, setIsVisible, setIsMouseDown, setIsClickable, setIsHoveringText]);
}
