import React from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { RADIUS, SPACING, MOTION, FOCUS } from '../../design-system/tokens';
import { SpatialAnimatedIcon } from './SpatialAnimatedIcon';

/**
 * SpatialButton - Tactile button with spatial elevation and glow.
 * The canonical button primitive for all button actions in HackMatch.
 * Supports polymorphic rendering (button, Link, or a) and responsive sizing.
 */
export const SpatialButton = React.forwardRef(({
  as: ComponentOverride = null,
  to = null,
  href = null,
  variant = 'primary',      // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link'
  size = 'md',              // 'sm' | 'md' | 'lg'
  icon: Icon = null,
  iconPosition = 'left',    // 'left' | 'right'
  loading = false,
  isLoading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  children,
  type = 'button',
  ...props
}, ref) => {
  const isSpinning = Boolean(loading || isLoading);
  const isDisabled = Boolean(disabled || isSpinning);

  const baseStyles = `group relative inline-flex items-center justify-center whitespace-nowrap overflow-hidden font-semibold rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none ${FOCUS.ring} ${MOTION.reducedMotion} hover:-translate-y-0.5 active:translate-y-[1px] active:scale-[0.985] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:transform-none`;

  const sizeStyles = {
    sm: `${SPACING.buttonPadding.sm} ${SPACING.controlHeight.sm}`,
    md: `${SPACING.buttonPadding.md} ${SPACING.controlHeight.md}`,
    lg: `${SPACING.buttonPadding.lg} ${SPACING.controlHeight.lg}`,
  }[size] || `${SPACING.buttonPadding.md} ${SPACING.controlHeight.md}`;

  const variantStyles = {
    primary:
      `bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 text-white border border-white/15 shadow-[0_8px_20px_-6px_rgba(79,70,229,0.5),inset_0_1px_0_rgba(255,255,255,0.3)] hover:shadow-[0_14px_28px_-6px_rgba(79,70,229,0.65),inset_0_1px_0_rgba(255,255,255,0.45)] hover:brightness-105 active:shadow-[0_4px_12px_-4px_rgba(79,70,229,0.45)]`,
    secondary:
      `bg-white/80 dark:bg-slate-900/65 backdrop-blur-xl backdrop-saturate-150 border border-slate-200/90 dark:border-white/12 text-slate-800 dark:text-gray-100 hover:border-indigo-400/60 dark:hover:border-indigo-400/50 hover:bg-white/95 dark:hover:bg-slate-800/85 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_12px_28px_-14px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)]`,
    outline:
      `bg-white/35 dark:bg-white/[0.04] backdrop-blur-md border border-slate-300/90 dark:border-white/12 text-slate-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/10 hover:border-slate-400 dark:hover:border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]`,
    ghost:
      `bg-transparent text-slate-600 dark:text-gray-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-900/6 dark:hover:bg-white/8 hover:translate-y-0`,
    danger:
      `bg-rose-600 text-white border border-white/15 hover:bg-rose-500 shadow-[0_8px_20px_-6px_rgba(225,29,72,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] hover:shadow-[0_14px_28px_-6px_rgba(225,29,72,0.6),inset_0_1px_0_rgba(255,255,255,0.4)] active:shadow-[0_4px_12px_-4px_rgba(225,29,72,0.4)] ${FOCUS.ringDanger}`,
    link:
      'bg-transparent text-indigo-600 dark:text-indigo-400 hover:underline p-0 h-auto min-h-0 hover:translate-y-0 active:scale-100 rounded-md focus-visible:underline',
  }[variant] || '';


  const widthStyle = fullWidth ? 'w-full' : '';
  const iconSizeClass = size === 'sm' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  // Determine polymorphic component
  let Component = ComponentOverride;
  if (!Component) {
    if (to) {
      Component = Link;
    } else if (href) {
      Component = 'a';
    } else {
      Component = 'button';
    }
  }

  const componentProps = {};
  if (Component === 'button') {
    componentProps.type = type;
    componentProps.disabled = isDisabled;
  } else if (to) {
    componentProps.to = to;
    if (isDisabled) {
      componentProps['aria-disabled'] = true;
      componentProps.onClick = (e) => e.preventDefault();
    }
  } else if (href) {
    componentProps.href = href;
    if (isDisabled) {
      componentProps['aria-disabled'] = true;
      componentProps.onClick = (e) => e.preventDefault();
    }
  }

  return (
    <Component
      ref={ref}
      className={`${baseStyles} ${variant === 'link' ? '' : sizeStyles} ${variantStyles} ${widthStyle} ${className}`}
      {...componentProps}
      {...props}
    >
      {isSpinning ? (
        <Loader2 className={`${iconSizeClass} animate-spin shrink-0`} />
      ) : Icon && iconPosition === 'left' ? (
        <SpatialAnimatedIcon
          icon={Icon}
          trigger="parent-hover"
          className={`${iconSizeClass} shrink-0`}
          aria-hidden="true"
        />
      ) : null}

      {children && (
        <span className={isSpinning ? 'opacity-80' : ''}>{children}</span>
      )}

      {!isSpinning && Icon && iconPosition === 'right' ? (
        <SpatialAnimatedIcon
          icon={Icon}
          trigger="parent-hover"
          className={`${iconSizeClass} shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1`}
          aria-hidden="true"
        />
      ) : null}
    </Component>
  );
});

SpatialButton.displayName = 'SpatialButton';

export default SpatialButton;
