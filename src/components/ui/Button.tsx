import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface SharedProps {
  children: ReactNode;
  variant?: ButtonVariant;
  external?: boolean;
  showArrow?: boolean;
  className?: string;
}

type LinkButtonProps = SharedProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: never;
  };

export type ButtonProps = LinkButtonProps | NativeButtonProps;

function DirectionalArrow({ external }: { external: boolean }) {
  return (
    <span className={styles.arrow} aria-hidden="true">
      {external ? (
        <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
          <path
            d="M3.5 10.5L10.5 3.5M10.5 3.5H5M10.5 3.5V9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M2.5 7H11.5M11.5 7L7.5 3M11.5 7L7.5 11"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
        </svg>
      )}
    </span>
  );
}

/**
 * Editorial CTA primitive rendering either a semantic link or button with directional feedback.
 */
export function Button(props: ButtonProps) {
  const {
    children,
    variant = 'primary',
    external = false,
    showArrow = true,
    className,
    ...rest
  } = props;

  const classes = [styles.button, styles[variant], className].filter(Boolean).join(' ');

  if ('href' in props && props.href !== undefined) {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        {...anchorProps}
        href={props.href}
        className={classes}
        data-external={external ? 'true' : undefined}
        target={external ? '_blank' : anchorProps.target}
        rel={external ? 'noopener noreferrer' : anchorProps.rel}
      >
        <span>{children}</span>
        {showArrow ? <DirectionalArrow external={external} /> : null}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type={buttonProps.type ?? 'button'}
      {...buttonProps}
      className={classes}
    >
      <span>{children}</span>
      {showArrow ? <DirectionalArrow external={false} /> : null}
    </button>
  );
}
