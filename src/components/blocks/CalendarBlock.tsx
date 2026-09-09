'use client';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface CalEvent { title: string; date: string; color: string; description: string; }
interface Props { title?: string; subtitle?: string; dataSource?: string; staticEvents?: CalEvent[]; defaultView?: string; showMiniCalendar?: boolean; allowEventClick?: boolean; eventClickAction?: string; style?: string; }

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function CalendarBlock({ title, subtitle, dataSource = 'static', staticEvents = [], defaultView = 'month', showMiniCalendar = false, allowEventClick = true, eventClickAction = 'modal', style = 'full' }: Props) {
  const today = new Date();
  const [current, setCurrent] = useState({ month: today.getMonth(), year: today.getFullYear() });
  const [view, setView] = useState(defaultView);
  const [selectedEvent, setSelectedEvent] = useState<CalEvent | null>(null);

  const daysInMonth = new Date(current.year, current.month + 1, 0).getDate();
  const firstDay = new Date(current.year, current.month, 1).getDay();

  const eventsForDay = (day: number) => {
    const dateStr = `${current.year}-${String(current.month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    return staticEvents.filter(e => e.date === dateStr);
  };

  const isToday = (day: number) => day === today.getDate() && current.month === today.getMonth() && current.year === today.getFullYear();

  const prev = () => setCurrent(c => c.month === 0 ? { month: 11, year: c.year - 1 } : { month: c.month - 1, year: c.year });
  const next = () => setCurrent(c => c.month === 11 ? { month: 0, year: c.year + 1 } : { month: c.month + 1, year: c.year });

  const agendaEvents = staticEvents
    .filter(e => new Date(e.date) >= new Date(`${current.year}-${String(current.month+1).padStart(2,'0')}-01`))
    .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 10);

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}

        <div className={cn('rounded-2xl overflow-hidden', style !== 'mini' && 'border shadow-lg bg-card')}>
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <div className="flex items-center gap-2">
              <button onClick={prev} className="p-1.5 rounded-lg hover:bg-muted transition-colors"><ChevronLeft className="w-5 h-5" /></button>
              <h3 className="font-bold text-lg min-w-44 text-center">{MONTHS[current.month]} {current.year}</h3>
              <button onClick={next} className="p-1.5 rounded-lg hover:bg-muted transition-colors"><ChevronRight className="w-5 h-5" /></button>
            </div>
            <div className="flex gap-1">
              {['month','agenda'].map(v => (
                <button key={v} onClick={() => setView(v)} className={cn('px-3 py-1 rounded-lg text-sm font-medium transition-colors capitalize', view === v ? 'bg-primary text-primary-foreground' : 'hover:bg-muted')}>{v}</button>
              ))}
            </div>
          </div>

          {view === 'month' && (
            <div className="p-4">
              <div className="grid grid-cols-7 mb-2">
                {DAYS.map(d => <div key={d} className="text-center text-xs font-bold text-muted-foreground py-2">{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-px bg-border rounded-xl overflow-hidden">
                {Array(firstDay).fill(null).map((_, i) => <div key={`e${i}`} className="bg-background h-20" />)}
                {Array(daysInMonth).fill(null).map((_, i) => {
                  const day = i + 1;
                  const dayEvents = eventsForDay(day);
                  return (
                    <div key={day} className={cn('bg-background h-20 p-1.5 overflow-hidden', isToday(day) && 'bg-primary/5')}>
                      <span className={cn('inline-flex w-6 h-6 items-center justify-center rounded-full text-sm mb-1', isToday(day) ? 'bg-primary text-primary-foreground font-bold' : 'text-foreground')}>{day}</span>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0,2).map((ev, j) => (
                          <div key={j} onClick={() => allowEventClick && setSelectedEvent(ev)}
                            className={cn('text-xs px-1 py-0.5 rounded text-white font-medium truncate', allowEventClick && 'cursor-pointer hover:opacity-80')}
                            style={{ backgroundColor: ev.color || '#3b82f6' }}>
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && <p className="text-xs text-muted-foreground">+{dayEvents.length - 2} more</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'agenda' && (
            <div className="p-4 space-y-3">
              {agendaEvents.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No upcoming events</p>
              ) : agendaEvents.map((ev, i) => (
                <div key={i} onClick={() => allowEventClick && setSelectedEvent(ev)}
                  className={cn('flex gap-4 p-4 rounded-xl border hover:shadow-sm transition-shadow', allowEventClick && 'cursor-pointer')}>
                  <div className="w-1 rounded-full flex-shrink-0" style={{ backgroundColor: ev.color }} />
                  <div>
                    <p className="font-bold">{ev.title}</p>
                    <p className="text-sm text-muted-foreground">{new Date(ev.date).toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
                    {ev.description && <p className="text-sm mt-1">{ev.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Event Modal */}
        {selectedEvent && eventClickAction === 'modal' && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedEvent(null)}>
            <div className="bg-card text-card-foreground rounded-2xl shadow-2xl p-6 max-w-sm w-full" onClick={e => e.stopPropagation()}>
              <div className="flex items-start justify-between mb-4">
                <div className="w-3 h-3 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: selectedEvent.color }} />
                <div className="flex-1 ml-3">
                  <h3 className="font-bold text-lg">{selectedEvent.title}</h3>
                  <p className="text-sm text-muted-foreground">{new Date(selectedEvent.date).toLocaleDateString()}</p>
                </div>
                <button onClick={() => setSelectedEvent(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              {selectedEvent.description && <p className="text-sm">{selectedEvent.description}</p>}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
