'use client';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface Period { label: string; startTime: string; endTime: string; }
interface Cell { subject: string; teacher: string; room: string; color: string; }
interface Props { title?: string; subtitle?: string; days?: string[]; periods?: Period[]; cells?: Cell[][]; showFreeLabel?: boolean; style?: string; highlightToday?: boolean; highlightCurrentPeriod?: boolean; }

const DAY_NAMES: Record<string, number> = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 };

export function TimetableBlock({ title, subtitle, days = ['Mon','Tue','Wed','Thu','Fri'], periods = [], cells = [], showFreeLabel = true, style = 'grid', highlightToday = true, highlightCurrentPeriod = true }: Props) {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);

  const todayName = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][now.getDay()];
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const parseTime = (t: string) => { const [h,m] = t.split(':').map(Number); return h*60+(m||0); };
  const isCurrentPeriod = (p: Period) => p.startTime && p.endTime && currentTime >= parseTime(p.startTime) && currentTime <= parseTime(p.endTime);

  if (periods.length === 0) return (
    <section className="py-16 px-4 text-center">
      <p className="text-5xl mb-4">📅</p>
      <p className="text-muted-foreground">No timetable data configured.</p>
    </section>
  );

  return (
    <section className="py-16 px-4">
      <div className="max-w-6xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className="overflow-x-auto rounded-2xl border shadow-sm">
          <table className={cn('w-full border-collapse', style === 'compact' && 'text-sm')}>
            <thead>
              <tr className="bg-muted/50">
                <th className="px-4 py-3 text-left font-bold text-sm border-b border-r border-border min-w-24">Period</th>
                {days.map(day => (
                  <th key={day} className={cn('px-4 py-3 text-center font-bold text-sm border-b border-border', highlightToday && day === todayName && 'bg-primary/10 text-primary')}>
                    {day}
                    {highlightToday && day === todayName && <span className="ml-1 text-xs">(Today)</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map((period, pi) => {
                const isNow = highlightCurrentPeriod && isCurrentPeriod(period);
                return (
                  <tr key={pi} className={cn(isNow && 'bg-yellow-50 dark:bg-yellow-900/10')}>
                    <td className={cn('px-4 py-3 border-b border-r border-border', isNow && 'border-l-2 border-l-yellow-400')}>
                      <p className="font-semibold text-sm">{period.label}</p>
                      {period.startTime && <p className="text-xs text-muted-foreground">{period.startTime}–{period.endTime}</p>}
                      {isNow && <span className="inline-block mt-1 px-1.5 py-0.5 bg-yellow-400 text-yellow-900 text-xs rounded-full font-bold">NOW</span>}
                    </td>
                    {days.map((day, di) => {
                      const cell = cells?.[pi]?.[di];
                      const isToday = highlightToday && day === todayName;
                      return (
                        <td key={di} className={cn('px-3 py-2 border-b border-border text-center', isToday && 'bg-primary/5')}>
                          {cell?.subject ? (
                            <div className="rounded-lg px-2 py-1.5 text-white text-xs" style={{ backgroundColor: cell.color || '#3b82f6' }}>
                              <p className="font-bold">{cell.subject}</p>
                              {style !== 'compact' && cell.teacher && <p className="opacity-80">{cell.teacher}</p>}
                              {style !== 'compact' && cell.room && <p className="opacity-70 text-xs">{cell.room}</p>}
                            </div>
                          ) : showFreeLabel ? (
                            <span className="text-xs text-muted-foreground italic">Free</span>
                          ) : null}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
