'use client';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface Props { title?: string; subtitle?: string; calculatorType?: string; resultLabel?: string; resultPrefix?: string; resultSuffix?: string; customFormula?: string; style?: string; customFields?: any[]; }

function BasicCalc() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const buttons = ['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','C','=','+'];
  const press = (v: string) => {
    if (v === 'C') { setExpr(''); setResult(null); return; }
    if (v === '=') {
      try { const r = eval(expr.replace('÷','/').replace('×','*').replace('−','-')); setResult(String(r)); } catch { setResult('Error'); }
      return;
    }
    setExpr(e => e + v);
  };
  return (
    <div className="max-w-xs mx-auto">
      <div className="bg-muted rounded-xl p-4 mb-3 text-right">
        <p className="text-sm text-muted-foreground min-h-5">{expr || '0'}</p>
        {result !== null && <p className="text-2xl font-bold">{result}</p>}
      </div>
      <div className="grid grid-cols-4 gap-2">
        {buttons.map(b => (
          <button key={b} onClick={() => press(b)}
            className={cn('py-3 rounded-xl font-bold text-sm transition-all hover:scale-95', b === '=' ? 'col-span-2 bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/70')}>
            {b}
          </button>
        ))}
      </div>
    </div>
  );
}

function PercentageCalc({ resultLabel, resultPrefix, resultSuffix }: any) {
  const [val, setVal] = useState(''); const [pct, setPct] = useState('');
  const result = parseFloat(val) * parseFloat(pct) / 100;
  return (
    <div className="space-y-4 max-w-sm mx-auto">
      <div className="flex gap-3 items-center"><input type="number" value={pct} onChange={e => setPct(e.target.value)} placeholder="%" className="border rounded-lg px-3 py-2 w-24 focus:ring-2 focus:ring-primary/30 outline-none" /><span className="text-muted-foreground">% of</span><input type="number" value={val} onChange={e => setVal(e.target.value)} placeholder="Value" className="border rounded-lg px-3 py-2 flex-1 focus:ring-2 focus:ring-primary/30 outline-none" /></div>
      {!isNaN(result) && val && pct && <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-sm text-muted-foreground">{resultLabel || 'Result'}</p><p className="text-3xl font-black text-primary">{resultPrefix}{result.toFixed(2)}{resultSuffix}</p></div>}
    </div>
  );
}

function CGPACalc({ resultLabel, resultPrefix, resultSuffix }: any) {
  const [grades, setGrades] = useState([{ grade: '', credits: '' }]);
  const gradePoints: Record<string, number> = { 'A+':10,'A':9,'B+':8,'B':7,'C':6,'D':5,'F':0,'O':10,'E':9 };
  const cgpa = (() => {
    const valid = grades.filter(g => g.grade && g.credits && gradePoints[g.grade] !== undefined);
    if (!valid.length) return null;
    const totalCredits = valid.reduce((s, g) => s + parseFloat(g.credits), 0);
    const totalPoints = valid.reduce((s, g) => s + gradePoints[g.grade] * parseFloat(g.credits), 0);
    return (totalPoints / totalCredits).toFixed(2);
  })();
  return (
    <div className="max-w-md mx-auto space-y-3">
      {grades.map((g, i) => (
        <div key={i} className="flex gap-2">
          <select value={g.grade} onChange={e => setGrades(gs => gs.map((x,j) => j===i ? {...x,grade:e.target.value} : x))} className="border rounded-lg px-2 py-2 flex-1 outline-none focus:ring-2 focus:ring-primary/30">
            <option value="">Grade</option>
            {Object.keys(gradePoints).map(k => <option key={k}>{k}</option>)}
          </select>
          <input type="number" placeholder="Credits" value={g.credits} onChange={e => setGrades(gs => gs.map((x,j) => j===i ? {...x,credits:e.target.value} : x))} className="border rounded-lg px-3 py-2 w-24 outline-none focus:ring-2 focus:ring-primary/30" />
          <button onClick={() => setGrades(gs => gs.filter((_,j) => j!==i))} className="text-destructive text-sm px-2">✕</button>
        </div>
      ))}
      <button onClick={() => setGrades(gs => [...gs, {grade:'',credits:''}])} className="text-sm text-primary hover:underline">+ Add Course</button>
      {cgpa && <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-sm text-muted-foreground">{resultLabel || 'CGPA'}</p><p className="text-3xl font-black text-primary">{resultPrefix}{cgpa}{resultSuffix}</p></div>}
    </div>
  );
}

function EMICalc({ resultLabel, resultPrefix, resultSuffix }: any) {
  const [principal, setPrincipal] = useState(''); const [rate, setRate] = useState(''); const [tenure, setTenure] = useState('');
  const emi = (() => {
    const P = parseFloat(principal), R = parseFloat(rate) / 100 / 12, N = parseFloat(tenure);
    if (!P || !R || !N) return null;
    return (P * R * Math.pow(1 + R, N) / (Math.pow(1 + R, N) - 1)).toFixed(2);
  })();
  return (
    <div className="max-w-sm mx-auto space-y-4">
      {[['Loan Amount (₹)', principal, setPrincipal],['Annual Interest Rate (%)', rate, setRate],['Tenure (Months)', tenure, setTenure]].map(([label, val, set]: any, i) => (
        <div key={i}><label className="text-sm font-medium mb-1 block">{label}</label><input type="number" value={val} onChange={e => set(e.target.value)} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/30" /></div>
      ))}
      {emi && <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-sm text-muted-foreground">{resultLabel || 'Monthly EMI'}</p><p className="text-3xl font-black text-primary">{resultPrefix}₹{emi}{resultSuffix}</p></div>}
    </div>
  );
}

export function CalculatorBlock({ title, subtitle, calculatorType = 'basic', resultLabel, resultPrefix = '', resultSuffix = '', customFormula = '', style = 'card', customFields = [] }: Props) {
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const customResult = (() => {
    if (calculatorType !== 'custom' || !customFormula) return null;
    try {
      const vals = Object.fromEntries(customFields.map(f => [f.label.replace(/\s+/g,'_'), parseFloat(customValues[f.label] || '0')]));
      // eslint-disable-next-line no-new-func
      return new Function(...Object.keys(vals), `return ${customFormula}`)(...Object.values(vals));
    } catch { return 'Error'; }
  })();

  return (
    <section className="py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-8">
            {title && <h2 className="text-3xl font-black mb-2">{title}</h2>}
            {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
          </div>
        )}
        <div className={cn('rounded-2xl', style === 'card' && 'border shadow-lg bg-card p-8', style === 'minimal' && 'py-4', style === 'inline' && 'p-4')}>
          {calculatorType === 'basic' && <BasicCalc />}
          {calculatorType === 'percentage' && <PercentageCalc resultLabel={resultLabel} resultPrefix={resultPrefix} resultSuffix={resultSuffix} />}
          {calculatorType === 'cgpa' && <CGPACalc resultLabel={resultLabel} resultPrefix={resultPrefix} resultSuffix={resultSuffix} />}
          {calculatorType === 'emi' && <EMICalc resultLabel={resultLabel} resultPrefix={resultPrefix} resultSuffix={resultSuffix} />}
          {calculatorType === 'custom' && (
            <div className="max-w-sm mx-auto space-y-4">
              {customFields.map((f, i) => (
                <div key={i}><label className="text-sm font-medium mb-1 block">{f.label}</label>
                  {f.type === 'select' ? (
                    <select value={customValues[f.label] || ''} onChange={e => setCustomValues(v => ({...v,[f.label]:e.target.value}))} className="w-full border rounded-lg px-3 py-2 outline-none">
                      {f.options.map((o: string) => <option key={o}>{o}</option>)}
                    </select>
                  ) : <input type="number" min={f.min} max={f.max} value={customValues[f.label] || ''} onChange={e => setCustomValues(v => ({...v,[f.label]:e.target.value}))} className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary/30" />}
                </div>
              ))}
              {customResult !== null && <div className="p-4 rounded-xl bg-primary/10 text-center"><p className="text-sm text-muted-foreground">{resultLabel || 'Result'}</p><p className="text-3xl font-black text-primary">{resultPrefix}{customResult}{resultSuffix}</p></div>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
