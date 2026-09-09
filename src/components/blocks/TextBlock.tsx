'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

// ── Pattern SVG generators ────────────────────────────────────────────────────
const patterns: Record<string, (opacity: number) => string> = {
  dots: (o) => `url("data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1.5' fill='currentColor' fill-opacity='${o / 100}'/%3E%3C/svg%3E")`,
  grid: (o) => `url("data:image/svg+xml,%3Csvg width='24' height='24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h24v1H0zM0 0v24h1V0z' fill='currentColor' fill-opacity='${o / 100}'/%3E%3C/svg%3E")`,
  'diagonal-lines': (o) => `url("data:image/svg+xml,%3Csvg width='10' height='10' xmlns='http://www.w3.org/2000/svg'%3E%3Cline x1='0' y1='10' x2='10' y2='0' stroke='currentColor' stroke-opacity='${o / 100}' stroke-width='1'/%3E%3C/svg%3E")`,
  noise: (o) => `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='${o / 100}'/%3E%3C/svg%3E")`,
};

// ── Tailwind class maps ───────────────────────────────────────────────────────
const fontFamilyMap: Record<string, string> = {
  default: '',
  serif: 'font-[var(--font-playfair),_serif]',
  mono: 'font-mono',
  display: 'font-[var(--font-bebas-neue),_sans-serif]',
};
const fontSizeMap: Record<string, string> = {
  xs: 'text-xs', sm: 'text-sm', base: 'text-base', lg: 'text-lg', xl: 'text-xl', '2xl': 'text-2xl', '3xl': 'text-3xl',
};
const fontWeightMap: Record<string, string> = {
  light: 'font-light', normal: 'font-normal', medium: 'font-medium',
  semibold: 'font-semibold', bold: 'font-bold', extrabold: 'font-extrabold',
};
const lineHeightMap: Record<string, string> = {
  tight: 'leading-tight', snug: 'leading-snug', normal: 'leading-normal', relaxed: 'leading-relaxed', loose: 'leading-loose',
};
const letterSpacingMap: Record<string, string> = {
  tighter: 'tracking-tighter', tight: 'tracking-tight', normal: 'tracking-normal', wide: 'tracking-wide', wider: 'tracking-wider', widest: 'tracking-widest',
};
const textTransformMap: Record<string, string> = {
  none: '', uppercase: 'uppercase', lowercase: 'lowercase', capitalize: 'capitalize',
};
const textDecorationMap: Record<string, string> = {
  none: '', underline: 'underline', 'line-through': 'line-through',
};
const alignmentMap: Record<string, string> = {
  left: 'text-left', center: 'text-center', right: 'text-right', justify: 'text-justify',
};
const maxWidthMap: Record<string, string> = {
  full: 'max-w-full', wide: 'max-w-7xl', prose: 'max-w-prose', narrow: 'max-w-xl',
};
const paddingMap: Record<string, string> = {
  none: '0', sm: '0.75rem', md: '1.5rem', lg: '2.5rem', xl: '4rem',
};
const marginMap: Record<string, string> = {
  none: '0', sm: '0.5rem', md: '1.5rem', lg: '3rem', xl: '5rem',
};
const shadowMap: Record<string, string> = {
  none: 'shadow-none', sm: 'shadow-sm', md: 'shadow-md', lg: 'shadow-lg',
};
const borderRadiusMap: Record<string, string> = {
  none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg', xl: 'rounded-xl',
};
const columnGapMap: Record<string, string> = {
  sm: '1rem', md: '2rem', lg: '3rem',
};
const animationMap: Record<string, string> = {
  fadeIn: 'animate-fadeIn',
  slideUp: 'animate-slideUp',
  slideLeft: 'animate-slideLeft',
  slideRight: 'animate-slideRight',
  zoomIn: 'animate-zoomIn',
};

export interface TextBlockProps {
  content?: string;
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textTransform?: string;
  textDecoration?: string;
  color?: string;
  alignment?: string;
  maxWidth?: string;
  columns?: number;
  columnGap?: string;
  columnDivider?: boolean;
  paddingTop?: string;
  paddingBottom?: string;
  paddingX?: string;
  marginTop?: string;
  marginBottom?: string;
  background?: string;
  backgroundPattern?: string;
  backgroundPatternOpacity?: number;
  borderRadius?: string;
  border?: boolean;
  borderColor?: string;
  borderStyle?: string;
  shadow?: string;
  showTopAccentLine?: boolean;
  showBottomAccentLine?: boolean;
  accentLineColor?: string;
  accentLineWidth?: string;
  showQuoteIcon?: boolean;
  showDividerAbove?: boolean;
  showDividerBelow?: boolean;
  dividerStyle?: string;
  eyebrowLabel?: string;
  eyebrowColor?: string;
  animation?: string;
  animationDelay?: string;
}

function getDividerStyle(style: string): React.CSSProperties {
  if (style === 'gradient') return { border: 'none', height: '1px', background: 'linear-gradient(to right, transparent, currentColor, transparent)', opacity: 0.4 };
  return { borderStyle: style as any, opacity: 0.3 };
}

function getAccentWidth(w: string): string {
  return w === 'sm' ? '3rem' : w === 'md' ? '6rem' : '100%';
}

export function TextBlock({
  content = '',
  fontFamily = 'default',
  fontSize = 'base',
  fontWeight = 'normal',
  lineHeight = 'relaxed',
  letterSpacing = 'normal',
  textTransform = 'none',
  textDecoration = 'none',
  color,
  alignment = 'left',
  maxWidth = 'prose',
  columns = 1,
  columnGap = 'md',
  columnDivider = false,
  paddingTop = 'md',
  paddingBottom = 'md',
  paddingX = 'md',
  marginTop = 'none',
  marginBottom = 'none',
  background,
  backgroundPattern = 'none',
  backgroundPatternOpacity = 20,
  borderRadius = 'none',
  border = false,
  borderColor,
  borderStyle = 'solid',
  shadow = 'none',
  showTopAccentLine = false,
  showBottomAccentLine = false,
  accentLineColor = '#3b82f6',
  accentLineWidth = 'md',
  showQuoteIcon = false,
  showDividerAbove = false,
  showDividerBelow = false,
  dividerStyle = 'solid',
  eyebrowLabel,
  eyebrowColor,
  animation = 'none',
  animationDelay = '0',
}: TextBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(animation === 'none');

  useEffect(() => {
    if (animation === 'none') return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [animation]);

  const sectionStyle: React.CSSProperties = {
    backgroundColor: background || undefined,
    marginTop: marginMap[marginTop] || '0',
    marginBottom: marginMap[marginBottom] || '0',
    position: 'relative',
    overflow: 'hidden',
  };

  const patternStyle: React.CSSProperties = backgroundPattern !== 'none' ? {
    position: 'absolute', inset: 0, backgroundImage: patterns[backgroundPattern]?.(backgroundPatternOpacity ?? 20) || '', pointerEvents: 'none',
  } : {};

  const contentStyle: React.CSSProperties = {
    paddingTop: paddingMap[paddingTop] || '1.5rem',
    paddingBottom: paddingMap[paddingBottom] || '1.5rem',
    paddingLeft: paddingMap[paddingX] || '1.5rem',
    paddingRight: paddingMap[paddingX] || '1.5rem',
    ...(columns > 1 ? {
      columnCount: columns,
      columnGap: columnGapMap[columnGap] || '2rem',
      columnRule: columnDivider ? `1px solid currentColor` : undefined,
    } : {}),
    ...(color ? { color } : {}),
  };

  const wrapperClasses = cn(
    maxWidthMap[maxWidth] || 'max-w-prose',
    'mx-auto relative',
    border && (borderRadiusMap[borderRadius] || 'rounded-none'),
    shadowMap[shadow] || 'shadow-none',
  );

  const wrapperStyle: React.CSSProperties = {
    ...(border ? { border: `1px ${borderStyle} ${borderColor || 'currentColor'}` } : {}),
    ...(border && borderRadius !== 'none' ? { borderRadius: { sm: '4px', md: '8px', lg: '12px', xl: '20px' }[borderRadius] || '0' } : {}),
  };

  const textClasses = cn(
    'prose prose-sm sm:prose-base max-w-none',
    fontFamilyMap[fontFamily] || '',
    fontSizeMap[fontSize] || 'text-base',
    fontWeightMap[fontWeight] || 'font-normal',
    lineHeightMap[lineHeight] || 'leading-relaxed',
    letterSpacingMap[letterSpacing] || 'tracking-normal',
    textTransformMap[textTransform] || '',
    textDecorationMap[textDecoration] || '',
    alignmentMap[alignment] || 'text-left',
  );

  const animClass = visible && animation !== 'none' ? animationMap[animation] : (animation !== 'none' ? 'opacity-0' : '');

  return (
    <>
      {/* Keyframe styles injected once */}
      <style>{`
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:translateY(0) } }
        @keyframes slideLeft { from { opacity:0; transform:translateX(24px) } to { opacity:1; transform:translateX(0) } }
        @keyframes slideRight { from { opacity:0; transform:translateX(-24px) } to { opacity:1; transform:translateX(0) } }
        @keyframes zoomIn { from { opacity:0; transform:scale(0.96) } to { opacity:1; transform:scale(1) } }
        .animate-fadeIn { animation: fadeIn 0.6s ease both }
        .animate-slideUp { animation: slideUp 0.6s ease both }
        .animate-slideLeft { animation: slideLeft 0.6s ease both }
        .animate-slideRight { animation: slideRight 0.6s ease both }
        .animate-zoomIn { animation: zoomIn 0.6s ease both }
      `}</style>

      <section style={sectionStyle}>
        {/* Background pattern overlay */}
        {backgroundPattern !== 'none' && <div style={patternStyle} aria-hidden />}

        {/* Top accent line */}
        {showTopAccentLine && (
          <div className="relative flex justify-center py-3">
            <div style={{ width: getAccentWidth(accentLineWidth), height: '4px', backgroundColor: accentLineColor, borderRadius: '2px' }} />
          </div>
        )}

        <div
          ref={ref}
          className={cn(wrapperClasses, animClass)}
          style={{ ...wrapperStyle, animationDelay: `${animationDelay}ms` }}
        >
          {/* Decorative quote icon */}
          {showQuoteIcon && (
            <div aria-hidden className="absolute -top-4 -left-2 text-[8rem] leading-none font-serif select-none pointer-events-none"
              style={{ color: accentLineColor, opacity: 0.12 }}>"</div>
          )}

          {/* Divider above */}
          {showDividerAbove && (
            <hr className="my-4 border-t" style={getDividerStyle(dividerStyle)} />
          )}

          {/* Eyebrow label */}
          {eyebrowLabel && (
            <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: eyebrowColor || accentLineColor }}>
              {eyebrowLabel}
            </p>
          )}

          {/* Rich text content */}
          <div className={textClasses} style={contentStyle} dangerouslySetInnerHTML={{ __html: content }} />

          {/* Divider below */}
          {showDividerBelow && (
            <hr className="my-4 border-t" style={getDividerStyle(dividerStyle)} />
          )}
        </div>

        {/* Bottom accent line */}
        {showBottomAccentLine && (
          <div className="relative flex justify-center py-3">
            <div style={{ width: getAccentWidth(accentLineWidth), height: '4px', backgroundColor: accentLineColor, borderRadius: '2px' }} />
          </div>
        )}
      </section>
    </>
  );
}
