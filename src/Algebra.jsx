// Algebra.jsx — 10-module interactive algebra practice for ESO
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { db } from './firebase';
import { guardarRegistroLocal } from './utils/registrosLocales';
import { addDoc, collection, doc, getDoc } from 'firebase/firestore';
import { CheckCircle, XCircle, RefreshCw, Send, Share2, Maximize2, Minimize2 } from 'lucide-react';
import { leerRetoUrl, limpiarRetoUrl } from './utils/retoLink';
import PantallaReto, { textoBotonEnvio } from './components/retos/PantallaReto';
import ModalEnviarCompeticion from './components/ModalEnviarCompeticion';
import { M_FactorComun, M_Factorizacion, PASOS_NOMBRE } from './algebra/Factorizacion';
import BotonFichas from './components/BotonFichas';
import PantallaDual, { dualDisponible } from './components/PantallaDual';
import { M_Formulas, M_AreasPolinomios } from './algebra/ProblemasAlgebra';
import { TermPolinomios, TraduccionAlgebraica } from './algebra/Terminologia';
import PolyInput from './algebra/PolyInput';
import { genCombMonomios, genCombPolinomios } from './algebra/generadoresAlgebra';

// ─── Math utilities ───────────────────────────────────────────────────────────
const SUP = { 0:'', 1:'', 2:'²', 3:'³', 4:'⁴', 5:'⁵' };
const rInt = (lo, hi, ne) => { let v; do { v = Math.floor(Math.random()*(hi-lo+1))+lo; } while (ne !== undefined && v === ne); return v; };
const rItem = a => a[Math.floor(Math.random()*a.length)];

function normPoly(c) { const a=[...c]; while(a.length>1&&a[a.length-1]===0)a.pop(); return a; }
function polyEq(a,b) { const na=normPoly(a),nb=normPoly(b); return na.length===nb.length&&na.every((v,i)=>v===nb[i]); }
function evalPoly(coeffs, x) { return coeffs.reduce((s,c,i)=>s+c*Math.pow(x,i),0); }

function polyStr(coeffs) {
    const terms=[];
    for(let d=coeffs.length-1;d>=0;d--) {
        const c=coeffs[d]; if(!c) continue;
        const ac=Math.abs(c);
        let t;
        if(d===0) t=`${ac}`;
        else if(d===1) t=ac===1?'x':`${ac}x`;
        else t=ac===1?`x${SUP[d]||`^${d}`}`:`${ac}x${SUP[d]||`^${d}`}`;
        terms.push({neg:c<0,t});
    }
    if(!terms.length) return '0';
    let s=(terms[0].neg?'−':'')+terms[0].t;
    for(let i=1;i<terms.length;i++) s+=terms[i].neg?` − ${terms[i].t}`:` + ${terms[i].t}`;
    return s;
}

function monoDisp(coef, deg) {
    if(deg===0) return `${coef}`;
    const sign=coef<0?'−':''; const ac=Math.abs(coef);
    const lit=deg===1?'x':`x${SUP[deg]||`^${deg}`}`;
    return ac===1?`${sign}${lit}`:`${sign}${ac}${lit}`;
}
function monoLit(deg) { if(deg===0)return '1'; return deg===1?'x':`x${SUP[deg]||`^${deg}`}`; }

function addPoly(a,b){const l=Math.max(a.length,b.length);return Array.from({length:l},(_,i)=>(a[i]||0)+(b[i]||0));}
function subPoly(a,b){const l=Math.max(a.length,b.length);return Array.from({length:l},(_,i)=>(a[i]||0)-(b[i]||0));}
function mulPoly(a,b){const r=Array(a.length+b.length-1).fill(0);a.forEach((ca,i)=>b.forEach((cb,j)=>{r[i+j]+=ca*cb;}));return r;}

// Ruffini: descCoeffs in descending order, returns full bottom row
function ruffiniRow(descCoeffs, root) {
    const row=[descCoeffs[0]];
    for(let i=1;i<descCoeffs.length;i++) row.push(descCoeffs[i]+row[row.length-1]*root);
    return row;
}
const toDesc = c => normPoly(c).reverse();
const toAsc  = c => [...c].reverse();


// PolyInput (botones +/− por grado): ./algebra/PolyInput.jsx

// ─── Shared UI ────────────────────────────────────────────────────────────────
const CARD = { background:'#161b22', borderRadius:14, padding:20, border:'1px solid #30363d' };
const BTN = (bg,col='white') => ({ padding:'10px 22px', borderRadius:9, border:'none', background:bg, color:col, fontWeight:700, cursor:'pointer', fontSize:'0.95rem' });

function ScoreLine({ ok, total }) {
    return <span style={{fontSize:'0.85rem',color:'#8b949e'}}>✅ {ok} / {total}</span>;
}

function FeedbackBlock({ result, onNext, label='Siguiente →' }) {
    if(!result) return null;
    return (
        <div style={{display:'flex',flexDirection:'column',gap:10,alignItems:'center',marginTop:12}}>
            <div style={{padding:'10px 20px',borderRadius:10,background:result.ok?'#0d3321':'#2c0d0d',border:`1px solid ${result.ok?'#2ecc71':'#e74c3c'}`,color:result.ok?'#2ecc71':'#e74c3c',fontWeight:700,display:'flex',alignItems:'center',gap:8}}>
                {result.ok ? <CheckCircle size={18}/> : <XCircle size={18}/>}
                {result.ok ? '¡Correcto!' : (result.msg || 'Incorrecto')}
            </div>
            {result.explanation && <div style={{fontSize:'0.85rem',color:'#8b949e',textAlign:'center'}}>{result.explanation}</div>}
            <button style={BTN('#f39c12','#111')} onClick={onNext}>{label}</button>
        </div>
    );
}

// ─── Module colors ────────────────────────────────────────────────────────────
const MOD_COLORS = ['#9b59b6','#3498db','#27ae60','#f39c12','#e74c3c','#1abc9c','#c39bd3','#e67e22','#3498db','#2ecc71'];
const MODULES = [
    { id:'terminologia',  label:'1. Terminología',        short:'1.' },
    { id:'valores',       label:'2. Valores Numéricos',   short:'2.' },
    { id:'monomios',      label:'3. Ops. Monomios',       short:'3.' },
    { id:'polinomios',    label:'4. Ops. Polinomios',     short:'4.' },
    { id:'ruffini',       label:'5. División Ruffini',    short:'5.' },
    { id:'identidades',   label:'6. Identidades Notables',short:'6.' },
    { id:'factorcomun',   label:'7. Factor común',        short:'7.' },
    { id:'factorizacion', label:'8. Factorización',       short:'8.' },
    { id:'formulas',      label:'9. Fórmulas',            short:'9.' },
    { id:'geopoli',       label:'10. Áreas y perímetros', short:'10.' },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 1 — Terminología de monomios
// ═══════════════════════════════════════════════════════════════════════════════
function genMono() {
    const deg = rInt(0,5);
    const coef = rInt(-9,9,0);
    return { coef, deg };
}
// Módulo 1 con tres apartados: monomios, polinomios y traducción al lenguaje algebraico
const SUBTERM = [
    { id:'mono', lbl:'Monomios' },
    { id:'poli', lbl:'Polinomios' },
    { id:'trad', lbl:'🔗 Lenguaje algebraico' },
];
function M1_Terminologia({ onScore }) {
    const [sub, setSub] = useState('mono');
    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {SUBTERM.map(s=>(
                    <button key={s.id} onClick={()=>setSub(s.id)} style={{padding:'6px 14px',borderRadius:8,border:`2px solid ${sub===s.id?'#9b59b6':'#30363d'}`,background:sub===s.id?'#2a1338':'transparent',color:'white',cursor:'pointer',fontWeight:sub===s.id?700:400}}>{s.lbl}</button>
                ))}
            </div>
            {sub==='mono' && <M1_TermMonomios onScore={onScore}/>}
            {sub==='poli' && <TermPolinomios onScore={onScore}/>}
            {sub==='trad' && <TraduccionAlgebraica onScore={onScore}/>}
        </div>
    );
}
function M1_TermMonomios({ onScore }) {
    const genEj = () => Array.from({length:5}, genMono);
    const [monos, setMonos] = useState(genEj);
    const [resp, setResp] = useState(Array.from({length:5},()=>({coef:'',lit:'',grado:''})));
    const [checked, setChecked] = useState(null);
    const [score, setScore] = useState({ok:0,total:0});

    const setR = (i,k,v) => setResp(r => { const n=[...r]; n[i]={...n[i],[k]:v}; return n; });

    const comprobar = () => {
        const results = monos.map((m,i) => {
            const r = resp[i];
            const coefOk = parseInt(r.coef) === m.coef;
            const litOk  = r.lit === monoLit(m.deg);
            const gradoOk = parseInt(r.grado) === m.deg;
            return {coefOk, litOk, gradoOk, ok: coefOk&&litOk&&gradoOk};
        });
        const okCount = results.filter(r=>r.ok).length;
        setChecked(results);
        setScore(s => ({ok:s.ok+okCount, total:s.total+5}));
        onScore(okCount, 5);
    };

    const nuevo = () => {
        setMonos(genEj());
        setResp(Array.from({length:5},()=>({coef:'',lit:'',grado:''})));
        setChecked(null);
    };

    const litOptions = [0,1,2,3,4,5].map(d => ({val:monoLit(d), lbl:monoLit(d)==='1'?'1 (cte)':monoLit(d)}));
    const inS = ok => ({padding:'5px 8px',borderRadius:6,border:`1.5px solid ${ok===undefined?'#30363d':ok?'#27ae60':'#e74c3c'}`,background:'#0d1117',color:'#e6edf3',width:'70px',textAlign:'center'});
    const selS = ok => ({...inS(ok),cursor:'pointer'});

    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <p style={{margin:0,color:'#8b949e',fontSize:'0.9rem'}}>Rellena el coeficiente, la parte literal y el grado de cada monomio.</p>
            <div style={{overflowX:'auto'}}>
                <table style={{width:'100%',borderCollapse:'collapse',minWidth:420}}>
                    <thead>
                        <tr style={{color:'#8b949e',fontSize:'0.82rem',textAlign:'center'}}>
                            <th style={{padding:'8px 12px',textAlign:'left',borderBottom:'1px solid #30363d'}}>Monomio</th>
                            <th style={{padding:'8px',borderBottom:'1px solid #30363d'}}>Coeficiente</th>
                            <th style={{padding:'8px',borderBottom:'1px solid #30363d'}}>Parte literal</th>
                            <th style={{padding:'8px',borderBottom:'1px solid #30363d'}}>Grado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {monos.map((m,i) => {
                            const chk = checked?.[i];
                            return (
                                <tr key={i} style={{borderBottom:'1px solid #21262d'}}>
                                    <td style={{padding:'10px 12px',fontWeight:700,fontSize:'1.1rem',color:'#f39c12',fontFamily:'Georgia,serif'}}>
                                        {monoDisp(m.coef, m.deg)}
                                    </td>
                                    <td style={{padding:'8px',textAlign:'center'}}>
                                        <input type="number" value={resp[i].coef} onChange={e=>setR(i,'coef',e.target.value)} disabled={!!checked} style={inS(chk?.coefOk)} />
                                    </td>
                                    <td style={{padding:'8px',textAlign:'center'}}>
                                        <select value={resp[i].lit} onChange={e=>setR(i,'lit',e.target.value)} disabled={!!checked} style={selS(chk?.litOk)}>
                                            <option value="">—</option>
                                            {litOptions.map(o=><option key={o.val} value={o.val}>{o.lbl}</option>)}
                                        </select>
                                    </td>
                                    <td style={{padding:'8px',textAlign:'center'}}>
                                        <input type="number" value={resp[i].grado} onChange={e=>setR(i,'grado',e.target.value)} disabled={!!checked} style={inS(chk?.gradoOk)} />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                {!checked
                    ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                    : <button style={BTN('#3498db')} onClick={nuevo}><RefreshCw size={14} style={{marginRight:6,verticalAlign:'middle'}}/>Nuevo ejercicio</button>
                }
                <ScoreLine ok={score.ok} total={score.total}/>
            </div>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 2 — Valores numéricos
// ═══════════════════════════════════════════════════════════════════════════════
function M2_Valores({ onScore }) {
    const genEj = () => {
        const deg = rInt(2,3);
        const coeffs = Array.from({length:deg+1}, (_,d) => d===deg ? rInt(1,5,0) : rInt(-4,4));
        const xPos = rInt(2,4); const xNeg = rInt(-3,-1);
        return { coeffs, xPos, xNeg, xCero:0,
            ansPos: evalPoly(coeffs, xPos), ansNeg: evalPoly(coeffs, xNeg), ansCero: evalPoly(coeffs, 0) };
    };
    const [ej, setEj] = useState(genEj);
    const [resp, setResp] = useState({pos:'',neg:'',cero:''});
    const [result, setResult] = useState(null);
    const [score, setScore] = useState({ok:0,total:0});

    const comprobar = () => {
        const posOk  = parseFloat(resp.pos) === ej.ansPos;
        const negOk  = parseFloat(resp.neg) === ej.ansNeg;
        const ceroOk = parseFloat(resp.cero) === ej.ansCero;
        const ok = posOk&&negOk&&ceroOk;
        const cnt = [posOk,negOk,ceroOk].filter(Boolean).length;
        setResult({ok, msg: ok ? '¡Correcto!' : `${cnt}/3 correctos. Revisa los cálculos.`,
            explanation:`p(${ej.xPos})=${ej.ansPos}, p(${ej.xNeg})=${ej.ansNeg}, p(0)=${ej.ansCero}`});
        setScore(s=>({ok:s.ok+cnt,total:s.total+3}));
        onScore(cnt,3);
    };
    const nuevo = () => { setEj(genEj()); setResp({pos:'',neg:'',cero:''}); setResult(null); };

    const inS = { padding:'8px 12px', borderRadius:7, border:'1.5px solid #30363d', background:'#0d1117', color:'#e6edf3', width:100, textAlign:'center', fontSize:'1rem' };

    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <p style={{margin:0,color:'#8b949e',fontSize:'0.9rem'}}>Calcula el valor numérico del polinomio para cada valor de x.</p>
            <div style={{...CARD,textAlign:'center'}}>
                <div style={{fontSize:'0.85rem',color:'#8b949e',marginBottom:6}}>p(x) =</div>
                <div style={{fontSize:'1.5rem',fontWeight:700,color:'#f39c12',fontFamily:'Georgia,serif'}}>{polyStr(ej.coeffs)}</div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
                {[
                    {lbl:`p(${ej.xPos}) =`, key:'pos', x:ej.xPos},
                    {lbl:`p(${ej.xNeg}) =`, key:'neg', x:ej.xNeg},
                    {lbl:`p(0) =`,           key:'cero',x:0},
                ].map(({lbl,key})=>(
                    <div key={key} style={{display:'flex',alignItems:'center',gap:12}}>
                        <span style={{fontWeight:700,color:'#e6edf3',minWidth:90,fontFamily:'Georgia,serif'}}>{lbl}</span>
                        <input type="number" value={resp[key]} onChange={e=>setResp(r=>({...r,[key]:e.target.value}))} disabled={!!result} style={inS}/>
                    </div>
                ))}
            </div>
            {!result
                ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                : <FeedbackBlock result={result} onNext={nuevo}/>
            }
            <ScoreLine ok={score.ok} total={score.total}/>
        </div>
    );
}

const PasosComb = ({ pasos }) => (
    <div style={{textAlign:'left',lineHeight:1.8,fontFamily:'Georgia,serif',color:'#c9d1d9'}}>
        {pasos.map((p,i)=><div key={i}><b style={{color:'#8b949e'}}>{i+1}.</b> {p}</div>)}
    </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 3 — Operaciones con monomios
// ═══════════════════════════════════════════════════════════════════════════════
function M3_Monomios({ onScore }) {
    const [opMode, setOpMode] = useState('SUMA');
    const [score, setScore] = useState({ok:0,total:0});

    const genEj = useCallback((mode) => {
        if(mode==='COMBINADO') return genCombMonomios();
        const m = mode;
        if(m==='SUMA' || m==='RESTA') {
            const deg=rInt(1,4); const c1=rInt(-9,9,0); const c2=rInt(-9,9,0);
            const ans=Array(deg+1).fill(0); ans[deg]=m==='SUMA'?c1+c2:c1-c2;
            const opStr=m==='SUMA'?'+':'−';
            return {expr:`${monoDisp(c1,deg)} ${opStr} ${monoDisp(c2,deg)}`, ans};
        } else {
            const d1=rInt(0,2); const d2=rInt(0,3-d1); const c1=rInt(-9,9,0); const c2=rInt(-9,9,0);
            const ans=Array(d1+d2+1).fill(0); ans[d1+d2]=c1*c2;
            return {expr:`(${monoDisp(c1,d1)}) · (${monoDisp(c2,d2)})`, ans};
        }
    }, []);

    const [ej, setEj] = useState(() => genEj('SUMA'));
    const [resp, setResp] = useState([0,0,0,0,0,0]);
    const [result, setResult] = useState(null);

    const cambiarModo = (m) => { setOpMode(m); setEj(genEj(m)); setResp([0,0,0,0,0,0]); setResult(null); };
    const nuevo = () => { setEj(genEj(opMode)); setResp([0,0,0,0,0,0]); setResult(null); };

    const comprobar = () => {
        const ok = polyEq(normPoly(resp), normPoly(ej.ans));
        setResult({ok, msg: ok?'¡Correcto!':'Incorrecto. La respuesta es: '+polyStr(ej.ans), explanation: ej.pasos ? <PasosComb pasos={ej.pasos}/> : undefined});
        setScore(s=>({ok:s.ok+(ok?1:0),total:s.total+1}));
        onScore(ok?1:0,1);
    };

    const MODOS = ['SUMA','RESTA','MULT','COMBINADO'];
    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {MODOS.map(m=>(
                    <button key={m} onClick={()=>cambiarModo(m)} style={{padding:'6px 14px',borderRadius:8,border:`2px solid ${opMode===m?'#27ae60':'#30363d'}`,background:opMode===m?'#0d3321':'transparent',color:'white',cursor:'pointer',fontWeight:opMode===m?700:400}}>
                        {m==='SUMA'?'Suma':m==='RESTA'?'Resta':m==='MULT'?'Multiplicación':'Operaciones combinadas'}
                    </button>
                ))}
            </div>
            <div style={{...CARD,textAlign:'center'}}>
                <div style={{fontSize:'1.4rem',fontWeight:700,color:'#e6edf3',fontFamily:'Georgia,serif'}}>{ej.expr}</div>
                <div style={{fontSize:'0.85rem',color:'#8b949e',marginTop:4}}>= ?</div>
            </div>
            <p style={{margin:0,color:'#8b949e',fontSize:'0.88rem'}}>Construye la respuesta con los botones:</p>
            <PolyInput value={resp} onChange={setResp} maxDeg={5}/>
            {!result
                ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                : <FeedbackBlock result={result} onNext={nuevo}/>
            }
            <ScoreLine ok={score.ok} total={score.total}/>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 4 — Operaciones con polinomios
// ═══════════════════════════════════════════════════════════════════════════════
function M4_Polinomios({ onScore }) {
    const [opMode, setOpMode] = useState('SUMA');
    const [score, setScore] = useState({ok:0,total:0});

    const genPoly = (maxDeg) => {
        const deg=rInt(1,maxDeg);
        const c=Array.from({length:deg+1},(_,i)=>i===deg?rInt(1,5,0):rInt(-4,4));
        return c;
    };

    const genEj = useCallback((mode) => {
        if(mode==='COMBINADO') return genCombPolinomios();
        const m = mode;
        const p=genPoly(2); const q=genPoly(m==='MULT'?1:2);
        let ans, expr;
        if(m==='SUMA')  { ans=addPoly(p,q); expr=`(${polyStr(p)}) + (${polyStr(q)})`; }
        else if(m==='RESTA') { ans=subPoly(p,q); expr=`(${polyStr(p)}) − (${polyStr(q)})`; }
        else { ans=mulPoly(p,q); expr=`(${polyStr(p)}) · (${polyStr(q)})`; }
        return {expr, ans: normPoly(ans)};
    }, []);

    const [ej, setEj] = useState(() => genEj('SUMA'));
    const [resp, setResp] = useState([0,0,0,0,0,0]);
    const [result, setResult] = useState(null);

    const cambiarModo = m => { setOpMode(m); setEj(genEj(m)); setResp([0,0,0,0,0,0]); setResult(null); };
    const nuevo = () => { setEj(genEj(opMode)); setResp([0,0,0,0,0,0]); setResult(null); };
    const comprobar = () => {
        const ok = polyEq(normPoly(resp), ej.ans);
        setResult({ok, msg: ok?'¡Correcto!':'Incorrecto. La respuesta es: '+polyStr(ej.ans), explanation: ej.pasos ? <PasosComb pasos={ej.pasos}/> : undefined});
        setScore(s=>({ok:s.ok+(ok?1:0),total:s.total+1}));
        onScore(ok?1:0,1);
    };

    const MODOS = ['SUMA','RESTA','MULT','COMBINADO'];
    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {MODOS.map(m=>(
                    <button key={m} onClick={()=>cambiarModo(m)} style={{padding:'6px 14px',borderRadius:8,border:`2px solid ${opMode===m?'#f39c12':'#30363d'}`,background:opMode===m?'#2d1e00':'transparent',color:'white',cursor:'pointer',fontWeight:opMode===m?700:400}}>
                        {m==='SUMA'?'Suma':m==='RESTA'?'Resta':m==='MULT'?'Multiplicación':'Operaciones combinadas'}
                    </button>
                ))}
            </div>
            <div style={{...CARD,textAlign:'center'}}>
                <div style={{fontSize:'1.2rem',fontWeight:700,color:'#e6edf3',fontFamily:'Georgia,serif',lineHeight:1.6}}>{ej.expr}</div>
                <div style={{fontSize:'0.85rem',color:'#8b949e',marginTop:4}}>= ?</div>
            </div>
            <p style={{margin:0,color:'#8b949e',fontSize:'0.88rem'}}>Construye la respuesta con los botones:</p>
            <PolyInput value={resp} onChange={setResp} maxDeg={5}/>
            {!result
                ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                : <FeedbackBlock result={result} onNext={nuevo}/>
            }
            <ScoreLine ok={score.ok} total={score.total}/>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 5 — División de Ruffini
// ═══════════════════════════════════════════════════════════════════════════════
function RuffiniTable({ descCoeffs, root, inputs, onUpdate, checked }) {
    const n = descCoeffs.length;
    const correctRow  = ruffiniRow(descCoeffs, root);
    const correctProds = correctRow.map((_,i) => i===0 ? null : root*correctRow[i-1]);

    const inpS = (ok) => ({
        width:52, padding:'6px 4px', borderRadius:6, textAlign:'center',
        fontWeight:700, fontSize:'0.95rem', background:'#161b22',
        border:`1.5px solid ${ok===undefined?'#566573':ok?'#27ae60':'#e74c3c'}`,
        color: ok===undefined?'#e6edf3':ok?'#2ecc71':'#e74c3c',
    });
    const cellP = { padding:'4px 5px', textAlign:'center' };
    const vline = { borderRight:'2px solid #f39c12' };
    const cline = i => i>0?{borderLeft:'1px solid #30363d'}:{};

    const chk = (val, expected) => checked ? parseInt(val)===expected : undefined;

    return (
        <div style={{overflowX:'auto',marginTop:8}}>
            <table style={{borderCollapse:'collapse',margin:'0 auto',background:'#0d1117',borderRadius:10,overflow:'hidden',border:'1px solid #30363d'}}>
                <tbody>
                    {/* Fila 1 — coeficientes del dividendo (alumno los escribe) */}
                    <tr style={{borderBottom:'1px solid #30363d'}}>
                        <td style={{...cellP,...vline,minWidth:60}}></td>
                        {Array(n).fill(0).map((_,i)=>(
                            <td key={i} style={{...cellP,...cline(i)}}>
                                <input type="number" value={inputs.row1[i]??''} disabled={checked}
                                    onChange={e=>onUpdate('row1',i,e.target.value)}
                                    style={inpS(chk(inputs.row1[i], descCoeffs[i]))}/>
                            </td>
                        ))}
                    </tr>
                    {/* Fila 2 — a la izquierda: divisor a; a la derecha: productos */}
                    <tr style={{borderBottom:'2px solid #566573'}}>
                        <td style={{...cellP,...vline}}>
                            <input type="number" value={inputs.rootInput??''} disabled={checked}
                                onChange={e=>onUpdate('rootInput',null,e.target.value)}
                                style={{...inpS(chk(inputs.rootInput, root)), background:'#1a1a2e', borderColor: checked?(parseInt(inputs.rootInput)===root?'#27ae60':'#e74c3c'):'#f39c1288'}}/>
                        </td>
                        {Array(n).fill(0).map((_,i)=>(
                            <td key={i} style={{...cellP,...cline(i)}}>
                                {i===0 ? null : (
                                    <input type="number" value={inputs.row2[i]??''} disabled={checked}
                                        onChange={e=>onUpdate('row2',i,e.target.value)}
                                        style={{...inpS(chk(inputs.row2[i], correctProds[i])), color: checked?undefined:'#3498db', borderColor: checked?undefined:'#1a4a6e'}}/>
                                )}
                            </td>
                        ))}
                    </tr>
                    {/* Fila 3 — cociente y resto */}
                    <tr>
                        <td style={{...cellP,...vline}}></td>
                        {Array(n).fill(0).map((_,i)=>(
                            <td key={i} style={{...cellP,...cline(i)}}>
                                <input type="number" value={inputs.row3[i]??''} disabled={checked}
                                    onChange={e=>onUpdate('row3',i,e.target.value)}
                                    style={inpS(chk(inputs.row3[i], correctRow[i]))}/>
                            </td>
                        ))}
                    </tr>
                </tbody>
            </table>
            {checked && (
                <div style={{marginTop:10,textAlign:'center',fontSize:'0.85rem',color:'#8b949e'}}>
                    Cociente: <b style={{color:'#2ecc71'}}>{polyStr(toAsc(correctRow.slice(0,-1)))}</b>
                    &nbsp;&nbsp;Resto: <b style={{color:correctRow[n-1]===0?'#2ecc71':'#e74c3c'}}>{correctRow[n-1]}</b>
                </div>
            )}
        </div>
    );
}

function M5_Ruffini({ onScore }) {
    const genEj = () => {
        const root = rInt(-5,5,0);
        const qAsc = [rInt(-4,4), rInt(-4,4), rInt(1,4)];
        const dividendAsc = mulPoly(qAsc, [-root, 1]);
        const descDiv = toDesc(dividendAsc);
        return { descDiv, root };
    };

    const initInputs = (e) => ({
        row1:      Array(e.descDiv.length).fill(''),
        rootInput: '',
        row2:      Array(e.descDiv.length).fill(''),
        row3:      Array(e.descDiv.length).fill(''),
    });

    const [ej, setEj]         = useState(genEj);
    const [inputs, setInputs] = useState(() => initInputs(ej));
    const [checked, setChecked] = useState(false);
    const [result, setResult]   = useState(null);
    const [score, setScore]     = useState({ok:0,total:0});

    const onUpdate = (field, idx, val) => setInputs(prev => {
        if(idx===null) return {...prev, [field]: val};
        const arr=[...prev[field]]; arr[idx]=val;
        return {...prev, [field]: arr};
    });

    const comprobar = () => {
        const { descDiv, root } = ej;
        const correctRow  = ruffiniRow(descDiv, root);
        const correctProds = correctRow.map((_,i) => i===0 ? null : root*correctRow[i-1]);

        const r1ok = inputs.row1.every((v,i) => parseInt(v)===descDiv[i]);
        const rkOk = parseInt(inputs.rootInput)===root;
        const r2ok = inputs.row2.every((v,i) => i===0 ? true : parseInt(v)===correctProds[i]);
        const r3ok = inputs.row3.every((v,i) => parseInt(v)===correctRow[i]);
        const ok   = r1ok && rkOk && r2ok && r3ok;

        setChecked(true);
        setResult({ok, msg: ok?'¡Correcto!':'Hay valores incorrectos (marcados en rojo).'});
        setScore(s=>({ok:s.ok+(ok?1:0), total:s.total+1}));
        onScore(ok?1:0, 1);
    };

    const nuevo = () => { const e=genEj(); setEj(e); setInputs(initInputs(e)); setChecked(false); setResult(null); };

    const dividend   = polyStr(toAsc(ej.descDiv));
    const divisorStr = ej.root>0 ? `x − ${ej.root}` : `x + ${Math.abs(ej.root)}`;

    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <p style={{margin:0,color:'#8b949e',fontSize:'0.9rem'}}>
                Aplica el algoritmo de Ruffini. Rellena toda la tabla tú mismo.
            </p>
            <div style={{...CARD,textAlign:'center'}}>
                <div style={{fontSize:'1.15rem',fontWeight:700,color:'#e6edf3',fontFamily:'Georgia,serif'}}>
                    <span style={{color:'#f39c12'}}>{dividend}</span> ÷ <span style={{color:'#e74c3c'}}>({divisorStr})</span>
                </div>
            </div>
            <div style={{fontSize:'0.82rem',color:'#8b949e',lineHeight:1.6}}>
                <b style={{color:'#e6edf3'}}>Fila 1:</b> coeficientes del dividendo (orden descendente).<br/>
                <b style={{color:'#f39c12'}}>Izq. de la línea:</b> el valor <em>a</em> del divisor (x − a).<br/>
                <b style={{color:'#3498db'}}>Fila 2 (derecha):</b> productos de <em>a</em> por cada valor de la fila 3.<br/>
                <b style={{color:'#e6edf3'}}>Fila 3:</b> cociente (coeficientes) y resto (última celda).
            </div>
            <RuffiniTable descCoeffs={ej.descDiv} root={ej.root} inputs={inputs} onUpdate={onUpdate} checked={checked}/>
            {!result
                ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                : <FeedbackBlock result={result} onNext={nuevo}/>
            }
            <ScoreLine ok={score.ok} total={score.total}/>
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE 6 — Identidades notables
// ═══════════════════════════════════════════════════════════════════════════════
const IDENTIDADES = [
    { id:0, name:'Cuadrado de una suma', pattern:'(ax + b)²' },
    { id:1, name:'Cuadrado de una diferencia', pattern:'(ax − b)²' },
    { id:2, name:'Producto de suma por diferencia', pattern:'(ax + b)(ax − b)' },
];

// Una identidad suelta: tipo 0 (a+b)², 1 (a−b)², 2 (a+b)(a−b); g = grado de la x (1 o 2)
function identidad(tipo, a, b, g = 1) {
    const xs = g === 1 ? 'x' : 'x²';
    const A = `${a === 1 ? '' : a}${xs}`;
    const poly = Array(2 * g + 1).fill(0);
    poly[2 * g] = a * a; poly[0] = tipo === 2 ? -b * b : b * b;
    if (tipo !== 2) poly[g] = (tipo === 0 ? 2 : -2) * a * b;
    const expr = tipo === 0 ? `(${A} + ${b})²` : tipo === 1 ? `(${A} − ${b})²` : `(${A} + ${b})(${A} − ${b})`;
    const formula = tipo === 0 ? '(a + b)² = a² + 2ab + b²' : tipo === 1 ? '(a − b)² = a² − 2ab + b²' : '(a + b)(a − b) = a² − b²';
    const sq = a === 1 ? (g === 1 ? 'x²' : '(x²)²') : `(${A})²`;
    const sust = tipo === 2
        ? `${sq} − ${b}² = ${polyStr(poly)}`
        : `${sq} ${tipo === 0 ? '+' : '−'} 2·${A}·${b} + ${b}² = ${polyStr(poly)}`;
    return { tipo, expr, poly, formula, paso: `${expr} = ${sust}` };
}

// Nivel 1: una identidad (alternando suma, diferencia y suma por diferencia).
// Nivel 2: coeficientes mayores, (ax² ± b)², y operaciones combinadas con identidades.
let turnoIdentidad = rInt(0, 2);
export function genIdentidad(nivel) {
    const tipo = turnoIdentidad; turnoIdentidad = (turnoIdentidad + 1) % 3;
    if (nivel === 1) {
        const id = identidad(tipo, rInt(1, 4), rInt(1, 9));
        return { ...id, maxDeg: 2, pasos: [id.paso] };
    }
    const forma = rItem(['grande', 'cuadratica', 'combinada', 'combinada', 'combinadaK']);
    if (forma === 'grande' || forma === 'cuadratica') {
        const id = forma === 'grande' ? identidad(tipo, rInt(2, 6), rInt(2, 9)) : identidad(tipo, rInt(1, 3), rInt(1, 6), 2);
        return { ...id, maxDeg: id.poly.length - 1, pasos: [id.paso] };
    }
    // Combinada: k·(identidad del turno) ± (otra identidad)
    const k = forma === 'combinadaK' ? rItem([2, 3, -2]) : 1;
    const otro = rItem([0, 1, 2].filter(t => t !== tipo));
    const i1 = identidad(tipo, rInt(1, 3), rInt(1, 6)), i2 = identidad(otro, rInt(1, 3), rInt(1, 6));
    const signo = rItem([1, -1]);
    const p1 = i1.poly.map(v => v * k);
    const total = signo > 0 ? addPoly(p1, i2.poly) : subPoly(p1, i2.poly);
    if (normPoly(total).length < 2) return genIdentidad(nivel); // que no se anule casi todo
    const kTxt = k === 1 ? '' : k === -1 ? '−' : k < 0 ? `−${-k}` : `${k}`;
    const expr = `${kTxt}${i1.expr} ${signo > 0 ? '+' : '−'} ${i2.expr}`;
    const pasos = [
        i1.paso,
        i2.paso,
        `${k === 1 ? '' : `${kTxt}·`}(${polyStr(i1.poly)}) ${signo > 0 ? '+' : '−'} (${polyStr(i2.poly)})${signo < 0 ? '  → el − cambia el signo de todo el paréntesis' : ''}`,
        `= ${polyStr(total)}`,
    ];
    return { tipo, expr, poly: normPoly(total), maxDeg: 2, pasos, formula: i1.formula, combinada: true };
}

function M6_Identidades({ onScore }) {
    const [nivel, setNivel] = useState(1);
    const [ej, setEj] = useState(() => genIdentidad(1));
    const [resp, setResp] = useState([0,0,0,0,0]);
    const [result, setResult] = useState(null);
    const [score, setScore] = useState({ok:0,total:0});

    const comprobar = () => {
        const ok = polyEq(normPoly(resp), normPoly(ej.poly));
        setResult({ ok, msg: ok ? '¡Correcto!' : 'Incorrecto. ' + polyStr(ej.poly),
            explanation: ok ? '' : `Recuerda: ${ej.formula}` });
        setScore(s=>({ok:s.ok+(ok?1:0),total:s.total+1}));
        onScore(ok?1:0,1);
    };
    const nuevo = (nv = nivel) => { setEj(genIdentidad(nv)); setResp([0,0,0,0,0]); setResult(null); };
    const cambiarNivel = (nv) => { setNivel(nv); nuevo(nv); };

    return (
        <div style={{display:'flex',flexDirection:'column',gap:16}}>
            <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
                {[[1,'Nivel 1 · Identidades'],[2,'Nivel 2 · Más difíciles y combinadas']].map(([nv,txt])=>(
                    <button key={nv} onClick={()=>cambiarNivel(nv)} style={{padding:'6px 14px',borderRadius:8,border:`2px solid ${nivel===nv?'#1abc9c':'#30363d'}`,background:nivel===nv?'#0d2b26':'transparent',color:'white',cursor:'pointer',fontWeight:nivel===nv?700:400}}>
                        {txt}
                    </button>
                ))}
            </div>
            <div style={{...CARD,display:'flex',flexDirection:'column',gap:8}}>
                <div style={{fontSize:'0.8rem',color:'#8b949e'}}>
                    {ej.combinada ? 'Operación combinada con ' : 'Identidad: '}<b style={{color:'#1abc9c'}}>{IDENTIDADES[ej.tipo].name.toLowerCase()}</b>
                </div>
                <div style={{fontSize:'1.5rem',fontWeight:700,color:'#f39c12',textAlign:'center',fontFamily:'Georgia,serif'}}>{ej.expr}</div>
                <div style={{fontSize:'0.85rem',color:'#8b949e',textAlign:'center'}}>
                    {ej.combinada ? 'Desarrolla cada identidad, opera y escribe el resultado' : 'Desarrolla y escribe el resultado usando los botones'}
                </div>
            </div>
            <div style={{...CARD,background:'#0d1d1a',border:'1px solid #1abc9c22'}}>
                <div style={{fontSize:'0.8rem',color:'#1abc9c',marginBottom:8,fontWeight:700}}>📐 Las tres identidades notables:</div>
                {[
                    '(a+b)² = a² + 2ab + b²',
                    '(a−b)² = a² − 2ab + b²',
                    '(a+b)(a−b) = a² − b²',
                ].map((f,i)=><div key={i} style={{fontFamily:'Georgia,serif',fontSize:'0.9rem',color:'#8b949e',padding:'2px 0'}}>{f}</div>)}
            </div>
            <PolyInput value={resp} onChange={setResp} maxDeg={ej.maxDeg} grande={nivel === 2}/>
            {!result
                ? <button style={BTN('#f39c12','#111')} onClick={comprobar}>Comprobar</button>
                : <>
                    {!result.ok && (
                        <div style={{...CARD,background:'#1a1030',border:'1px solid #9b59b644',fontFamily:'Georgia,serif',fontSize:'0.92rem',color:'#c9d1d9',lineHeight:1.8}}>
                            <div style={{fontSize:'0.8rem',color:'#c39bd3',fontWeight:700,fontFamily:'inherit'}}>Resolución</div>
                            {ej.pasos.map((p,i)=><div key={i}>{p}</div>)}
                        </div>
                    )}
                    <FeedbackBlock result={result} onNext={() => nuevo()}/>
                </>
            }
            <ScoreLine ok={score.ok} total={score.total}/>
        </div>
    );
}

// MODULES 7–8 — Factor común y Factorización: ./algebra/Factorizacion.jsx

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN — AlgebraApp
// ═══════════════════════════════════════════════════════════════════════════════
// ─── Retos por enlace (utils/retoLink.js) ─────────────────────────────────────
export const RUTA_ALGEBRA = '/polinomios';
export const MODULOS_ALGEBRA = MODULES;
export const DEFAULT_RETO_ALG = { modulos: ['monomios', 'polinomios'], n: 10 };
export const resumenAlgebra = (c) => {
    const cfg = { ...DEFAULT_RETO_ALG, ...(c || {}) };
    return [...cfg.modulos.map(id => MODULES.find(m => m.id === id)?.label.replace(/^\d+\.\s*/, '')).filter(Boolean), `🎯 ${cfg.n} ejercicios`];
};

/**
 * La app completa. En pantalla dual (embebido) hay dos, una en cada mitad: cada lado elige su
 * apartado y lleva su propio marcador y su propio «Enviar al profesor» (sin retos por enlace).
 */
function AlgebraPanel({ onExit, usuario, embebido = false, lado = '', onDual = null, onPantallaCompleta = null }) {
    // Reto por enlace: módulos fijos y objetivo de ejercicios
    const [reto, setReto] = useState(() => (embebido ? null : leerRetoUrl()));
    const cfgReto = reto ? { ...DEFAULT_RETO_ALG, ...(reto.config || {}) } : null;
    const esRetoCompeticion = !!(reto?.compId && reto?.catId);
    const [retoIniciado, setRetoIniciado] = useState(false);
    const [showComp, setShowComp] = useState(false);
    const [modIdx, setModIdx] = useState(() => {
        // ?modulo=<id> (enlace desde /temas): abre ese apartado
        let pedido = null;
        if (!cfgReto && !embebido) { try { pedido = new URLSearchParams(window.location.search).get('modulo'); } catch { /* sin URL */ } }
        const i = cfgReto ? MODULES.findIndex(m => cfgReto.modulos.includes(m.id)) : MODULES.findIndex(m => m.id === pedido);
        return i >= 0 ? i : 0;
    });
    const [totals, setTotals] = useState(Array(MODULES.length).fill(null).map(()=>({ok:0,total:0})));
    const [showEnviar, setShowEnviar] = useState(false);
    const [enviado,   setEnviado]   = useState(false);
    const [enviando,  setEnviando]  = useState(false);
    const [errorEnv,  setErrorEnv]  = useState('');
    const [codigoInput, setCodigoInput] = useState('');
    const [nombreInput, setNombreInput] = useState('');
    const [isFullscreen, setIsFullscreen] = useState(false);
    const appRef = useRef(null);

    useEffect(() => {
        const onChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);

    const toggleFullscreen = () => {
        if(onPantallaCompleta) { onPantallaCompleta(); return; }
        if(!document.fullscreenElement) {
            appRef.current?.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    };

    // Detalle por ejercicio (factor común y factorización) para el informe del profesor
    const [detalles, setDetalles] = useState([]);
    const handleScore = (modI) => (ok, total, det) => {
        setTotals(t => { const n=[...t]; n[modI]={ok:n[modI].ok+ok, total:n[modI].total+total}; return n; });
        if(det) setDetalles(d => [...d, { ...det, hora: new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}) }]);
    };

    const totalOk    = totals.reduce((s,t)=>s+t.ok,0);
    const totalTotal = totals.reduce((s,t)=>s+t.total,0);

    const modulosPracticados = totals.map((t,i)=>({...t, label:MODULES[i].label, id:MODULES[i].id})).filter(t=>t.total>0);

    // Resumen de factorización: puntos (10 por ejercicio, −2 por fallo, −3 por «Ver solución»),
    // fallos y ayudas por paso, tiempo medio y paso más flojo
    const ejFact = detalles.filter(d => d.modulo === 'factorizacion');
    const ejFC   = detalles.filter(d => d.modulo === 'factorcomun');
    const resumenFact = (() => {
        if(!ejFact.length) return null;
        const pasos = Object.keys(PASOS_NOMBRE);
        const suma = (k, p) => ejFact.reduce((s, e) => s + (e[k]?.[p] || 0), 0);
        const fallos = Object.fromEntries(pasos.map(p => [p, suma('fallos', p)]));
        const ayudas = Object.fromEntries(pasos.map(p => [p, suma('ayudas', p)]));
        const peso = p => fallos[p] + 2 * ayudas[p];
        const debil = pasos.reduce((a, p) => peso(p) > peso(a) ? p : a, pasos[0]);
        const puntos = ejFact.reduce((s, e) => s + e.puntos, 0);
        return {
            ejercicios: ejFact.length,
            perfectos: ejFact.filter(e => e.ok).length,
            puntos, puntosMax: ejFact.length * 10,
            media: Math.round(puntos / ejFact.length * 10) / 10,
            segundosMedios: Math.round(ejFact.reduce((s, e) => s + e.segundos, 0) / ejFact.length),
            fallos: Object.fromEntries(pasos.map(p => [PASOS_NOMBRE[p], fallos[p]])),
            ayudas: Object.fromEntries(pasos.map(p => [PASOS_NOMBRE[p], ayudas[p]])),
            puntoDebil: peso(debil) > 0 ? PASOS_NOMBRE[debil] : null,
            detalle: ejFact.slice(-30).map(({ modulo, fallos: f, ayudas: a, ...e }) => ({
                ...e,
                fallos: Object.fromEntries(pasos.map(p => [PASOS_NOMBRE[p], f[p] || 0])),
                ayudas: Object.fromEntries(pasos.map(p => [PASOS_NOMBRE[p], a[p] || 0])),
            })),
        };
    })();
    // Problemas: fórmulas de otras materias y áreas/perímetros con polinomios
    const ejForm = detalles.filter(d => d.modulo === 'formulas');
    const ejGeo  = detalles.filter(d => d.modulo === 'geopoli');
    const resumenProblemas = (ejForm.length || ejGeo.length) ? {
        ...(ejForm.length ? { formulas: {
            ejercicios: ejForm.length, aciertos: ejForm.filter(e => e.ok).length, pistas: ejForm.filter(e => e.pista).length,
            porMateria: ejForm.reduce((acc, e) => { const m = acc[e.materia] || { aciertos: 0, ejercicios: 0 }; acc[e.materia] = { aciertos: m.aciertos + (e.ok ? 1 : 0), ejercicios: m.ejercicios + 1 }; return acc; }, {}),
            detalle: ejForm.slice(-30).map(({ modulo, ...e }) => e),
        } } : {}),
        ...(ejGeo.length ? { geometria: {
            ejercicios: ejGeo.length, perfectos: ejGeo.filter(e => e.ok).length,
            aciertos: ejGeo.reduce((s, e) => s + e.aciertos, 0), total: ejGeo.reduce((s, e) => s + e.total, 0),
            detalle: ejGeo.slice(-30).map(({ modulo, ...e }) => e),
        } } : {}),
    } : null;
    const resumenFC = ejFC.length ? {
        ejercicios: ejFC.length, aciertos: ejFC.filter(e => e.ok).length,
        detalle: ejFC.slice(-30).map(({ modulo, ...e }) => e),
    } : null;

    const enviar = async () => {
        const code = codigoInput.trim().toUpperCase();
        if(!code) { setErrorEnv('Escribe el código del profesor.'); return; }
        const nombre = usuario?.displayName || nombreInput.trim() || 'Alumno';
        if(!usuario && !nombreInput.trim()) { setErrorEnv('Escribe tu nombre.'); return; }
        setEnviando(true); setErrorEnv('');
        try {
            const codigoDoc = await getDoc(doc(db, 'codigos_profesor', code));
            if(!codigoDoc.exists()) { setErrorEnv('Código no encontrado.'); setEnviando(false); return; }
            await addDoc(collection(db,'informes_juegos'), {
                tipo: 'ALGEBRA',
                codigoProfesor: code,
                fecha: new Date(),
                uid:   usuario?.uid   || null,
                email: usuario?.email || null,
                aciertos: totalOk,
                total:    totalTotal,
                jugadores: [{
                    nombre,
                    aciertos:   totalOk,
                    intentos:   totalTotal,
                    porcentaje: totalTotal>0 ? Math.round(totalOk/totalTotal*100) : 0,
                    ...(reto ? { reto: reto.titulo || 'Reto' } : {}),
                    modulos: modulosPracticados.map(t=>({
                        nombre:     t.label,
                        aciertos:   t.ok,
                        intentos:   t.total,
                        porcentaje: t.total>0 ? Math.round(t.ok/t.total*100) : 0,
                        ...(t.id === 'factorizacion' && resumenFact ? { puntos: resumenFact.puntos, puntosMax: resumenFact.puntosMax } : {}),
                    })),
                    ...(resumenFact ? { factorizacion: resumenFact, puntos: resumenFact.puntos } : {}),
                    ...(resumenFC ? { factorComun: resumenFC } : {}),
                    ...(resumenProblemas ? { problemasAlgebra: resumenProblemas } : {}),
                }],
            });
            guardarRegistroLocal('ALGEBRA', {
                titulo: 'Álgebra', aciertos: totalOk, intentos: totalTotal,
                nombre, via: 'profesor',
            });
            setEnviado(true);
        } catch(e) { setErrorEnv('Error al enviar: '+e.message); }
        setEnviando(false);
    };

    const compartir = () => {
        const url = 'https://pikt.es/?juego=ALGEBRA';
        if(navigator.share) navigator.share({title:'Álgebra - PiKT', text:'Practica álgebra', url}).catch(()=>{});
        else navigator.clipboard.writeText(url).then(()=>alert('✅ Enlace copiado'));
    };

    const retoCompleto = !!cfgReto && totalTotal >= cfgReto.n;
    const modulosVisibles = MODULES.map((m, i) => ({ m, i })).filter(({ m }) => !cfgReto || cfgReto.modulos.includes(m.id));

    if (reto && !retoIniciado) return (
        <div style={{ minHeight: '100vh', background: '#0d1117', display: 'flex', alignItems: 'center' }}>
            <PantallaReto reto={reto} nombreJuego="Álgebra" emoji="✖️" color="#9b59b6" oscuro
                chips={resumenAlgebra(cfgReto)}
                onEmpezar={() => setRetoIniciado(true)}
                onLibre={() => { limpiarRetoUrl(); setReto(null); }}
                onSalir={onExit} />
        </div>
    );

    const color = MOD_COLORS[modIdx];

    const MODS_JSX = [
        <M1_Terminologia  onScore={handleScore(0)}/>,
        <M2_Valores       onScore={handleScore(1)}/>,
        <M3_Monomios      onScore={handleScore(2)}/>,
        <M4_Polinomios    onScore={handleScore(3)}/>,
        <M5_Ruffini       onScore={handleScore(4)}/>,
        <M6_Identidades   onScore={handleScore(5)}/>,
        <M_FactorComun    onScore={handleScore(6)}/>,
        <M_Factorizacion  onScore={handleScore(7)}/>,
        <M_Formulas       onScore={handleScore(8)}/>,
        <M_AreasPolinomios onScore={handleScore(9)}/>,
    ];

    return (
        <div ref={appRef} style={{minHeight:embebido?'100%':'100vh',background:'#0d1117',color:'#e6edf3',fontFamily:"'Segoe UI',sans-serif",display:'flex',flexDirection:'column'}}>
            {/* Header */}
            <div style={{padding:'12px 16px',background:'#161b22',borderBottom:'1px solid #30363d',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:8}}>
                <div style={{display:'flex',alignItems:'center',gap:12}}>
                    <button onClick={onExit} title={embebido?'Volver a una sola pantalla (se cierran las dos mitades)':''} style={{background:'transparent',border:'1px solid #30363d',color:'#8b949e',padding:'6px 12px',borderRadius:7,cursor:'pointer'}}>{embebido?'⇤ 1 pantalla':'← Salir'}</button>
                    <span style={{fontWeight:700,fontSize:'1.1rem'}}>✖️ Álgebra{lado && <span style={{marginLeft:6,fontSize:'0.75rem',color:'#c39bd3'}}>· {lado}</span>}</span>
                </div>
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                    <span style={{fontSize:'0.85rem',color:'#8b949e'}}>Total: {totalOk}/{totalTotal}</span>
                    {onDual && !reto && dualDisponible() && (
                        <button onClick={onDual} title='Divide la pantalla en dos: cada lado elige su apartado (para monitores interactivos)' style={{background:'transparent',border:'1px solid #9b59b6',color:'#c39bd3',padding:'6px 10px',borderRadius:7,cursor:'pointer',fontWeight:700}}>◧◨ Pantalla dual</button>
                    )}
                    {!embebido && <button onClick={compartir} style={{background:'transparent',border:'1px solid #30363d',color:'#8b949e',padding:'6px 10px',borderRadius:7,cursor:'pointer',display:'flex',alignItems:'center',gap:5}}>
                        <Share2 size={14}/> Compartir
                    </button>}
                    <button onClick={toggleFullscreen} title={isFullscreen?'Salir de pantalla completa':'Pantalla completa'} style={{background:'transparent',border:'1px solid #30363d',color:'#8b949e',padding:'6px 10px',borderRadius:7,cursor:'pointer',display:'flex',alignItems:'center',gap:5}}>
                        {isFullscreen ? <Minimize2 size={14}/> : <Maximize2 size={14}/>}
                    </button>
                    <button onClick={()=>{
                            if(modulosPracticados.length===0){alert('Aún no has resuelto ningún ejercicio.');return;}
                            if(cfgReto && !retoCompleto){alert(`Completa el reto: ${totalTotal}/${cfgReto.n} ejercicios.`);return;}
                            if(esRetoCompeticion){ setShowComp(true); return; }
                            setShowEnviar(true); }}
                        style={{...BTN(enviado?'#27ae60':(totalTotal===0||(cfgReto&&!retoCompleto))?'#21262d':'#3498db'),display:'flex',alignItems:'center',gap:6,opacity:(totalTotal===0||(cfgReto&&!retoCompleto))?0.5:1}}>
                        <Send size={14}/>{enviado?'Enviado ✓':(reto ? textoBotonEnvio(reto).replace(/^\S+\s/, '') : 'Enviar al profesor')}
                    </button>
                </div>
            </div>

            {/* Module tabs */}
            <div style={{display:'flex',overflowX:'auto',background:'#161b22',borderBottom:'1px solid #30363d',padding:'0 8px'}}>
                {modulosVisibles.map(({ m, i })=>(
                    <button key={m.id} onClick={()=>setModIdx(i)}
                        style={{padding:'10px 14px',border:'none',borderBottom:modIdx===i?`3px solid ${MOD_COLORS[i]}`:'3px solid transparent',background:'transparent',color:modIdx===i?MOD_COLORS[i]:'#8b949e',cursor:'pointer',whiteSpace:'nowrap',fontWeight:modIdx===i?700:400,fontSize:'0.82rem',transition:'color 0.2s'}}>
                        {m.short} {m.label.split('. ')[1]}
                        {totals[i].total>0 && <span style={{marginLeft:6,fontSize:'0.7rem',opacity:0.7}}>{totals[i].ok}/{totals[i].total}</span>}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div style={{flex:1,padding:20,maxWidth:740,width:'100%',margin:'0 auto',boxSizing:'border-box'}}>
                {cfgReto && (
                    <div style={{...CARD,marginBottom:16,borderColor:retoCompleto?'#2ecc71':'#9b59b6',display:'flex',alignItems:'center',gap:12,flexWrap:'wrap',justifyContent:'space-between'}}>
                        <span style={{fontWeight:700,color:retoCompleto?'#2ecc71':'#c39bd3'}}>🎯 {reto.titulo || 'Reto'} · {Math.min(totalTotal, cfgReto.n)}/{cfgReto.n} ejercicios · ✅ {totalOk}</span>
                        {retoCompleto && <button onClick={()=>esRetoCompeticion ? setShowComp(true) : setShowEnviar(true)} style={BTN(esRetoCompeticion?'#e67e22':'#27ae60')}>{textoBotonEnvio(reto)}</button>}
                    </div>
                )}
                <div style={{...CARD,borderColor:color+'44',marginBottom:16}}>
                    <div style={{fontWeight:700,fontSize:'1rem',color:color,marginBottom:4}}>{MODULES[modIdx].label}</div>
                    <div style={{fontSize:'0.8rem',color:'#8b949e'}}>
                        {['Partes de monomios y polinomios (coeficiente, grado, término independiente…) y traducción del lenguaje cotidiano al algebraico.',
                          'Sustituye x por un valor numérico y evalúa la expresión.',
                          'Suma, resta y multiplica monomios, y resuelve operaciones combinadas respetando la jerarquía.',
                          'Opera con polinomios: suma, resta, multiplicación y operaciones combinadas (potencias → productos → sumas y restas).',
                          'Divide un polinomio por (x±a) usando el esquema de Ruffini.',
                          'Aplica las tres identidades notables para desarrollar expresiones cuadráticas.',
                          'Saca factor común: el MCD de los coeficientes y la menor potencia de x.',
                          'Factoriza paso a paso: factor común, identidades notables, Ruffini y ecuación de 2.º grado. Puedes ver la gráfica o escribir tu propio polinomio.',
                          'Valor numérico con fórmulas de Física, Química, Tecnología, Economía, Biología, Geografía y Matemáticas (MRU, MRUA, energía, ley de Ohm, densidad, interés…). También puedes despejar un dato.',
                          'Perímetros y áreas de rectángulos, cuadrados y triángulos cuyos lados son polinomios, y su valor numérico para un valor de x.'][modIdx]}
                    </div>
                </div>
                {MODS_JSX[modIdx]}
                {!cfgReto && !embebido && (
                    <div style={{marginTop:20,display:'flex',flexDirection:'column',gap:10}}>
                        <div style={{fontSize:'0.8rem',color:'#8b949e'}}>📄 → 👾 Trabaja primero en papel con las fichas y después jugad a Invasión Pi con los mismos contenidos (dentro del juego, «🖨️ Ficha PDF» imprime las mismas preguntas de la partida).</div>
                        <BotonFichas tema="expresiones" color="#9b59b6" texto="Fichas de expresiones algebraicas" subtexto="Lenguaje algebraico, terminología, combinadas, fórmulas y áreas con polinomios · PDF y pizarra" />
                        <BotonFichas tema="polinomios" color="#8e44ad" texto="Fichas de polinomios para imprimir" subtexto="Operaciones, identidades y factorización por método (con gráfica) · PDF y pizarra" />
                        <button onClick={()=>window.open('/invasores?mates=expresiones,polinomios','_blank')}
                            style={{display:'flex',alignItems:'center',gap:12,padding:'12px 16px',borderRadius:16,border:'2px solid #22d3ee',background:'#0b1220',color:'#e6edf3',cursor:'pointer',textAlign:'left',fontFamily:'inherit',width:'100%'}}>
                            <span style={{background:'#22d3ee',color:'#0b1220',borderRadius:12,width:42,height:42,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.4rem',flexShrink:0}}>👾</span>
                            <span style={{flex:1}}>
                                <span style={{display:'block',fontWeight:900,fontSize:'0.98rem'}}>Jugar a Invasión Pi con este contenido</span>
                                <span style={{display:'block',fontSize:'0.78rem',color:'#8b949e',fontWeight:600}}>Se abre con «Expresiones algebraicas» y «Polinomios» ya elegidos (puedes quitar tipos de ejercicio)</span>
                            </span>
                            <span style={{color:'#22d3ee',fontSize:'1.3rem',fontWeight:900}}>›</span>
                        </button>
                    </div>
                )}
            </div>

            {showComp && esRetoCompeticion && (
                <ModalEnviarCompeticion compId={reto.compId} catId={reto.catId} puntos={totalOk}
                    detalle={{ aciertos: totalOk, total: totalTotal }} nombreJuego="Álgebra" tituloReto={reto.titulo || ''}
                    onClose={() => setShowComp(false)} />
            )}

            {/* Modal: enviar al profesor con código */}
            {showEnviar && (
                <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.85)',zIndex:9999,display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
                    <div style={{background:'#161b22',borderRadius:14,padding:24,maxWidth:460,width:'100%',border:'1px solid #30363d',boxShadow:'0 20px 60px rgba(0,0,0,0.5)'}}>
                        <div style={{fontWeight:700,fontSize:'1.1rem',color:'#f39c12',marginBottom:16}}>📤 Enviar al profesor</div>

                        {/* Resumen de módulos */}
                        <div style={{background:'#0d1117',borderRadius:10,padding:14,marginBottom:16,border:'1px solid #30363d'}}>
                            <div style={{fontSize:'0.78rem',color:'#8b949e',fontWeight:700,marginBottom:10,letterSpacing:.5}}>RESUMEN — {new Date().toLocaleDateString('es-ES')}</div>
                            {modulosPracticados.map((t,i)=>(
                                <div key={i} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'4px 0',borderBottom:'1px solid #21262d',fontSize:'0.85rem'}}>
                                    <span style={{color:'#e6edf3'}}>{t.label}</span>
                                    <span style={{color: t.total>0&&Math.round(t.ok/t.total*100)>=70?'#2ecc71':'#f39c12',fontWeight:700}}>
                                        {t.ok}/{t.total} ({t.total>0?Math.round(t.ok/t.total*100):0}%)
                                    </span>
                                </div>
                            ))}
                            <div style={{display:'flex',justifyContent:'space-between',marginTop:8,fontSize:'0.85rem',fontWeight:700}}>
                                <span style={{color:'#8b949e'}}>Total</span>
                                <span style={{color:'#e6edf3'}}>{totalOk}/{totalTotal}</span>
                            </div>
                            {resumenFact && (
                                <div style={{marginTop:8,paddingTop:8,borderTop:'1px solid #21262d',fontSize:'0.82rem',color:'#8b949e',lineHeight:1.6}}>
                                    🧩 Factorización: <b style={{color:'#f39c12'}}>{resumenFact.puntos}/{resumenFact.puntosMax} puntos</b> (media {resumenFact.media}/10) · {resumenFact.perfectos} sin fallos
                                    {resumenFact.puntoDebil && <div>A repasar: <b style={{color:'#e6edf3'}}>{resumenFact.puntoDebil}</b></div>}
                                    <div style={{fontSize:'0.75rem'}}>El profesor verá cada polinomio con tus fallos y ayudas por paso.</div>
                                </div>
                            )}
                        </div>

                        {enviado ? (
                            <div style={{display:'flex',alignItems:'center',gap:8,color:'#2ecc71',fontWeight:700,justifyContent:'center',padding:'12px 0'}}>
                                <CheckCircle size={20}/> ¡Informe enviado correctamente!
                            </div>
                        ) : (
                            <>
                                {!usuario && (
                                    <input
                                        value={nombreInput} onChange={e=>setNombreInput(e.target.value)}
                                        placeholder="Tu nombre"
                                        style={{width:'100%',boxSizing:'border-box',padding:'10px 12px',borderRadius:9,border:'1.5px solid #30363d',background:'#0d1117',color:'#e6edf3',fontSize:'0.9rem',marginBottom:10,outline:'none'}}
                                    />
                                )}
                                <div style={{display:'flex',gap:8,marginBottom:8}}>
                                    <input
                                        value={codigoInput} onChange={e=>setCodigoInput(e.target.value.toUpperCase())}
                                        placeholder="Código del profesor"
                                        maxLength={8}
                                        style={{flex:1,padding:'10px 12px',borderRadius:9,border:'1.5px solid #30363d',background:'#0d1117',color:'#e6edf3',fontSize:'0.9rem',letterSpacing:2,outline:'none'}}
                                    />
                                    <button onClick={enviar} disabled={enviando} style={{...BTN('#3498db'),display:'flex',alignItems:'center',gap:6,opacity:enviando?0.6:1}}>
                                        <Send size={14}/>{enviando?'Enviando…':'Enviar'}
                                    </button>
                                </div>
                                {errorEnv && <div style={{color:'#e74c3c',fontSize:'0.8rem',marginBottom:8}}>{errorEnv}</div>}
                            </>
                        )}

                        <div style={{display:'flex',justifyContent:'flex-end',marginTop:8}}>
                            <button onClick={()=>{ setShowEnviar(false); setErrorEnv(''); }} style={BTN('#30363d')}>Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Álgebra con modo «pantalla dual» para monitores interactivos: dos apps independientes,
 * una en cada mitad, que dos alumnos usan a la vez (ver components/PantallaDual.jsx).
 */
export default function AlgebraApp({ onExit, usuario }) {
    const [dual, setDual] = useState(false);
    if(!dual) return <AlgebraPanel onExit={onExit} usuario={usuario} onDual={()=>setDual(true)}/>;
    return (
        <PantallaDual onSalir={()=>setDual(false)} render={(lado, { salir, pantallaCompleta }) => (
            <AlgebraPanel embebido lado={lado} usuario={null} onExit={salir} onPantallaCompleta={pantallaCompleta}/>
        )}/>
    );
}
