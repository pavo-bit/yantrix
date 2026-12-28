import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";

export const initHorizontalScroll = (
  containerRef: React.RefObject<HTMLDivElement | null>,
  wrapperRef: React.RefObject<HTMLDivElement | null>
) => {
  if (!containerRef.current || !wrapperRef.current) return;

  gsap.registerPlugin(ScrollTrigger);

  const container = containerRef.current;
  const wrapper = wrapperRef.current;

  // Calculate how far to scroll
  const scrollWidth = wrapper.scrollWidth - window.innerWidth;

  const ctx = gsap.context(() => {
    gsap.to(wrapper, {
      x: -scrollWidth,
      ease: "none",
      scrollTrigger: {
        trigger: container,
        pin: true,
        scrub: 1, // Smooth scrubbing
        end: () => `+=${scrollWidth}`,
        invalidateOnRefresh: true, // Recalculates on resize
      },
    });
  }, container);

  return () => ctx.revert();
};
