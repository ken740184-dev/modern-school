'use client';

import React from 'react';
import { componentMap } from './blocks/blockRegistry';

export interface BlockData {
  id: string;
  type: string;
  visible: boolean;
  data: any;
}

interface BlockWrapperProps {
  children: React.ReactNode;
  blockId: string;
  theme?: string;
  customBgType?: 'none' | 'secondary' | 'accent' | 'color' | 'image' | 'video' | 'gif';
  customBgValue?: string;
  customTextColor?: string;
  customBgOverlay?: number;
  customPadding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

function isDarkColor(color: string): boolean {
  if (!color) return false;
  let hex = color.trim();
  if (hex.startsWith('#')) {
    hex = hex.substring(1);
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    if (hex.length === 6) {
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      const hsp = Math.sqrt(0.299 * (r * r) + 0.587 * (g * g) + 0.114 * (b * b));
      return hsp < 155;
    }
  }
  const rgbMatch = color.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)$/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]);
    const g = parseInt(rgbMatch[2]);
    const b = parseInt(rgbMatch[3]);
    const hsp = Math.sqrt(0.299 * (r * r) + 0.587 * (g * g) + 0.114 * (b * b));
    return hsp < 155;
  }
  const darkNamedColors = ['black', 'navy', 'darkblue', 'indigo', 'purple', 'darkgreen', 'maroon', 'brown'];
  if (darkNamedColors.includes(hex.toLowerCase())) return true;
  return false;
}

function BlockWrapper({
  children,
  blockId,
  theme,
  customBgType = 'none',
  customBgValue,
  customTextColor,
  customBgOverlay = 0,
  customPadding = 'none',
}: BlockWrapperProps) {
  // Spacing maps to standard responsive paddings
  const paddingMap = {
    none: '',
    sm: 'py-6 px-4 md:py-8 md:px-6',
    md: 'py-12 px-6 md:py-16 md:px-12',
    lg: 'py-20 px-8 md:py-24 md:px-16',
    xl: 'py-32 px-12 md:py-40 md:px-24',
  };

  const paddingClass = paddingMap[customPadding] || '';

  const wrapperStyle: React.CSSProperties = {};
  if (customBgType === 'color' && customBgValue) {
    wrapperStyle.backgroundColor = customBgValue;
  }

  const hasBgMedia = ['image', 'gif', 'video'].includes(customBgType) && customBgValue;

  const bgClassMap = {
    none: 'block-bg-default',
    secondary: 'block-bg-secondary',
    accent: 'block-bg-accent',
    color: 'block-bg-custom-color',
    image: 'block-bg-custom-media',
    video: 'block-bg-custom-media',
    gif: 'block-bg-custom-media',
  };

  const bgClass = bgClassMap[customBgType] || 'block-bg-default';

  // Determine if background is dark to auto-set readable text and card styles
  let autoIsDark = false;
  let autoTextColor = '';

  if (customBgType === 'accent') {
    autoIsDark = true;
    autoTextColor = theme === 'theme4' ? '#FDFAF6' : '#ffffff';
  } else if (customBgType === 'secondary') {
    if (theme === 'theme2') {
      autoIsDark = true;
      autoTextColor = '#ffffff';
    } else {
      autoIsDark = false;
      autoTextColor = theme === 'theme4' ? '#1B2B4B' : (theme === 'theme3' ? '#0d1b3e' : '#0f172a');
    }
  } else if (customBgType === 'color' && customBgValue) {
    if (isDarkColor(customBgValue)) {
      autoIsDark = true;
      autoTextColor = '#ffffff';
    } else {
      autoIsDark = false;
      autoTextColor = theme === 'theme4' ? '#1B2B4B' : (theme === 'theme3' ? '#0d1b3e' : '#0f172a');
    }
  } else if (['image', 'video', 'gif'].includes(customBgType) && customBgValue) {
    if (customBgOverlay >= 30) {
      autoIsDark = true;
      autoTextColor = '#ffffff';
    }
  }

  const resolvedTextColor = customTextColor || autoTextColor;
  const isDark = autoIsDark;
  const overlayColor = isDark ? 'black' : 'white';

  const exclusions = ':not(.card *):not(.card-premium *):not([class*="bg-card"] *):not([class*="bg-white"] *):not([class*="bg-surface"] *):not([class*="bg-muted"] *):not([class*="bg-background"] *):not([class*="bg-[#FDFAF6]"] *):not([class*="bg-[#f4f6f9]"] *):not(.bg-white\\/5 *):not([class*="bg-green"] *):not([class*="bg-red"] *):not([class*="bg-blue"] *):not([class*="bg-primary"] *):not([class*="bg-secondary"] *):not([class*="bg-accent"] *):not([class*="bg-indigo"] *):not(button *):not([class*="button"] *):not([class*="badge"] *)';

  return (
    <div
      id={`block-wrap-${blockId}`}
      className={`relative w-full overflow-hidden transition-all duration-300 ${bgClass} ${paddingClass}`}
      style={wrapperStyle}
    >
      {/* Styles injection to force deep text inheritance and card adaptability */}
      {(resolvedTextColor || customBgType !== 'none') && (
        <style
          dangerouslySetInnerHTML={{
            __html: `
              #block-wrap-${blockId} {
                ${isDark ? `
                  --background: 222.2 47.4% 11.2%;
                  --foreground: 210 40% 98%;
                  --primary: ${theme === 'theme4' ? '41 58% 58%' : (theme === 'theme3' ? '354 67% 68%' : '226 82% 67%')};
                  --primary-foreground: 222.2 47.4% 11.2%;
                  --card: 0 0% 100% / 0.12;
                  --card-foreground: 0 0% 98%;
                  --popover: 0 0% 100% / 0.12;
                  --popover-foreground: 0 0% 98%;
                  --border: 0 0% 100% / 0.2;
                  --border-accent: rgba(255, 255, 255, 0.3);
                  --surface: rgba(255, 255, 255, 0.1);
                  --surface-2: rgba(255, 255, 255, 0.15);
                  --text-primary: #ffffff;
                  --text-secondary: #e5e7eb;
                  --text-muted: #9ca3af;
                  --muted: 217.2 32.6% 17.5%;
                  --muted-foreground: 215 20.2% 65.1%;
                  --input: 217.2 32.6% 17.5%;
                ` : `
                  --background: 210 17% 98%;
                  --foreground: 222.2 47.4% 11.2%;
                  --primary: ${theme === 'theme4' ? '41 58% 58%' : (theme === 'theme3' ? '354 67% 68%' : '226 82% 67%')};
                  --primary-foreground: 222.2 47.4% 11.2%;
                  --card: 0 0% 100%;
                  --card-foreground: 222.2 47.4% 11.2%;
                  --popover: 0 0% 100%;
                  --popover-foreground: 222.2 47.4% 11.2%;
                  --border: 214.3 31.8% 91.4%;
                  --surface: rgba(0, 0, 0, 0.02);
                  --surface-2: rgba(0, 0, 0, 0.04);
                  --text-primary: #0f172a;
                  --text-secondary: #4b5563;
                  --text-muted: #9ca3af;
                  --muted: 210 40% 96.1%;
                  --muted-foreground: 215 25% 45%;
                  --input: 214.3 31.8% 91.4%;
                `}
                ${resolvedTextColor ? `color: ${resolvedTextColor} !important;` : ''}
              }
              
              /* Force deep typography tags to inherit block-level text color, EXCEPT inside card-like components */
              ${resolvedTextColor ? `
                #block-wrap-${blockId} h1${exclusions},
                #block-wrap-${blockId} h2${exclusions},
                #block-wrap-${blockId} h3${exclusions},
                #block-wrap-${blockId} h4${exclusions},
                #block-wrap-${blockId} h5${exclusions},
                #block-wrap-${blockId} h6${exclusions},
                #block-wrap-${blockId} p${exclusions},
                #block-wrap-${blockId} span${exclusions},
                #block-wrap-${blockId} li${exclusions},
                #block-wrap-${blockId} label${exclusions},
                #block-wrap-${blockId} a:not([class*="button"])${exclusions},
                #block-wrap-${blockId} td${exclusions},
                #block-wrap-${blockId} th${exclusions} {
                  color: inherit !important;
                }
                #block-wrap-${blockId} svg {
                  stroke: currentColor !important;
                }
              ` : ''}

              /* Force card-like elements inside block wrapper to resolve correct text colors and backgrounds */
              #block-wrap-${blockId} .card,
              #block-wrap-${blockId} .card-premium,
              #block-wrap-${blockId} [class*="bg-card"],
              #block-wrap-${blockId} [class*="bg-white"],
              #block-wrap-${blockId} [class*="bg-surface"],
              #block-wrap-${blockId} [class*="bg-muted"],
              #block-wrap-${blockId} [class*="bg-background"],
              #block-wrap-${blockId} [class*="bg-[#FDFAF6]"],
              #block-wrap-${blockId} [class*="bg-[#f4f6f9]"] {
                background-color: ${isDark ? 'rgba(255, 255, 255, 0.12)' : (theme === 'theme4' ? '#FDFAF6' : 'hsl(var(--card))')} !important;
                color: ${isDark ? '#ffffff' : 'var(--text-primary, hsl(var(--foreground)))'} !important;
                border-color: ${isDark ? 'rgba(255, 255, 255, 0.22)' : (theme === 'theme4' ? 'rgba(27, 43, 75, 0.1)' : 'hsl(var(--border))')} !important;
                backdrop-filter: ${isDark ? 'blur(16px)' : 'none'} !important;
                box-shadow: ${isDark ? '0 10px 30px -10px rgba(0, 0, 0, 0.5)' : 'none'} !important;
              }

              /* Muted text overrides inside card containers and block */
              #block-wrap-${blockId} .text-muted-foreground {
                color: ${isDark ? 'rgba(255, 255, 255, 0.7)' : 'var(--text-muted, hsl(var(--muted-foreground)))'} !important;
              }
              #block-wrap-${blockId} .card .text-muted-foreground,
              #block-wrap-${blockId} .card-premium .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-card"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-white"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-surface"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-muted"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-background"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-[#FDFAF6]"] .text-muted-foreground,
              #block-wrap-${blockId} [class*="bg-[#f4f6f9]"] .text-muted-foreground {
                color: ${isDark ? 'rgba(255, 255, 255, 0.7)' : 'var(--text-muted, hsl(var(--muted-foreground)))'} !important;
              }

              /* Form controls contrast overrides */
              #block-wrap-${blockId} input:not(.bg-primary):not([class*="bg-primary"]):not(.btn-premium):not([class*="btn-premium"]),
              #block-wrap-${blockId} select:not(.bg-primary):not([class*="bg-primary"]):not(.btn-premium):not([class*="btn-premium"]),
              #block-wrap-${blockId} textarea:not(.bg-primary):not([class*="bg-primary"]):not(.btn-premium):not([class*="btn-premium"]) {
                color: ${isDark ? '#ffffff' : 'var(--text-primary, hsl(var(--foreground)))'} !important;
                background-color: ${isDark ? 'rgba(255, 255, 255, 0.05)' : 'hsl(var(--background))'} !important;
                border-color: ${isDark ? 'rgba(255, 255, 255, 0.15)' : 'hsl(var(--border))'} !important;
              }
              #block-wrap-${blockId} select option {
                color: #0f172a !important;
                background-color: #ffffff !important;
              }
              #block-wrap-${blockId} input::placeholder,
              #block-wrap-${blockId} textarea::placeholder {
                color: ${isDark ? 'rgba(255, 255, 255, 0.5)' : 'hsl(var(--muted-foreground))'} !important;
              }

              /* Force alert boxes inside dark blocks to use readable dark-theme colors */
              ${isDark ? `
                #block-wrap-${blockId} [class*="bg-green-50"],
                #block-wrap-${blockId} [class*="bg-green-900/20"],
                #block-wrap-${blockId} [class*="bg-green-500/20"] {
                  background-color: rgba(34, 197, 94, 0.15) !important;
                  border-color: rgba(34, 197, 94, 0.3) !important;
                  color: #4ade80 !important;
                }
                #block-wrap-${blockId} [class*="bg-red-50"],
                #block-wrap-${blockId} [class*="bg-red-900/20"],
                #block-wrap-${blockId} [class*="bg-red-500/20"] {
                  background-color: rgba(239, 68, 68, 0.15) !important;
                  border-color: rgba(239, 68, 68, 0.3) !important;
                  color: #f87171 !important;
                }
                #block-wrap-${blockId} [class*="bg-blue-50"],
                #block-wrap-${blockId} [class*="bg-blue-900/20"],
                #block-wrap-${blockId} [class*="bg-blue-500/20"] {
                  background-color: rgba(59, 130, 246, 0.15) !important;
                  border-color: rgba(59, 130, 246, 0.3) !important;
                  color: #60a5fa !important;
                }
              ` : ''}
            `,
          }}
        />
      )}

      {/* Background Media */}
      {hasBgMedia && (
        <div className="absolute inset-0 z-0 pointer-events-none select-none">
          {customBgType === 'video' ? (
            <video
              src={customBgValue}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            // Works for both images and GIFs
            <img
              src={customBgValue}
              alt="Block background"
              className="w-full h-full object-cover"
              loading="lazy"
            />
          )}
        </div>
      )}

      {/* Readability Overlay */}
      {customBgType !== 'none' && customBgOverlay > 0 && (
        <div
          className="absolute inset-0 z-[1] pointer-events-none transition-all duration-300"
          style={{
            backgroundColor: overlayColor,
            opacity: customBgOverlay / 100,
          }}
        />
      )}

      {/* Inner Content Block */}
      <div className="relative z-10 w-full">
        {children}
      </div>
    </div>
  );
}

export default function HomeRenderer({ blocks, theme }: { blocks: BlockData[]; theme?: string }) {
  if (!blocks || blocks.length === 0) return null;

  let dynamicBgIndex = 0;

  return (
    <>
      {blocks.map((b) => {
        if (!b.visible) return null;

        const normalizedType = b.type?.toLowerCase()?.trim();
        const Component = componentMap[normalizedType];

        if (!Component) {
          if (process.env.NODE_ENV !== 'production') {
            console.warn(
              `[HomeRenderer] Unknown block type: "${b.type}" (normalized: "${normalizedType}"). ` +
              `Add it to blockRegistry.ts to render it.`
            );
          }
          return null;
        }

        let resolvedBgType: 'none' | 'secondary' | 'accent' | 'color' | 'image' | 'video' | 'gif' = b.data?.customBgType || 'none';
        if (resolvedBgType === 'none') {
          const hasCustomBgValue = !!b.data?.customBgValue;
          if (!hasCustomBgValue) {
            const cycle = ['none', 'secondary', 'accent'] as const;
            resolvedBgType = cycle[dynamicBgIndex];
            dynamicBgIndex = (dynamicBgIndex + 1) % 3;
          }
        } else if (resolvedBgType === 'secondary') {
          dynamicBgIndex = 2;
        } else if (resolvedBgType === 'accent') {
          dynamicBgIndex = 0;
        }

        return (
          <BlockWrapper
            key={b.id}
            blockId={b.id}
            theme={theme}
            customBgType={resolvedBgType}
            customBgValue={b.data?.customBgValue}
            customTextColor={b.data?.customTextColor}
            customBgOverlay={b.data?.customBgOverlay}
            customPadding={b.data?.customPadding}
          >
            <Component
              theme={theme}
              {...b.data}
              Renderer={HomeRenderer}
            />
          </BlockWrapper>
        );
      })}
    </>
  );
}
