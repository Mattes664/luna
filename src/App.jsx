import { useEffect, useMemo, useRef, useState } from 'react';
import { Home, CalendarDays, BarChart3, Settings as Cog, ChevronLeft, ChevronRight, Droplet, Download, Upload, Trash2, Moon } from 'lucide-react';
import { load, save, wipe, defaults, effDays, stats, predict, today, add, diff, parse, pad } from './lib';

const MOODS = ['Šťastná', 'Unavená', 'Podráždená', 'Úzkostná'];
const SYMS = ['Kŕče', 'Bolesť hlavy', 'Nafukovanie', 'Akné'];
const FLOW = ['Slabé', 'Stredné', 'Silné'];
const MONTHS = ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December'];
const GEN = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const WD = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
const dn = (n) => (n === 1 ? 'deň' : n >= 2 && n <= 4 ? 'dni' : 'dní');
const longDate = (s) => { const d = parse(s); return `${d.getDate()}. ${GEN[d.getMonth()]} ${d.getFullYear()}`; };

const Card = ({ className = '', children }) => <div className={`bg-white rounded-2xl shadow-sm p-5 animate-fade ${className}`}>{children}</div>;
const Chip = ({ on, onClick, children }) => (
  <button onClick={onClick} className={`px-3.5 py-2 rounded-full text-sm border transition active:scale-95 ${on ? 'bg-coral text-white border-coral' : 'bg-white border-stone-200 text-stone-600'}`}>{children}</button>
);
const Stepper = ({ v, set, min, max, unit }) => (
  <div className="flex items-center justify-center gap-6 my-6">
    <button className="w-12 h-12 rounded-full bg-white shadow text-2xl text-deep active:scale-95" onClick={() => set(Math.max(min, v - 1))}>−</button>
    <div className="text-center w-24"><div className="text-6xl font-light text-deep">{v}</div><div className="text-stone-500 text-sm">{unit}</div></div>
    <button className="w-12 h-12 rounded-full bg-white shadow text-2xl text-deep active:scale-95" onClick={() => set(Math.min(max, v + 1))}>+</button>
  </div>
);

function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [last, setLast] = useState(today());
  const [c, setC] = useState(28);
  const [p, setP] = useState(5);
  const titles = ['Kedy ti začala posledná menštruácia?', 'Aká je priemerná dĺžka tvojho cyklu?', 'Ako dlho zvyčajne trvá menštruácia?'];
  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col px-6" style={{ paddingTop: 'calc(2rem + env(safe-area-inset-top))', paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}>
      <div className="flex items-center gap-2 text-deep text-2xl font-semibold"><Moon /> Luna</div>
      <p className="text-stone-500 mt-1 text-sm">Tvoje dáta zostávajú len v tomto zariadení.</p>
      <div className="flex-1 flex flex-col justify-center animate-fade" key={step}>
        <h1 className="text-2xl font-semibold text-center">{titles[step]}</h1>
        {step === 0 && <input type="date" max={today()} value={last} onChange={(e) => setLast(e.target.value)} className="mt-8 w-full p-4 rounded-2xl bg-white shadow-sm text-lg text-center" />}
        {step === 1 && <Stepper v={c} set={setC} min={20} max={45} unit="dní" />}
        {step === 2 && <Stepper v={p} set={setP} min={2} max={10} unit="dní" />}
      </div>
      <div className="flex justify-center gap-2 mb-5">{[0, 1, 2].map((i) => <span key={i} className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-coral' : 'w-2 bg-stone-300'}`} />)}</div>
      <div className="flex gap-3">
        {step > 0 && <button onClick={() => setStep(step - 1)} className="px-5 py-4 rounded-2xl bg-white shadow-sm">Späť</button>}
        <button disabled={!last} onClick={() => (step < 2 ? setStep(step + 1) : onDone(last, c, p))} className="flex-1 py-4 rounded-2xl bg-coral text-white font-semibold shadow active:scale-95 transition">{step < 2 ? 'Pokračovať' : 'Začať'}</button>
      </div>
    </div>
  );
}

function Dashboard({ s, days, info, onToggle }) {
  const t = today();
  const { ps } = stats(days, s.settings);
  const lastStart = ps.length ? ps[ps.length - 1].start : null;
  const cyc = info.cycle;
  const cd = lastStart ? diff(t, lastStart) + 1 : null;
  let phase = 'Zaznamenaj prvú menštruáciu', sub = '';
  if (lastStart) {
    const ovDay = cyc - 13;
    if (days[t]?.period) phase = 'Menštruácia';
    else if (cd >= ovDay - 5 && cd <= ovDay + 1) phase = 'Ovulácia / Plodné dni';
    else if (cd < ovDay - 5) phase = 'Folikulárna fáza';
    else phase = 'Luteálna fáza';
    const left = diff(add(lastStart, cyc), t);
    sub = left > 0 ? `Do ďalšej menštruácie zostáva ${left} ${dn(left)}` : left === 0 ? 'Menštruácia sa očakáva dnes' : `Menštruácia mešká ${-left} ${dn(-left)}`;
  }
  const R = 84, C = 2 * Math.PI * R, prog = cd ? Math.min(cd, cyc) / cyc : 0;
  return (
    <div className="space-y-4">
      <Card className="flex flex-col items-center py-8">
        <div className="relative w-52 h-52">
          <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
            <circle cx="100" cy="100" r={R} fill="none" stroke="#FCE4E8" strokeWidth="14" />
            <circle cx="100" cy="100" r={R} fill="none" stroke="#F0707F" strokeWidth="14" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} style={{ transition: 'stroke-dashoffset .8s ease' }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {cd ? <><div className="text-5xl font-light text-deep">{cd}.</div><div className="text-stone-500 text-sm">deň cyklu</div></> : <Moon className="text-coral" size={44} />}
          </div>
        </div>
        <div className="mt-5 text-xl font-semibold text-center">{phase}</div>
        {sub && <div className="text-stone-500 mt-1 text-center">{sub}</div>}
      </Card>
      <button onClick={onToggle} className={`w-full py-5 rounded-2xl text-lg font-semibold shadow flex items-center justify-center gap-2 active:scale-95 transition ${s.ongoing ? 'bg-white text-deep border-2 border-coral' : 'bg-coral text-white'}`}>
        <Droplet size={22} /> {s.ongoing ? 'Ukončiť menštruáciu' : 'Zaznamenať menštruáciu'}
      </button>
      {s.ongoing && <p className="text-center text-sm text-stone-500">Menštruácia prebieha – dni sa dopĺňajú automaticky.</p>}
    </div>
  );
}

function CalendarView({ days, info, onPick }) {
  const t = today(), now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const go = (n) => setYm(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const off = (new Date(ym.y, ym.m, 1).getDay() + 6) % 7;
  const n = new Date(ym.y, ym.m + 1, 0).getDate();
  const cells = [...Array(off).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => go(-1)} className="p-2 rounded-full active:bg-stone-100"><ChevronLeft /></button>
          <div className="font-semibold text-lg">{MONTHS[ym.m]} {ym.y}</div>
          <button onClick={() => go(1)} className="p-2 rounded-full active:bg-stone-100"><ChevronRight /></button>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-stone-400 mb-2">{WD.map((w) => <div key={w}>{w}</div>)}</div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((d, i) => {
            if (!d) return <div key={i} />;
            const k = `${ym.y}-${pad(ym.m + 1)}-${pad(d)}`, e = days[k];
            let cls = 'text-stone-700';
            if (e?.period) cls = 'bg-deep text-white';
            else if (info.pred.has(k)) cls = 'border-2 border-dashed border-coral text-deep bg-coral/10';
            else if (info.last && k > info.last && info.ov.has(k)) cls = 'bg-lav text-white';
            else if (info.last && k > info.last && info.fert.has(k)) cls = 'bg-sage/30';
            const dot = e && (e.mood?.length || e.symptoms?.length || e.note || e.flow);
            return (
              <button key={i} onClick={() => onPick(k)} className={`aspect-square rounded-full flex flex-col items-center justify-center text-sm relative active:scale-90 transition ${cls} ${k === t ? 'ring-2 ring-stone-700' : ''}`}>
                {d}{dot && <span className={`absolute bottom-1 w-1 h-1 rounded-full ${e.period ? 'bg-white' : 'bg-coral'}`} />}
              </button>
            );
          })}
        </div>
      </Card>
      <Card className="text-sm space-y-2">
        <Legend cls="bg-deep" label="Potvrdená menštruácia" />
        <Legend cls="border-2 border-dashed border-coral bg-coral/10" label="Predpoveď menštruácie" />
        <Legend cls="bg-sage/40" label="Plodné dni" />
        <Legend cls="bg-lav" label="Ovulácia" />
      </Card>
    </div>
  );
}
const Legend = ({ cls, label }) => <div className="flex items-center gap-3"><span className={`w-5 h-5 rounded-full ${cls}`} />{label}</div>;

function DaySheet({ date, entry, canPeriod, onSave, onClose }) {
  const [e, setE] = useState({ period: false, flow: '', mood: [], symptoms: [], note: '', ...entry });
  const tg = (k, v) => setE((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((i) => i !== v) : [...x[k], v] }));
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/30" onClick={onClose}>
      <div className="w-full max-w-md mx-auto bg-cream rounded-t-3xl p-5 max-h-[88vh] overflow-y-auto animate-up space-y-5" style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }} onClick={(ev) => ev.stopPropagation()}>
        <div className="w-10 h-1 bg-stone-300 rounded-full mx-auto" />
        <h2 className="text-xl font-semibold">{longDate(date)}</h2>
        {canPeriod && (
          <div>
            <Chip on={e.period} onClick={() => setE((x) => ({ ...x, period: !x.period, flow: x.period ? '' : x.flow }))}>🩸 Menštruácia</Chip>
            {e.period && <div className="flex gap-2 mt-3">{FLOW.map((f) => <Chip key={f} on={e.flow === f} onClick={() => setE((x) => ({ ...x, flow: x.flow === f ? '' : f }))}>{f}</Chip>)}</div>}
          </div>
        )}
        <div><div className="text-sm text-stone-500 mb-2">Nálada</div><div className="flex flex-wrap gap-2">{MOODS.map((m) => <Chip key={m} on={e.mood.includes(m)} onClick={() => tg('mood', m)}>{m}</Chip>)}</div></div>
        <div><div className="text-sm text-stone-500 mb-2">Príznaky</div><div className="flex flex-wrap gap-2">{SYMS.map((m) => <Chip key={m} on={e.symptoms.includes(m)} onClick={() => tg('symptoms', m)}>{m}</Chip>)}</div></div>
        <textarea value={e.note} onChange={(ev) => setE({ ...e, note: ev.target.value })} placeholder="Poznámka…" rows={3} className="w-full p-3 rounded-2xl bg-white shadow-sm resize-none outline-none" />
        <button onClick={() => onSave(date, e)} className="w-full py-4 rounded-2xl bg-coral text-white font-semibold shadow active:scale-95 transition">Uložiť</button>
      </div>
    </div>
  );
}

function StatsView({ days, s }) {
  const st = stats(days, s.settings), t = today();
  const rows = st.ps.map((p, i) => { const nx = st.ps[i + 1]; return { ...p, cyc: nx ? diff(nx.start, p.start) : diff(t, p.start) + 1, open: !nx }; }).reverse().slice(0, 12);
  const max = Math.max(35, ...rows.map((r) => r.cyc));
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center"><div className="text-4xl font-light text-deep">{st.cycle}</div><div className="text-sm text-stone-500">priemerná dĺžka cyklu (dní)</div></Card>
        <Card className="text-center"><div className="text-4xl font-light text-deep">{st.period}</div><div className="text-sm text-stone-500">priemerná dĺžka menštruácie (dní)</div></Card>
      </div>
      {!st.learned && <p className="text-sm text-stone-500 text-center">Zatiaľ sa používajú tvoje nastavené hodnoty. Po dvoch zaznamenaných cykloch sa spresnia.</p>}
      <Card>
        <h3 className="font-semibold mb-3">História cyklov</h3>
        {rows.length === 0 && <p className="text-stone-500 text-sm">Zatiaľ nie sú zaznamenané žiadne cykly.</p>}
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.start}>
              <div className="flex justify-between text-sm"><span>{parse(r.start).getDate()}. {GEN[parse(r.start).getMonth()]} {parse(r.start).getFullYear()}</span><span className="text-stone-500">{r.cyc} {dn(r.cyc)}{r.open ? ' (prebieha)' : ''} · menštruácia {r.len} {dn(r.len)}</span></div>
              <div className="h-3 bg-stone-100 rounded-full overflow-hidden mt-1 flex"><div className="bg-deep h-full" style={{ width: `${(r.len / max) * 100}%` }} /><div className={`h-full ${r.open ? 'bg-coral/30' : 'bg-coral/60'}`} style={{ width: `${((r.cyc - r.len) / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function SettingsView({ s, setS }) {
  const file = useRef();
  const set = (k, v) => setS((p) => ({ ...p, settings: { ...p.settings, [k]: v } }));
  const exp = () => {
    const b = new Blob([JSON.stringify({ app: 'luna', version: 1, ...s }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `luna-zaloha-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const imp = (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(r.result);
        if (!o.settings || typeof o.days !== 'object') throw new Error();
        setS({ ...defaults, settings: { ...defaults.settings, ...o.settings, onboarded: true }, days: o.days, ongoing: !!o.ongoing });
        alert('Záloha bola úspešne načítaná.');
      } catch { alert('Súbor nie je platná záloha Luny.'); }
    };
    r.readAsText(f); ev.target.value = '';
  };
  const reset = () => { if (confirm('Naozaj vymazať všetky dáta? Túto akciu nie je možné vrátiť.')) { wipe(); setS(defaults); } };
  return (
    <div className="space-y-4">
      <Card><h3 className="font-semibold text-center">Dĺžka cyklu</h3><Stepper v={s.settings.cycleLen} set={(v) => set('cycleLen', v)} min={20} max={45} unit="dní" /></Card>
      <Card><h3 className="font-semibold text-center">Dĺžka menštruácie</h3><Stepper v={s.settings.periodLen} set={(v) => set('periodLen', v)} min={2} max={10} unit="dní" /></Card>
      <Card className="space-y-3">
        <h3 className="font-semibold">Záloha dát</h3>
        <p className="text-sm text-stone-500">Dáta sú uložené len v tomto zariadení. Pred zmenou telefónu alebo vymazaním dát Safari si stiahni zálohu.</p>
        <button onClick={exp} className="w-full py-3 rounded-xl bg-coral text-white flex items-center justify-center gap-2"><Download size={18} /> Exportovať zálohu (JSON)</button>
        <button onClick={() => file.current.click()} className="w-full py-3 rounded-xl bg-white border border-coral text-deep flex items-center justify-center gap-2"><Upload size={18} /> Importovať zálohu</button>
        <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={imp} />
      </Card>
      <button onClick={reset} className="w-full py-3 rounded-xl text-red-600 flex items-center justify-center gap-2"><Trash2 size={18} /> Vymazať všetky dáta</button>
    </div>
  );
}

const TABS = [['Prehľad', Home], ['Kalendár', CalendarDays], ['Štatistiky', BarChart3], ['Nastavenia', Cog]];

export default function App() {
  const [s, setS] = useState(load);
  const [tab, setTab] = useState(0);
  const [sheet, setSheet] = useState(null);
  useEffect(() => save(s), [s]);
  const days = useMemo(() => effDays(s), [s]);
  const info = useMemo(() => predict(days, s.settings), [days, s.settings]);

  if (!s.settings.onboarded) {
    return <Onboarding onDone={(last, c, p) => {
      const t = today(), d = {}, end = add(last, p - 1), upto = end < t ? end : t;
      for (let k = last; k <= upto; k = add(k, 1)) d[k] = { period: true };
      setS({ settings: { cycleLen: c, periodLen: p, onboarded: true }, days: d, ongoing: end >= t });
    }} />;
  }

  const toggle = () => setS((p) => {
    const d = effDays(p), t = today();
    if (p.ongoing) return { ...p, days: d, ongoing: false };
    return { ...p, days: { ...d, [t]: { ...d[t], period: true } }, ongoing: true };
  });
  const saveDay = (date, e) => setS((p) => {
    const d = effDays(p), was = d[date]?.period;
    const empty = !e.period && !e.flow && !e.mood.length && !e.symptoms.length && !e.note.trim();
    if (empty) delete d[date]; else d[date] = { ...e, note: e.note.trim() };
    return { ...p, days: d, ongoing: p.ongoing && !(was && !e.period) };
  });

  return (
    <div className="max-w-md mx-auto min-h-screen px-4" style={{ paddingTop: 'calc(1rem + env(safe-area-inset-top))', paddingBottom: 'calc(6.5rem + env(safe-area-inset-bottom))' }}>
      <h1 className="text-2xl font-semibold text-deep flex items-center gap-2 mb-4"><Moon size={24} /> {TABS[tab][0]}</h1>
      {tab === 0 && <Dashboard s={s} days={days} info={info} onToggle={toggle} />}
      {tab === 1 && <CalendarView days={days} info={info} onPick={setSheet} />}
      {tab === 2 && <StatsView days={days} s={s} />}
      {tab === 3 && <SettingsView s={s} setS={setS} />}
      <nav className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur border-t border-stone-100 z-40" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-md mx-auto grid grid-cols-4">
          {TABS.map(([label, Icon], i) => (
            <button key={label} onClick={() => setTab(i)} className={`py-3 flex flex-col items-center gap-0.5 text-xs transition ${tab === i ? 'text-deep' : 'text-stone-400'}`}>
              <Icon size={22} strokeWidth={tab === i ? 2.4 : 1.8} />{label}
            </button>
          ))}
        </div>
      </nav>
      {sheet && <DaySheet key={sheet} date={sheet} entry={days[sheet]} canPeriod={sheet <= today()} onSave={(d, e) => { saveDay(d, e); setSheet(null); }} onClose={() => setSheet(null)} />}
    </div>
  );
}
