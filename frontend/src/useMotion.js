import { useLayoutEffect } from 'react';
import { gsap } from 'gsap';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function useMotion(view) {
  useLayoutEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const lenis = new Lenis({ lerp: 0.17, anchors: true, allowNestedScroll: true });
      const tick = (seconds) => lenis.raf(seconds * 1000);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('main [data-enter]', {
        y: 12, opacity: 0, duration: 0.42, stagger: 0.055,
        ease: 'power3.out', clearProps: 'opacity,transform',
      });
    });
    return () => media.revert();
  }, [view]);
}
