"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/** Shows its content shortly before it scrolls into view, and keeps it. */
export function WhenNear({
  distance,
  fallback,
  className = "",
  children,
}: {
  /** How far outside the screen loading starts, in pixels. */
  distance: number;
  /** Should be about as high as the content, so that the page does not jump. */
  fallback: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: `${distance}px` },
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, [distance]);

  return (
    <div ref={containerRef} className={`min-w-0 ${className}`}>
      {isNear ? children : fallback}
    </div>
  );
}
