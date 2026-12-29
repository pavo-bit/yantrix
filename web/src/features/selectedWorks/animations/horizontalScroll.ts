import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

export const initHorizontalScroll = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  progressRef?: React.RefObject<HTMLDivElement | null>,
  onIndexChange?: (index: number) => void,
  totalItems = 0
) => {
  if (!containerRef.current || !wrapperRef.current) return;

  gsap.registerPlugin(ScrollTrigger);

  const container = containerRef.current;
  const wrapper = wrapperRef.current;

  // Recalculated on every refresh, so resizing stays correct
  const distance = () => Math.max(0, wrapper.scrollWidth - window.innerWidth);

  const ctx = gsap.context(() => {
    gsap.to(wrapper, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: container,
        pin: true,
        scrub: 1, // Smooth scrubbing
        end: () => `+=${distance()}`,
        onUpdate: (self) => {
          if (progressRef?.current) {
            progressRef.current.style.transform = `scaleX(${self.progress})`;
          }
          if (onIndexChange && totalItems > 0) {
            const idx = Math.min(
              totalItems,
              Math.max(1, Math.round(self.progress * (totalItems - 1)) + 1)
            );
            onIndexChange(idx);
          }
        },
        invalidateOnRefresh: true, // Recalculates on resize
      },
    });
  }, containerRef);

  return () => ctx.revert();
};
