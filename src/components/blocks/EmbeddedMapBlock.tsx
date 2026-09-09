'use client';
import { cn } from '@/lib/utils';
import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';

interface ContactInfo { address: string; phone: string; email: string; officeHours: string; directionsLink: string; }
interface Props { title?: string; subtitle?: string; embedUrl?: string; height?: string; rounded?: boolean; shadow?: boolean; showContactPanel?: boolean; contactPanelPosition?: string; style?: string; contactInfo?: ContactInfo; }

const heightMap: Record<string, string> = { sm: '300px', md: '450px', lg: '600px' };

export function EmbeddedMapBlock({ title, subtitle, embedUrl = '', height = 'md', rounded = true, shadow = true, showContactPanel = false, contactPanelPosition = 'right', style = 'card', contactInfo }: Props) {
  const h = heightMap[height] || '450px';
  const info = contactInfo || { address: '', phone: '', email: '', officeHours: '', directionsLink: '' };

  const MapFrame = (
    <div className={cn('overflow-hidden flex-1', rounded && 'rounded-2xl', shadow && 'shadow-lg')} style={{ height: h }}>
      {embedUrl ? (
        <iframe src={embedUrl} style={{ width: '100%', height: '100%', border: 'none' }} allowFullScreen loading="lazy" title="Map" />
      ) : (
        <div className="w-full h-full bg-muted flex items-center justify-center">
          <MapPin className="w-12 h-12 text-muted-foreground/30" />
        </div>
      )}
    </div>
  );

  const ContactPanel = showContactPanel ? (
    <div className={cn('bg-card border rounded-2xl p-6 flex-shrink-0', contactPanelPosition !== 'below' && 'w-full lg:w-80')}>
      <h3 className="font-bold text-lg mb-4">Contact Us</h3>
      <div className="space-y-4">
        {info.address && <div className="flex gap-3"><MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" /><p className="text-sm text-muted-foreground">{info.address}</p></div>}
        {info.phone && <div className="flex gap-3"><Phone className="w-5 h-5 text-primary flex-shrink-0" /><a href={`tel:${info.phone}`} className="text-sm hover:text-primary transition-colors">{info.phone}</a></div>}
        {info.email && <div className="flex gap-3"><Mail className="w-5 h-5 text-primary flex-shrink-0" /><a href={`mailto:${info.email}`} className="text-sm hover:text-primary transition-colors">{info.email}</a></div>}
        {info.officeHours && <div className="flex gap-3"><Clock className="w-5 h-5 text-primary flex-shrink-0" /><p className="text-sm text-muted-foreground">{info.officeHours}</p></div>}
        {info.directionsLink && (
          <a href={info.directionsLink} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors w-full justify-center">
            Get Directions <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  ) : null;

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        {style === 'split' && showContactPanel ? (
          <div className={cn('flex gap-6', contactPanelPosition === 'left' ? 'flex-col-reverse lg:flex-row-reverse' : 'flex-col lg:flex-row')}>
            {MapFrame}
            {ContactPanel}
          </div>
        ) : contactPanelPosition === 'below' && showContactPanel ? (
          <div className="space-y-6">{MapFrame}{ContactPanel}</div>
        ) : (
          <div className={style === 'card' ? 'rounded-2xl border shadow-lg overflow-hidden' : ''}>
            {MapFrame}
          </div>
        )}
      </div>
    </section>
  );
}
