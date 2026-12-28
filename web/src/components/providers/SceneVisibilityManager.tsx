"use client";

import { useEffect, useRef, useState, ReactNode, createContext, useContext } from "react";

interface SceneVisibilityProps {
  children: ReactNode;
  sceneName: string;
}

export const VisibilityContext = createContext(true);
export const useVisibility = () => useContext(VisibilityContext);

export function SceneVisibilityManager({ children, sceneName }: SceneVisibilityProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: "100px" } // Keep rendering slightly off-screen to avoid pop-in
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full relative" data-scene={sceneName}>
      <VisibilityContext.Provider value={isVisible}>
        {children}
      </VisibilityContext.Provider>
    </div>
  );
}
