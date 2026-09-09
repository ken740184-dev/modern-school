'use client';
import { cn } from '@/lib/utils';
import { Download, FileText, File, Sheet, Archive, Image, Calendar, Badge } from 'lucide-react';

interface FileItem { fileName: string; description: string; fileUrl: string; fileType: string; fileSize: string; uploadedDate: string; category: string; isNew: boolean; }
interface Props { eyebrowLabel?: string; title?: string; subtitle?: string; style?: string; showFileSize?: boolean; showFileType?: boolean; showDate?: boolean; requireAuth?: boolean; items?: FileItem[]; }

const typeColors: Record<string, string> = { PDF: 'text-red-500', DOC: 'text-blue-500', XLS: 'text-green-500', ZIP: 'text-yellow-500', IMG: 'text-purple-500', Other: 'text-gray-500' };
const TypeIcon = ({ type }: { type: string }) => {
  const cls = cn('w-8 h-8', typeColors[type] || 'text-gray-500');
  if (type === 'PDF') return <FileText className={cls} />;
  if (type === 'XLS') return <Sheet className={cls} />;
  if (type === 'ZIP') return <Archive className={cls} />;
  if (type === 'IMG') return <Image className={cls} />;
  return <File className={cls} />;
};

export function FileDownloadBlock({ eyebrowLabel, title, subtitle, style = 'list', showFileSize = true, showFileType = true, showDate = true, requireAuth = false, items = [] }: Props) {
  if (items.length === 0) return (
    <section className="py-16 px-4 text-center">
      <Archive className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
      <p className="text-muted-foreground">No files available.</p>
    </section>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        {(eyebrowLabel || title || subtitle) && (
          <div className="text-center mb-10">
            {eyebrowLabel && <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2 opacity-70">{eyebrowLabel}</p>}
            {title && <h2 className="text-3xl font-black mb-3">{title}</h2>}
            {subtitle && <p className="text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>}
          </div>
        )}

        {style === 'table' && (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">File</th>
                  {showFileType && <th className="px-4 py-3 text-left font-semibold">Type</th>}
                  {showFileSize && <th className="px-4 py-3 text-left font-semibold">Size</th>}
                  {showDate && <th className="px-4 py-3 text-left font-semibold">Date</th>}
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item, i) => (
                  <tr key={i} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TypeIcon type={item.fileType} />
                        <div>
                          <p className="font-medium">{item.fileName} {item.isNew && <span className="ml-1 px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full">NEW</span>}</p>
                          {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                        </div>
                      </div>
                    </td>
                    {showFileType && <td className="px-4 py-3 text-muted-foreground">{item.fileType}</td>}
                    {showFileSize && <td className="px-4 py-3 text-muted-foreground">{item.fileSize}</td>}
                    {showDate && <td className="px-4 py-3 text-muted-foreground">{item.uploadedDate}</td>}
                    <td className="px-4 py-3 text-right">
                      <a href={item.fileUrl} download target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors">
                        <Download className="w-3 h-3" /> Download
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {style === 'cards' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item, i) => (
              <div key={i} className="border rounded-2xl p-5 bg-card shadow-sm hover:shadow-md transition-shadow flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <TypeIcon type={item.fileType} />
                  {item.isNew && <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full font-bold">NEW</span>}
                </div>
                <div>
                  <p className="font-bold">{item.fileName}</p>
                  {item.description && <p className="text-sm text-muted-foreground mt-1">{item.description}</p>}
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mt-auto">
                  {showFileSize && item.fileSize && <span>{item.fileSize}</span>}
                  {showDate && item.uploadedDate && <span>{item.uploadedDate}</span>}
                </div>
                <a href={item.fileUrl} download target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                  <Download className="w-4 h-4" /> Download
                </a>
              </div>
            ))}
          </div>
        )}

        {style === 'list' && (
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-xl border bg-card hover:shadow-sm transition-shadow">
                <TypeIcon type={item.fileType} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold">{item.fileName}</p>
                    {item.isNew && <span className="px-1.5 py-0.5 bg-green-500 text-white text-xs rounded-full font-bold">NEW</span>}
                    {item.category && <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full">{item.category}</span>}
                  </div>
                  {item.description && <p className="text-sm text-muted-foreground truncate">{item.description}</p>}
                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                    {showFileType && <span>{item.fileType}</span>}
                    {showFileSize && item.fileSize && <span>{item.fileSize}</span>}
                    {showDate && item.uploadedDate && <span>{item.uploadedDate}</span>}
                  </div>
                </div>
                <a href={item.fileUrl} download target="_blank" rel="noopener noreferrer"
                  className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
                  <Download className="w-4 h-4" /> Download
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
