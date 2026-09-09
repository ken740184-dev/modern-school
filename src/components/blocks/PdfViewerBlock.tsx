'use client';
import { cn } from '@/lib/utils';
import { Download, FileText } from 'lucide-react';

const heightMap: Record<string, string> = { sm: '400px', md: '600px', lg: '800px', full: '100vh' };

interface Props { title?: string; subtitle?: string; pdfUrl?: string; height?: string; showDownloadButton?: boolean; downloadLabel?: string; showToolbar?: boolean; defaultZoom?: string; style?: string; requireAuth?: boolean; }

export function PdfViewerBlock({ title, subtitle, pdfUrl = '', height = 'md', showDownloadButton = true, downloadLabel = 'Download PDF', showToolbar = true, defaultZoom = 'fit', style = 'card', requireAuth = false }: Props) {
  const iframeSrc = pdfUrl ? `${pdfUrl}${showToolbar ? '' : '#toolbar=0'}` : '';
  const h = heightMap[height] || '600px';

  if (!pdfUrl) return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <FileText className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
        <p className="text-muted-foreground">No PDF URL configured.</p>
      </div>
    </section>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-6">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className={cn(style === 'card' && 'rounded-2xl border shadow-lg overflow-hidden bg-card')}>
          <iframe src={iframeSrc} style={{ width: '100%', height: h, border: 'none', display: 'block' }} title={title || 'PDF Document'} />
        </div>
        {showDownloadButton && (
          <div className="mt-4 flex justify-center">
            <a href={pdfUrl} download target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors">
              <Download className="w-4 h-4" />
              {downloadLabel}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
