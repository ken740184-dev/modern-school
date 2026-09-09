'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const paddingMap: Record<string, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-8',
  lg: 'p-16',
};

export interface CustomHtmlBlockProps {
  title?: string;
  htmlContent?: string;
  sandboxed?: boolean;
  iframeHeight?: number;
  executeScripts?: boolean;
  wrapInContainer?: boolean;
  padding?: string;
  background?: string;
}

export function CustomHtmlBlock({
  htmlContent = '',
  sandboxed = false,
  iframeHeight = 400,
  executeScripts = false,
  wrapInContainer = true,
  padding = 'md',
  background,
}: CustomHtmlBlockProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  // Fix Hydration Error: Only render the actual HTML content on the client side.
  // This prevents mismatches between server-side stripped HTML and client-side DOM.
  useEffect(() => {
    setMounted(true);
  }, []);

  // Re-execute script tags when executeScripts is true.
  useEffect(() => {
    if (!mounted || !executeScripts || sandboxed || !containerRef.current) return;

    const injected: HTMLScriptElement[] = [];
    const scripts = containerRef.current.querySelectorAll('script');

    scripts.forEach((oldScript) => {
      try {
        const newScript = document.createElement('script');

        // Copy all attributes
        Array.from(oldScript.attributes).forEach((attr) =>
          newScript.setAttribute(attr.name, attr.value)
        );

        if (oldScript.textContent?.trim()) {
          // Use a more robust wrapping to avoid syntax errors if the user's code
          // has weird characters or is not perfectly terminated.
          // We use a block scope and a newline before the closing brace.
          newScript.textContent = [
            ';(function(){',
            '  try {',
            '    ' + oldScript.textContent,
            '  } catch (err) {',
            '    console.error("Custom HTML Block script error:", err);',
            '  }',
            '})();'
          ].join('\n');
        } else if (oldScript.src) {
          newScript.src = oldScript.src;
        }

        document.head.appendChild(newScript);
        injected.push(newScript);
      } catch (e) {
        console.error('Failed to inject custom script:', e);
      }
    });

    return () => {
      injected.forEach((s) => s.parentNode?.removeChild(s));
    };
  }, [mounted, htmlContent, executeScripts, sandboxed]);

  // If not sandboxed, we should strip tags that don't belong in a <div>
  // like <html>, <head>, <body>, etc. to prevent DOM corruption and hydration issues.
  const processedHtml = (sandboxed || !mounted) ? htmlContent : (
    htmlContent
      .replace(/<!DOCTYPE[^>]*>/gi, '')
      .replace(/<\/?html[^>]*>/gi, '')
      .replace(/<\/?head[^>]*>/gi, '')
      .replace(/<\/?body[^>]*>/gi, '')
      .replace(/<meta[^>]*>/gi, '')
      .replace(/<title[^>]*>.*?<\/title>/gi, '')
  );

  const sectionStyle: React.CSSProperties = {
    backgroundColor: background || undefined,
  };

  const content = sandboxed ? (
    <iframe
      srcDoc={htmlContent}
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
      style={{ width: '100%', height: iframeHeight, border: 'none', display: 'block' }}
      title="Custom HTML Block"
    />
  ) : (
    <div
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );

  // During hydration, show a loading state or a simpler placeholder
  // to avoid matching the server output exactly if it's causing issues.
  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-12 opacity-20">
        <Loader2 className="animate-spin h-6 w-6" />
      </div>
    );
  }

  return (
    <section style={sectionStyle}>
      {wrapInContainer ? (
        <div className={cn('max-w-7xl mx-auto', paddingMap[padding] || 'p-8')}>
          {content}
        </div>
      ) : (
        <div className={cn(paddingMap[padding] || 'p-8')}>
          {content}
        </div>
      )}
    </section>
  );
}
