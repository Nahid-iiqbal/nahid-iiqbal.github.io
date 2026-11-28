import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export default function PageStage({ children }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.24, 0.76, 1], [0.2, 1, 1, 0.2]);
  const scale = useTransform(scrollYProgress, [0, 0.24, 0.76, 1], [0.95, 1, 1, 0.95]);
  const y = useTransform(scrollYProgress, [0, 0.24, 0.76, 1], [32, 0, 0, -32]);

  return (
    <div ref={ref} className="relative">
      <motion.div
        style={prefersReducedMotion ? undefined : { opacity, scale, y }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
