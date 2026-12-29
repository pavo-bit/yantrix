import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };
export const getLenis = () => lenis;

/** The element that holds a section's place in the page flow (GSAP wraps pinned sections). */
export function sectionAnchor(id: string): HTMLElement | null {
  const el = document.getElementById(id);
  if (!el) return null;
  const parent = el.parentElement;
  return parent?.classList.contains("pin-spacer") ? parent : el;
}

export function scrollToSection(id: string) {
  const target = id === "hero" ? 0 : sectionAnchor(id);
  if (target === null) return;
  if (lenis) lenis.scrollTo(target, { duration: 1.6 });
  else if (target === 0) window.scrollTo({ top: 0 });
  else target.scrollIntoView();
}
