import type { ReactNode } from 'react';
import { m } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  mode?: 'mount' | 'viewport';
  as?: 'div' | 'span';
  className?: string;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Restrained entrance transition that immediately disables movement
 * when the user prefers reduced motion.
 */
export function Reveal({
  children,
  delay = 0,
  duration = 0.55,
  y = 14,
  mode = 'viewport',
  as = 'div',
  className,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  const Component = as === 'span' ? m.span : m.div;

  if (mode === 'mount') {
    return (
      <Component
        className={className}
        initial={{ opacity: 0.01, y }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </Component>
    );
  }

  return (
    <Component
      className={className}
      initial={{ opacity: 0.01, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </Component>
  );
}
