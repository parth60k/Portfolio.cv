import type { ReactNode } from 'react';
import styles from './Container.module.css';

export type ContainerSize = 'narrow' | 'default' | 'wide';
export type ContainerElement = 'div' | 'section' | 'header' | 'footer';

export interface ContainerProps {
  children: ReactNode;
  size?: ContainerSize;
  as?: ContainerElement;
  className?: string;
}

/**
 * Centered responsive width container with consistent editorial gutters.
 */
export function Container({
  children,
  size = 'default',
  as: Component = 'div',
  className,
}: ContainerProps) {
  const classes = [styles.container, styles[size], className].filter(Boolean).join(' ');

  return <Component className={classes}>{children}</Component>;
}
