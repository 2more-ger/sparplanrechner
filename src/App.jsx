import React, { useState, useMemo, useEffect } from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import {
    Info, Target, Calendar, ArrowRightLeft, Activity
} from 'lucide-react';

const MAX_YEARS = 100;

const App = () => {
    // Primäre Parameter
    const [params, setParams] = useState({
        initialCapital: 10000,
        monthlyRate: 500,
        annualInterest: 7.0,
        years: 25,
        inflation: 2.0
    });

    // Isolierte Zielplanung
    const [infoTarget, setInfoTarget] = useState(250000);
    const [infoMonths, setInfoMonths] = useState(240);

    // Persistenter State
    const [activeMode, setActiveMode] = useState('target');
    const [view, setView] = useState('chart');
    const [showMonthlyTable, setShowMonthlyTable] = useState(false);

    // Voll dynamische, bidirektionale Logik gekoppelt an Basis-Parameter
    useEffect(() => {
        const rate = Number(params.annualInterest) || 0;
        const r = rate > 0 ? Math.pow(1 + rate / 100, 1 / 12) - 1 : 0;
        const P = Number(params.initialCapital) || 0;
        const PMT = Number(params.monthlyRate) || 0;

        if (activeMode === 'target') {
            const target = Number(infoTarget) || 0;
            let n = 0;

            if (r > 0) {
                const denom = P * r + PMT;
                const numer = target * r + PMT;
                if (denom > 0 && numer > 0) {
                    n = Math.log(numer / denom) / Math.log(1 + r);
                }
            } else if (PMT > 0) {
                n = (target - P) / PMT;
            }

            const newMonths = !isFinite(n) || n < 0 ? 0 : Math.min(Math.round(n), MAX_YEARS * 12);
            if (infoMonths !== newMonths) setInfoMonths(newMonths);
        } else if (activeMode === 'months') {
            const months = Math.min(Number(infoMonths) || 0, MAX_YEARS * 12);
            let fv = 0;

            if (r > 0) {
                fv = P * Math.pow(1 + r, months) + PMT * ((Math.pow(1 + r, months) - 1) / r);
            } else {
                fv = P + PMT * months;
            }

            const newTarget = !isFinite(fv) || isNaN(fv) ? 0 : Math.round(fv);
            if (infoTarget !== newTarget) setInfoTarget(newTarget);
        }
    }, [infoTarget, infoMonths, activeMode, params]);

    // Daten-Engine
    const data = useMemo(() => {
        let results = [];
        let currentBalance = Number(params.initialCapital) || 0;
        let totalInvested = currentBalance;

        const inf = Number(params.inflation) || 0;
        const rate = Number(params.annualInterest) || 0;
        const pmt = Number(params.monthlyRate) || 0;
        const baseYears = Math.max(Math.round(Number(params.years) || 1), 1);

        const r = rate > 0 ? Math.pow(1 + rate / 100, 1 / 12) - 1 : 0;
        const safeTargetMonths = Number(infoMonths) || 0;

        const maxYearsNeeded = Math.min(Math.max(baseYears, Math.ceil(safeTargetMonths / 12)), MAX_YEARS);
        const totalMonths = maxYearsNeeded * 12;

        results.push({
            year: 0,
            nominal: Math.round(currentBalance),
            real: Math.round(currentBalance),
            invested: Math.round(totalInvested),
            totalMonths: 0,
            isYearEnd: true
        });

        for (let m = 1; m <= totalMonths; m++) {
            currentBalance = (currentBalance + pmt) * (1 + r);
            totalInvested += pmt;

            const yearFloat = m / 12;
            const inflationFactor = Math.pow(1 + inf / 100, yearFloat);
            const realValue = currentBalance / inflationFactor;

            results.push({
                year: yearFloat,
                nominal: Math.round(currentBalance),
                real: Math.round(realValue),
                invested: Math.round(totalInvested),
                totalMonths: m,
                isYearEnd: m % 12 === 0
            });
        }
        return results;
    }, [params, infoMonths]);

    const updateParam = (key, val) => {
        const numVal = parseFloat(val);
        setParams(prev => ({ ...prev, [key]: isNaN(numVal) ? 0 : numVal }));
    };

    const formatEuro = (val) => {
        try {
            return new Intl.NumberFormat('de-DE', {
                style: 'currency', currency: 'EUR', maximumFractionDigits: 0
            }).format(Number(val) || 0);
        } catch {
            return `${Math.round(Number(val) || 0)} €`;
        }
    };

    const safeBaseYears = Math.round(Number(params.years) || 1);
    const targetMonthsExact = safeBaseYears * 12;
    const targetYear = (Number(infoMonths) || 0) / 12;
    const currentProjection = data.find(d => d.totalMonths === targetMonthsExact) || data[data.length - 1] || { nominal: 0, real: 0, invested: 0 };

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
            <div className="max-w-6xl mx-auto">
                <header className="mb-8 border-b border-slate-200 pb-4 flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-800">Sparplan-Analytik Pro</h1>
                        <p className="text-slate-500 mt-2">Quantitative Vermögensprojektion und Szenario-Planung.</p>
                    </div>
                    <div className="text-right hidden md:block">
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-widest">Systemstatus</span>
                        <div className="flex items-center gap-2 text-emerald-500 font-mono text-sm">
                            <Activity size={14} /> Engine validiert
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Parameter */}
                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <h2 className="text-lg font-semibold mb-5 flex items-center gap-2 text-slate-700">
                                <Info size={18} className="text-blue-600" /> Basis-Parameter
                            </h2>
                            <div className="space-y-5">
                                <InputGroup label="Startkapital" value={params.initialCapital} onChange={v => updateParam('initialCapital', v)} unit="€" />
                                <InputGroup label="Monatliche Rate" value={params.monthlyRate} onChange={v => updateParam('monthlyRate', v)} unit="€" />
                                <InputGroup label="Rendite (p.a.)" value={params.annualInterest} onChange={v => updateParam('annualInterest', v)} unit="%" step="0.1" />
                                <InputGroup label="Dauer (Jahre)" value={params.years} onChange={v => updateParam('years', v)} unit="J" />
                                <hr className="border-slate-100" />
                                <InputGroup label="Inflationsrate" value={params.inflation} onChange={v => updateParam('inflation', v)} unit="%" step="0.1" />
                            </div>
                        </div>

                        {/* KPI Summary */}
                        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800">
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Projektion @ {safeBaseYears} Jahre</p>
                            <p className="text-3xl font-bold mt-2 text-emerald-400">
                                {formatEuro(currentProjection.nominal)}
                            </p>
                            <div className="mt-6 pt-6 border-t border-slate-700 grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Kaufkraft</p>
                                    <p className="text-lg font-semibold text-amber-400">
                                        {formatEuro(currentProjection.real)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Investiert</p>
                                    <p className="text-lg font-semibold text-blue-400">
                                        {formatEuro(currentProjection.invested)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Visualisierung */}
                    <main className="lg:col-span-8 flex flex-col gap-6">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                                <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
                                    <button onClick={() => setView('chart')} className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${view === 'chart' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Visualisierung</button>
                                    <button onClick={() => setView('table')} className={`flex-1 sm:flex-none px-5 py-2 rounded-lg text-sm font-bold transition-all ${view === 'table' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}>Datenblatt</button>
                                </div>
                                {view === 'table' && (
                                    <label className="flex items-center gap-2 cursor-pointer ml-1 sm:ml-0">
                                        <span className="text-[11px] font-bold text-slate-400 uppercase">Monatlich</span>
                                        <div className="relative">
                                            <input type="checkbox" className="sr-only" checked={showMonthlyTable} onChange={() => setShowMonthlyTable(!showMonthlyTable)} />
                                            <div className={`block w-10 h-6 rounded-full transition-colors ${showMonthlyTable ? 'bg-blue-500' : 'bg-slate-300'}`}></div>
                                            <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${showMonthlyTable ? 'transform translate-x-4' : ''}`}></div>
                                        </div>
                                    </label>
                                )}
                            </div>

                            <div className="h-[400px] w-full relative">
                                {view === 'chart' ? (
                                    <ResponsiveContainer width="100%" height={400}>
                                        <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }} height={400}>
                                            <defs>
                                                <linearGradient id="colorNominal" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="year" type="number" domain={['dataMin', 'dataMax']} stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#f8fafc', padding: '12px' }} formatter={(value) => [formatEuro(value), '']} labelFormatter={(year) => `Jahr ${Math.floor(year || 0)} (${Math.round((year || 0) * 12)} Monate)`} />
                                            <Legend verticalAlign="top" height={40} iconType="circle" />
                                            <Area type="monotone" dataKey="real" name="Kaufkraft" stroke="#f59e0b" fill="url(#colorReal)" strokeWidth={2} strokeDasharray="5 5" isAnimationActive={false} />
                                            <Area type="monotone" dataKey="invested" name="Investiert" stroke="#3b82f6" fill="transparent" strokeWidth={2} strokeDasharray="3 3" isAnimationActive={false} />
                                            <Area type="monotone" dataKey="nominal" name="Nominal" stroke="#10b981" fill="url(#colorNominal)" strokeWidth={3} isAnimationActive={false} />
                                            {targetYear > 0 && <ReferenceLine x={targetYear} stroke="#f43f5e" strokeWidth={2} strokeDasharray="3 3" />}
                                            <ReferenceLine x={safeBaseYears} stroke="#334155" strokeWidth={1} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <TableDisplay data={data} formatEuro={formatEuro} showMonthly={showMonthlyTable} />
                                )}
                            </div>

                            <div className="mt-4 p-3 bg-slate-50 rounded-xl flex items-center justify-between text-[10px] font-mono border border-slate-100 uppercase tracking-tighter">
                                <div className="flex gap-4">
                                    <span className="text-slate-400">Snapshot Jahr {safeBaseYears}:</span>
                                    <span className="text-emerald-600 font-bold">NOM: {formatEuro(currentProjection.nominal)}</span>
                                    <span className="text-amber-600 font-bold">REAL: {formatEuro(currentProjection.real)}</span>
                                </div>
                                <div className="text-slate-400">Target @ Year {targetYear.toFixed(1)}</div>
                            </div>
                        </div>

                        {/* Zielplanung Modul */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 border-l-4 border-l-rose-500">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                                    <Target size={20} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-800">Interaktive Zielplanung</h2>
                                    <p className="text-xs text-slate-500">Referenzlinie im Graphen (Rot)</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-widest">
                                        <ArrowRightLeft size={12} /> Zielkapital {activeMode === 'target' && <span className="text-rose-500 ml-1">(Fixiert)</span>}
                                    </label>
                                    <input type="number" value={infoTarget === 0 ? '' : infoTarget} onChange={(e) => { setActiveMode('target'); setInfoTarget(parseFloat(e.target.value) || 0); }} className={`text-2xl font-bold border-none rounded-xl p-3 focus:ring-2 focus:ring-rose-500 outline-none w-full transition-colors ${activeMode === 'target' ? 'bg-rose-50 text-slate-900' : 'bg-slate-50 text-slate-500'}`} placeholder="0" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-2 tracking-widest">
                                        <Calendar size={12} /> Zeit in Monaten {activeMode === 'months' && <span className="text-rose-500 ml-1">(Fixiert)</span>}
                                    </label>
                                    <input type="number" value={infoMonths === 0 ? '' : infoMonths} onChange={(e) => { setActiveMode('months'); setInfoMonths(parseInt(e.target.value) || 0); }} className={`text-2xl font-bold border-none rounded-xl p-3 focus:ring-2 focus:ring-rose-500 outline-none w-full transition-colors ${activeMode === 'months' ? 'bg-rose-50 text-slate-900' : 'bg-slate-50 text-slate-500'}`} placeholder="0" />
                                </div>
                            </div>

                            <div className="mt-6 flex flex-col md:flex-row items-center justify-between pt-6 border-t border-slate-100 gap-4">
                                <div className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-100">
                                    Erreicht in: {Math.floor((Number(infoMonths) || 0) / 12)} Jahren & {(Number(infoMonths) || 0) % 12} Monaten
                                </div>
                                <div className="text-[10px] text-slate-400 italic md:text-right pl-1">
                                    Echtzeit-Kalkulation. Ändere die Basis-Parameter, um die Auswirkungen auf das fixierte Ziel zu sehen.
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};

const InputGroup = ({ label, value, onChange, unit, step = "100" }) => (
    <div className="flex flex-col gap-1.5">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</label>
        <div className="relative group">
            <input type="number" value={value === 0 ? '' : value} onChange={(e) => onChange(e.target.value)} className="w-full bg-slate-50 border border-slate-100 group-hover:border-slate-300 rounded-xl py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all pr-12 font-semibold text-slate-700 text-sm" step={step} placeholder="0" />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] font-bold">{unit}</span>
        </div>
    </div>
);

const TableDisplay = ({ data, formatEuro, showMonthly }) => {
    const displayData = showMonthly ? data : data.filter(d => d.isYearEnd);

    return (
        <div className="overflow-auto h-full rounded-xl border border-slate-100">
            <table className="w-full text-left text-[10px] border-collapse relative">
                <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm outline outline-1 outline-slate-100">
                    <tr>
                        <th className="p-3 font-bold text-slate-500 uppercase">Zeitraum</th>
                        <th className="p-3 font-bold text-slate-500 uppercase text-right">Nominal</th>
                        <th className="p-3 font-bold text-slate-500 uppercase text-right">Real (Gelb)</th>
                        <th className="p-3 font-bold text-slate-500 uppercase text-right">Eingezahlt</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {displayData.map((row) => (
                        <tr key={"m" + row.totalMonths} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-3 font-mono text-slate-400">
                                {showMonthly ? `M ${row.totalMonths} ` : `Jahr ${Math.floor(row.totalMonths / 12)} `}
                                {!showMonthly && <span className="text-[9px]">({row.totalMonths}m)</span>}
                            </td>
                            <td className="p-4 text-right text-emerald-600 font-bold">{formatEuro(row.nominal)}</td>
                            <td className="p-4 text-right text-amber-600 font-semibold">{formatEuro(row.real)}</td>
                            <td className="p-4 text-right text-blue-500">{formatEuro(row.invested)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default App;