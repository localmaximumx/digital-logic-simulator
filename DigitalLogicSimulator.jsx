import { useState, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const C = {
  bg:"#07080f", surface:"#0e1018", card:"#12141f", border:"#1e2133", borderHi:"#2e3250",
  accent:"#5b6af0", accentLo:"#1d2260", green:"#22d47a", greenLo:"#0b3020",
  red:"#f05b5b", redLo:"#3a1010", amber:"#f0b429", amberLo:"#3a2c00",
  teal:"#2dd4bf", tealLo:"#0a2e2b", purple:"#a78bfa", purpleLo:"#2a1f5c",
  text:"#dde1f5", muted:"#8890b8", dim:"#434868", faint:"#1e2133",
};

const gCSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{background:${C.bg};color:${C.text};font-family:'Space Grotesk',sans-serif;min-height:100vh}
button{cursor:pointer;font-family:'Space Grotesk',sans-serif}
::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:${C.surface}}
::-webkit-scrollbar-thumb{background:${C.border};border-radius:3px}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.fadeIn{animation:fadeIn .3s ease}
@media(max-width:768px){.g2{grid-template-columns:1fr!important}.g4{grid-template-columns:repeat(2,1fr)!important}.sidebar{width:180px!important}.main{padding:16px!important;max-width:100%!important}}@media(max-width:500px){.sidebar{position:fixed!important;top:0!important;left:0!important;height:100dvh!important;width:280px!important;z-index:200!important;transform:translateX(-100%)!important;transition:transform .3s cubic-bezier(.4,0,.2,1)!important;border-right:1px solid #2e3250!important;box-shadow:4px 0 24px rgba(0,0,0,.5)!important}.sidebar.open{transform:translateX(0)!important}.backdrop{position:fixed!important;inset:0!important;background:rgba(7,8,15,.8)!important;z-index:199!important;opacity:0!important;pointer-events:none!important;transition:opacity .3s ease!important;-webkit-backdrop-filter:blur(6px)!important;backdrop-filter:blur(6px)!important}.backdrop.show{opacity:1!important;pointer-events:auto!important}.menu-btn{position:fixed!important;top:12px!important;right:12px!important;width:40px!important;height:40px!important;border-radius:10px!important;border:1px solid #2e3250!important;background:#12141fe8!important;color:#dde1f5!important;font-size:18px!important;display:flex!important;align-items:center!important;justify-content:center!important;z-index:300!important;cursor:pointer!important;box-shadow:0 0 16px #5b6af033!important;-webkit-backdrop-filter:blur(8px)!important;backdrop-filter:blur(8px)!important;transition:transform .15s ease!important;user-select:none!important}.menu-btn:active{transform:scale(.88)!important}.main{padding:14px!important;max-width:100%!important;padding-top:56px!important}.sec-title{position:sticky!important;top:0!important;z-index:50!important;background:#07080f!important;padding-bottom:12px!important;margin-bottom:0!important}.sh .st{display:none!important}.sf{display:none!important}.sclose{display:flex!important}}@media(min-width:501px){.menu-btn{display:none!important}.backdrop{display:none!important}.sclose{display:none!important}}
`;

// ── Primitive UI ────────────────────────────────────────────────────────────
const Bit = ({ val, onClick, label, size=28 }) => (
  <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
    {label && <span style={{fontSize:10,color:C.dim,fontFamily:"'JetBrains Mono'"}}>{label}</span>}
    <div onClick={onClick} style={{
      width:size,height:size,borderRadius:6,border:`1.5px solid ${val?C.green:C.border}`,
      background:val?C.greenLo:C.card,color:val?C.green:C.muted,
      display:"flex",alignItems:"center",justifyContent:"center",
      fontSize:13,fontWeight:700,fontFamily:"'JetBrains Mono'",
      cursor:onClick?"pointer":"default",transition:"all .15s",userSelect:"none",
      boxShadow:val?`0 0 8px ${C.green}44`:"none"
    }}>{val?"1":"0"}</div>
  </div>
);
const BitOut = ({ val, label, color, size=28 }) => {
  const col = color||(val?C.green:C.muted);
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
      {label && <span style={{fontSize:10,color:C.dim,fontFamily:"'JetBrains Mono'"}}>{label}</span>}
      <div style={{width:size,height:size,borderRadius:6,border:`1.5px solid ${col}`,
        background:val?`${col}22`:C.card,color:col,
        display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:13,fontWeight:700,fontFamily:"'JetBrains Mono'",
        boxShadow:val?`0 0 8px ${col}44`:"none",transition:"all .15s"
      }}>{val?"1":"0"}</div>
    </div>
  );
};
const Row = ({children,gap=12,wrap=false,align="center"}) => <div style={{display:"flex",alignItems:align,gap,flexWrap:wrap?"wrap":"nowrap"}}>{children}</div>;
const Col = ({children,gap=12}) => <div style={{display:"flex",flexDirection:"column",gap}}>{children}</div>;
const Panel = ({children,style}) => <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:18,...style}}>{children}</div>;
const Eq = ({children}) => <div style={{fontFamily:"'JetBrains Mono'",fontSize:12,color:C.teal,background:C.tealLo,border:`1px solid ${C.teal}33`,borderRadius:7,padding:"7px 12px",margin:"5px 0"}}>{children}</div>;
const Tag = ({children,color=C.accent}) => <span style={{fontSize:10,fontWeight:600,color,background:`${color}18`,border:`1px solid ${color}33`,borderRadius:4,padding:"2px 7px",letterSpacing:".05em",textTransform:"uppercase"}}>{children}</span>;
const TheoryBox = ({children}) => <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:14,fontSize:13,color:C.muted,lineHeight:1.8}}>{children}</div>;
const SectionTitle = ({children,tag,color=C.accent}) => (
  <div className="sec-title" style={{display:"flex",alignItems:"center",gap:10,marginBottom:18}}>
    <div style={{width:3,height:20,background:color,borderRadius:2}}/>
    <h3 style={{fontSize:16,fontWeight:600,color:C.text}}>{children}</h3>
    {tag && <Tag color={color}>{tag}</Tag>}
  </div>
);
const TruthRow = ({vals,highlight,outFrom}) => (
  <tr style={{background:highlight?`${C.accent}18`:"transparent"}}>
    {vals.map((v,i)=>(
      <td key={i} style={{padding:"5px 12px",textAlign:"center",fontFamily:"'JetBrains Mono'",fontSize:12,
        color:i>=outFrom?(v?"#22d47a":"#434868"):C.text,borderBottom:`1px solid ${C.faint}`}}>{v?.toString()}</td>
    ))}
  </tr>
);
const THd = ({headers}) => (
  <thead><tr>{headers.map(h=><th key={h} style={{padding:"5px 12px",textAlign:"center",fontSize:11,fontFamily:"'JetBrains Mono'",color:C.dim,fontWeight:500,borderBottom:`1px solid ${C.border}`}}>{h}</th>)}</tr></thead>
);
const Waveform = ({history,color=C.accent}) => {
  const W=220,H=36,n=Math.min(history.length,16),seg=W/16;
  let path=`M 0 ${history[0]?6:30}`;
  for(let i=1;i<n;i++){
    const x=i*seg,p=history[i-1],cu=history[i];
    if(p!==cu) path+=` L ${x} ${p?6:30} L ${x} ${cu?6:30}`;
    path+=` L ${x+seg} ${cu?6:30}`;
  }
  return <svg width={W} height={H} style={{display:"block"}}>
    <line x1={0} y1={18} x2={W} y2={18} stroke={C.faint} strokeWidth={0.5}/>
    <path d={path} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="square"/>
  </svg>;
};

// ── Wire color helper ───────────────────────────────────────────────────────
const wire = (active) => active ? C.green : C.dim;
const wireSW = (active) => active ? 2 : 1;

// ══════════════════════════════════════════════════════════════════════════════
// CIRCUIT DIAGRAM COMPONENTS (live, wired to state)
// ══════════════════════════════════════════════════════════════════════════════

// Generic gate shapes at a given position/scale
function GateShape({type,cx,cy,s=1,active}) {
  const col = wire(active);
  const sw = wireSW(active);
  if(type==="XOR") return <>
    <path d={`M${cx-18*s} ${cy-10*s} Q${cx-8*s} ${cy} ${cx-18*s} ${cy+10*s} Q${cx-4*s} ${cy+10*s} ${cx+12*s} ${cy} Q${cx-4*s} ${cy-10*s} ${cx-18*s} ${cy-10*s}`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
    <path d={`M${cx-22*s} ${cy-10*s} Q${cx-12*s} ${cy} ${cx-22*s} ${cy+10*s}`} fill="none" stroke={col} strokeWidth={sw}/>
  </>;
  if(type==="AND") return <>
    <path d={`M${cx-18*s} ${cy-10*s} L${cx-18*s} ${cy+10*s} Q${cx+14*s} ${cy+10*s} ${cx+14*s} ${cy} Q${cx+14*s} ${cy-10*s} ${cx-18*s} ${cy-10*s}`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
  </>;
  if(type==="OR") return <>
    <path d={`M${cx-18*s} ${cy-10*s} Q${cx-8*s} ${cy} ${cx-18*s} ${cy+10*s} Q${cx-4*s} ${cy+10*s} ${cx+12*s} ${cy} Q${cx-4*s} ${cy-10*s} ${cx-18*s} ${cy-10*s}`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
  </>;
  if(type==="NOT") return <>
    <path d={`M${cx-14*s} ${cy-10*s} L${cx-14*s} ${cy+10*s} L${cx+10*s} ${cy} Z`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
    <circle cx={cx+13*s} cy={cy} r={3*s} fill="none" stroke={col} strokeWidth={sw}/>
  </>;
  if(type==="NAND") return <>
    <path d={`M${cx-18*s} ${cy-10*s} L${cx-18*s} ${cy+10*s} Q${cx+12*s} ${cy+10*s} ${cx+12*s} ${cy} Q${cx+12*s} ${cy-10*s} ${cx-18*s} ${cy-10*s}`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
    <circle cx={cx+15*s} cy={cy} r={3*s} fill="none" stroke={col} strokeWidth={sw}/>
  </>;
  if(type==="NOR") return <>
    <path d={`M${cx-18*s} ${cy-10*s} Q${cx-8*s} ${cy} ${cx-18*s} ${cy+10*s} Q${cx-4*s} ${cy+10*s} ${cx+10*s} ${cy} Q${cx-4*s} ${cy-10*s} ${cx-18*s} ${cy-10*s}`} fill={`${col}22`} stroke={col} strokeWidth={sw}/>
    <circle cx={cx+13*s} cy={cy} r={3*s} fill="none" stroke={col} strokeWidth={sw}/>
  </>;
  return null;
}

function Label({x,y,text,color=C.muted,size=10,anchor="middle",bold=false}) {
  return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize={size} fontFamily="'JetBrains Mono'" fontWeight={bold?"700":"400"}>{text}</text>;
}

// ── Half Adder diagram ──────────────────────────────────────────────────────
function HalfAdderDiagram({a,b,sum,cout}) {
  return <svg viewBox="0 0 320 140" width="100%" style={{display:"block",maxHeight:140}}>
    {/* Input lines */}
    <line x1={20} y1={45} x2={100} y2={45} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={20} y1={75} x2={100} y2={75} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <Label x={12} y={49} text="A" color={a?C.green:C.muted} anchor="end"/>
    <Label x={12} y={79} text="B" color={b?C.green:C.muted} anchor="end"/>
    {/* Shared fork from A */}
    <line x1={55} y1={45} x2={55} y2={110} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={55} y1={110} x2={100} y2={110} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    {/* XOR gate (top, sum) */}
    <GateShape type="XOR" cx={130} cy={55} active={sum}/>
    <line x1={100} y1={45} x2={112} y2={45} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={100} y1={75} x2={112} y2={67} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={142} y1={55} x2={200} y2={55} stroke={wire(sum)} strokeWidth={wireSW(sum)}/>
    <Label x={208} y={59} text="SUM" color={sum?C.green:C.dim} anchor="start" bold/>
    {/* AND gate (bottom, cout) */}
    <GateShape type="AND" cx={130} cy={110} active={cout}/>
    <line x1={100} y1={110} x2={112} y2={104} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={55} y1={75} x2={55} y2={118} stroke={wire(b)} strokeWidth={wireSW(b)} opacity={0}/>
    <line x1={85} y1={75} x2={85} y2={118} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={85} y1={118} x2={112} y2={118} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={144} y1={110} x2={200} y2={110} stroke={wire(cout)} strokeWidth={wireSW(cout)}/>
    <Label x={208} y={114} text="COUT" color={cout?C.amber:C.dim} anchor="start" bold/>
    <Label x={130} y={130} text="XOR → SUM  |  AND → COUT" color={C.faint} size={9}/>
  </svg>;
}

// ── Full Adder diagram ──────────────────────────────────────────────────────
function FullAdderDiagram({a,b,cin,sum,cout}) {
  const ab = a^b;
  const abXcin = ab^cin;
  const c1 = a&b, c2 = ab&cin, cOut = c1|c2;
  return <svg viewBox="0 0 400 180" width="100%" style={{display:"block",maxHeight:170}}>
    {/* Labels */}
    <Label x={10} y={39} text="A" color={a?C.green:C.muted} anchor="start"/>
    <Label x={10} y={79} text="B" color={b?C.green:C.muted} anchor="start"/>
    <Label x={10} y={139} text="Cin" color={cin?C.green:C.muted} anchor="start"/>
    {/* Input wires */}
    <line x1={25} y1={35} x2={80} y2={35} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={25} y1={75} x2={80} y2={75} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={25} y1={135} x2={80} y2={135} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    {/* XOR1 */}
    <GateShape type="XOR" cx={110} cy={50} active={ab}/>
    <line x1={80} y1={35} x2={92} y2={43} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={80} y1={75} x2={92} y2={59} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={122} y1={50} x2={175} y2={50} stroke={wire(ab)} strokeWidth={wireSW(ab)}/>
    {/* AND1 */}
    <GateShape type="AND" cx={110} cy={100} active={c1}/>
    <line x1={80} y1={35} x2={40} y2={35} stroke={wire(a)} strokeWidth={0} opacity={0}/>
    <line x1={55} y1={35} x2={55} y2={92} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={55} y1={92} x2={92} y2={92} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={70} y1={75} x2={70} y2={108} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={70} y1={108} x2={92} y2={108} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={128} y1={100} x2={175} y2={100} stroke={wire(c1)} strokeWidth={wireSW(c1)}/>
    {/* XOR2 */}
    <GateShape type="XOR" cx={210} cy={60} active={sum}/>
    <line x1={175} y1={50} x2={192} y2={53} stroke={wire(ab)} strokeWidth={wireSW(ab)}/>
    <line x1={80} y1={135} x2={155} y2={135} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    <line x1={155} y1={135} x2={155} y2={70} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    <line x1={155} y1={70} x2={192} y2={67} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    <line x1={222} y1={60} x2={290} y2={60} stroke={wire(sum)} strokeWidth={wireSW(sum)}/>
    <Label x={297} y={64} text="SUM" color={sum?C.green:C.dim} anchor="start" bold/>
    {/* AND2 */}
    <GateShape type="AND" cx={210} cy={120} active={c2}/>
    <line x1={175} y1={50} x2={145} y2={50} stroke={wire(ab)} strokeWidth={0} opacity={0}/>
    <line x1={148} y1={50} x2={148} y2={112} stroke={wire(ab)} strokeWidth={wireSW(ab)}/>
    <line x1={148} y1={112} x2={192} y2={112} stroke={wire(ab)} strokeWidth={wireSW(ab)}/>
    <line x1={155} y1={135} x2={155} y2={128} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    <line x1={155} y1={128} x2={192} y2={128} stroke={wire(cin)} strokeWidth={wireSW(cin)}/>
    <line x1={228} y1={120} x2={255} y2={120} stroke={wire(c2)} strokeWidth={wireSW(c2)}/>
    {/* OR for COUT */}
    <GateShape type="OR" cx={278} cy={110} active={cOut}/>
    <line x1={175} y1={100} x2={250} y2={100} stroke={wire(c1)} strokeWidth={wireSW(c1)}/>
    <line x1={250} y1={100} x2={260} y2={103} stroke={wire(c1)} strokeWidth={wireSW(c1)}/>
    <line x1={255} y1={120} x2={260} y2={118} stroke={wire(c2)} strokeWidth={wireSW(c2)}/>
    <line x1={290} y1={110} x2={315} y2={110} stroke={wire(cOut)} strokeWidth={wireSW(cOut)}/>
    <Label x={320} y={114} text="COUT" color={cOut?C.amber:C.dim} anchor="start" bold/>
  </svg>;
}

// ── Subtractor diagram ──────────────────────────────────────────────────────
function SubtractorDiagram({a,b,diff,borrow}) {
  const nota = a^1;
  return <svg viewBox="0 0 320 160" width="100%" style={{display:"block",maxHeight:155}}>
    <Label x={12} y={49} text="A" color={a?C.green:C.muted} anchor="end"/>
    <Label x={12} y={89} text="B" color={b?C.green:C.muted} anchor="end"/>
    {/* A wire */}
    <line x1={20} y1={45} x2={55} y2={45} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={55} y1={45} x2={55} y2={115} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={55} y1={45} x2={90} y2={45} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    {/* B wire */}
    <line x1={20} y1={85} x2={75} y2={85} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={75} y1={85} x2={75} y2={125} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={75} y1={85} x2={90} y2={85} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    {/* XOR → DIFF */}
    <GateShape type="XOR" cx={120} cy={60} active={diff}/>
    <line x1={90} y1={45} x2={102} y2={53} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={90} y1={85} x2={102} y2={68} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={132} y1={60} x2={200} y2={60} stroke={wire(diff)} strokeWidth={wireSW(diff)}/>
    <Label x={208} y={64} text="DIFF" color={diff?C.green:C.dim} anchor="start" bold/>
    {/* NOT(A) */}
    <GateShape type="NOT" cx={88} cy={115} active={nota}/>
    <line x1={55} y1={115} x2={74} y2={115} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={104} y1={115} x2={115} y2={115} stroke={wire(nota)} strokeWidth={wireSW(nota)}/>
    {/* AND → BORROW */}
    <GateShape type="AND" cx={143} cy={120} active={borrow}/>
    <line x1={115} y1={115} x2={125} y2={113} stroke={wire(nota)} strokeWidth={wireSW(nota)}/>
    <line x1={75} y1={125} x2={125} y2={125} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={161} y1={120} x2={200} y2={120} stroke={wire(borrow)} strokeWidth={wireSW(borrow)}/>
    <Label x={208} y={124} text="BORROW" color={borrow?C.red:C.dim} anchor="start" bold/>
    <Label x={160} y={150} text="XOR→DIFF  |  NOT(A)·B→BORROW" color={C.faint} size={9}/>
  </svg>;
}

// ── Comparator diagram ──────────────────────────────────────────────────────
// 4-bit magnitude comparator matching the reference schematic:
//   Each bit pair i: NOT(Ai), NOT(Bi), AND(Ai,NOT Bi) → gtBit[i],
//                    AND(NOT Ai, Bi) → ltBit[i], XNOR(Ai,Bi) → xi
//   A>B = OR( gt3, AND(x3,gt2), AND(x3,x2,gt1), AND(x3,x2,x1,gt0) )
//   A<B = OR( lt3, AND(x3,lt2), AND(x3,x2,lt1), AND(x3,x2,x1,lt0) )
//   A=B = AND(x3, x2, x1, x0)
function ComparatorDiagram({bits}) {
  // bits = [{a,b}, {a,b}, {a,b}, {a,b}] index 0=LSB, 3=MSB
  const n = 4;
  // per-bit intermediates
  const nota = bits.map(({a})=>a^1);
  const notb = bits.map(({b})=>b^1);
  const xi   = bits.map(({a,b})=>(a===b)?1:0);      // XNOR: xi=1 when equal
  const gtB  = bits.map(({a,b},i)=>a&notb[i]);       // Ai · NOT(Bi)
  const ltB  = bits.map(({b},i)=>nota[i]&b);         // NOT(Ai) · Bi

  // cascaded GT: from MSB down
  const gt3 = gtB[3];
  const gt2 = xi[3] & gtB[2];
  const gt1 = xi[3] & xi[2] & gtB[1];
  const gt0 = xi[3] & xi[2] & xi[1] & gtB[0];
  const GT  = gt3|gt2|gt1|gt0;

  const lt3 = ltB[3];
  const lt2 = xi[3] & ltB[2];
  const lt1 = xi[3] & xi[2] & ltB[1];
  const lt0 = xi[3] & xi[2] & xi[1] & ltB[0];
  const LT  = lt3|lt2|lt1|lt0;

  const EQ  = xi[3] & xi[2] & xi[1] & xi[0];

  // Layout constants
  // 4 bit-rows, each 46px tall. Rows for bits 3,2,1,0 top→bottom.
  const rowY = i => 30 + (3-i)*46;   // bit 3 at top, bit 0 at bottom
  const W = 620, H = 240;

  // X positions of gate stages
  const xNot  = 60;   // NOT gates (inverted inputs)
  const xAnd1 = 110;  // per-bit AND gates (gt/lt)
  const xXnor = 110;  // XNOR stage (same column, between AND rows)
  const xAnd2 = 280;  // cascade AND gates
  const xOr   = 460;  // final OR gates

  // helper: bit row center y for Ai (top) and Bi (bottom) within each row
  const yA = i => rowY(i) - 10;
  const yB = i => rowY(i) + 10;
  // XNOR sits at mid of each row
  const yX = i => rowY(i);

  const amber = C.amber;

  return <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block",maxHeight:H}}>

    {/* ══ Per-bit column (left stage) ══ */}
    {[3,2,1,0].map(i => {
      const {a,b} = bits[i];
      const ry = rowY(i);
      const na = nota[i], nb = notb[i];
      const xv = xi[i], gv = gtB[i], lv = ltB[i];

      return <g key={i}>
        {/* Input labels */}
        <Label x={6} y={yA(i)+4} text={`A${i}`} color={a?C.green:C.muted} anchor="start" size={9} bold/>
        <Label x={6} y={yB(i)+4} text={`B${i}`} color={b?C.green:C.muted} anchor="start" size={9} bold/>

        {/* Ai wire → NOT(Ai) */}
        <line x1={28} y1={yA(i)} x2={xNot-14} y2={yA(i)} stroke={wire(a)} strokeWidth={wireSW(a)}/>
        <GateShape type="NOT" cx={xNot} cy={yA(i)} s={0.65} active={na}/>
        {/* Bi wire → NOT(Bi) */}
        <line x1={28} y1={yB(i)} x2={xNot-14} y2={yB(i)} stroke={wire(b)} strokeWidth={wireSW(b)}/>
        <GateShape type="NOT" cx={xNot} cy={yB(i)} s={0.65} active={nb}/>

        {/* ── GT: AND(Ai, NOT Bi) ── */}
        {/* Ai pass-through to AND upper */}
        <line x1={28}        y1={yA(i)}    x2={28}        y2={ry-22}  stroke={wire(a)} strokeWidth={wireSW(a)}/>
        <line x1={28}        y1={ry-22}    x2={xAnd1-10}  y2={ry-22}  stroke={wire(a)} strokeWidth={wireSW(a)}/>
        {/* NOT(Bi) to AND lower */}
        <line x1={xNot+9}   y1={yB(i)}    x2={xAnd1-10}  y2={ry-16}  stroke={wire(nb)} strokeWidth={wireSW(nb)}/>
        <GateShape type="AND" cx={xAnd1+8} cy={ry-19} s={0.65} active={gv}/>
        <line x1={xAnd1+19} y1={ry-19}    x2={xAnd1+32}  y2={ry-19}  stroke={wire(gv)} strokeWidth={wireSW(gv)}/>
        <Label x={xAnd1+35} y={ry-15}     text={`g${i}`} color={gv?C.green:C.dim} size={8}/>

        {/* ── XNOR: NOT(Ai XOR Bi) shown as XOR+NOT ── */}
        {/* Ai to XOR upper */}
        <line x1={28}       y1={yA(i)}   x2={28}       y2={ry+2}   stroke={wire(a)} strokeWidth={0} opacity={0}/>
        <line x1={33}       y1={yA(i)+2} x2={33}       y2={ry}     stroke={wire(a)} strokeWidth={wireSW(a)}/>
        <line x1={33}       y1={ry}       x2={xXnor-10} y2={ry-4}   stroke={wire(a)} strokeWidth={wireSW(a)}/>
        {/* Bi to XOR lower */}
        <line x1={38}       y1={yB(i)-2} x2={38}       y2={ry+4}   stroke={wire(b)} strokeWidth={wireSW(b)}/>
        <line x1={38}       y1={ry+4}    x2={xXnor-10} y2={ry+4}   stroke={wire(b)} strokeWidth={wireSW(b)}/>
        <GateShape type="XOR" cx={xXnor+10} cy={ry} s={0.65} active={a^b}/>
        <line x1={xXnor+21} y1={ry}      x2={xXnor+30} y2={ry}     stroke={wire(a^b)} strokeWidth={wireSW(a^b)}/>
        <GateShape type="NOT" cx={xXnor+42} cy={ry} s={0.65} active={xv}/>
        <line x1={xXnor+52} y1={ry}      x2={xXnor+65} y2={ry}     stroke={wire(xv)} strokeWidth={wireSW(xv)}/>
        <Label x={xXnor+68} y={ry+4}     text={`x${i}`} color={xv?amber:C.dim} size={8} bold/>

        {/* ── LT: AND(NOT Ai, Bi) ── */}
        {/* NOT(Ai) to AND upper */}
        <line x1={xNot+9}   y1={yA(i)}    x2={xAnd1-10}  y2={ry+16}  stroke={wire(na)} strokeWidth={wireSW(na)}/>
        {/* Bi pass-through to AND lower */}
        <line x1={28}        y1={yB(i)}    x2={28}        y2={ry+22}  stroke={wire(b)} strokeWidth={wireSW(b)}/>
        <line x1={28}        y1={ry+22}    x2={xAnd1-10}  y2={ry+22}  stroke={wire(b)} strokeWidth={wireSW(b)}/>
        <GateShape type="AND" cx={xAnd1+8} cy={ry+19} s={0.65} active={lv}/>
        <line x1={xAnd1+19} y1={ry+19}    x2={xAnd1+32}  y2={ry+19}  stroke={wire(lv)} strokeWidth={wireSW(lv)}/>
        <Label x={xAnd1+35} y={ry+23}     text={`l${i}`} color={lv?C.red:C.dim} size={8}/>
      </g>;
    })}

    {/* ══ Cascade AND stage for A>B ══ */}
    {/* gt3 direct (no xi needed) */}
    <line x1={xAnd1+32} y1={rowY(3)-19} x2={xAnd2-12} y2={rowY(3)-10} stroke={wire(gt3)} strokeWidth={wireSW(gt3)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(3)-10} s={0.7} active={gt3}/>
    <line x1={xAnd2+12} y1={rowY(3)-10} x2={xAnd2+24} y2={rowY(3)-10} stroke={wire(gt3)} strokeWidth={wireSW(gt3)}/>

    {/* gt2: x3 AND gt2 */}
    <line x1={xXnor+65} y1={rowY(3)} x2={xAnd2-12} y2={rowY(2)-12} stroke={wire(xi[3])} strokeWidth={wireSW(xi[3])}/>
    <line x1={xAnd1+32} y1={rowY(2)-19} x2={xAnd2-12} y2={rowY(2)-8} stroke={wire(gt2?1:0)} strokeWidth={wireSW(gt2?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(2)-10} s={0.7} active={gt2?1:0}/>
    <line x1={xAnd2+12} y1={rowY(2)-10} x2={xAnd2+24} y2={rowY(2)-10} stroke={wire(gt2?1:0)} strokeWidth={wireSW(gt2?1:0)}/>

    {/* gt1: x3,x2 AND gt1 */}
    <line x1={xXnor+65} y1={rowY(2)} x2={xAnd2-12} y2={rowY(1)-13} stroke={wire(xi[2])} strokeWidth={wireSW(xi[2])}/>
    <line x1={xAnd1+32} y1={rowY(1)-19} x2={xAnd2-12} y2={rowY(1)-7} stroke={wire(gt1?1:0)} strokeWidth={wireSW(gt1?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(1)-10} s={0.7} active={gt1?1:0}/>
    <line x1={xAnd2+12} y1={rowY(1)-10} x2={xAnd2+24} y2={rowY(1)-10} stroke={wire(gt1?1:0)} strokeWidth={wireSW(gt1?1:0)}/>

    {/* gt0: x3,x2,x1 AND gt0 */}
    <line x1={xXnor+65} y1={rowY(1)} x2={xAnd2-12} y2={rowY(0)-13} stroke={wire(xi[1])} strokeWidth={wireSW(xi[1])}/>
    <line x1={xAnd1+32} y1={rowY(0)-19} x2={xAnd2-12} y2={rowY(0)-7} stroke={wire(gt0?1:0)} strokeWidth={wireSW(gt0?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(0)-10} s={0.7} active={gt0?1:0}/>
    <line x1={xAnd2+12} y1={rowY(0)-10} x2={xAnd2+24} y2={rowY(0)-10} stroke={wire(gt0?1:0)} strokeWidth={wireSW(gt0?1:0)}/>

    {/* Final OR for A>B */}
    <GateShape type="OR" cx={xOr} cy={130} s={0.9} active={GT}/>
    {[rowY(3)-10, rowY(2)-10, rowY(1)-10, rowY(0)-10].map((y,i)=>{
      const v = [gt3,gt2?1:0,gt1?1:0,gt0?1:0][i];
      return <line key={i} x1={xAnd2+24} y1={y} x2={xOr-14} y2={120+i*10} stroke={wire(v)} strokeWidth={wireSW(v)}/>;
    })}
    <line x1={xOr+13} y1={130} x2={W-10} y2={130} stroke={wire(GT)} strokeWidth={wireSW(GT)}/>
    <Label x={W-8} y={134} text="A>B" color={GT?C.green:C.dim} anchor="end" bold/>

    {/* ══ Cascade AND stage for A<B ══ */}
    <line x1={xAnd1+32} y1={rowY(3)+19} x2={xAnd2-12} y2={rowY(3)+10} stroke={wire(lt3)} strokeWidth={wireSW(lt3)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(3)+10} s={0.7} active={lt3}/>
    <line x1={xAnd2+12} y1={rowY(3)+10} x2={xAnd2+24} y2={rowY(3)+10} stroke={wire(lt3)} strokeWidth={wireSW(lt3)}/>

    <line x1={xXnor+65} y1={rowY(3)} x2={xAnd2-24} y2={rowY(2)+12} stroke={wire(xi[3])} strokeWidth={wireSW(xi[3])}/>
    <line x1={xAnd1+32} y1={rowY(2)+19} x2={xAnd2-12} y2={rowY(2)+8} stroke={wire(lt2?1:0)} strokeWidth={wireSW(lt2?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(2)+10} s={0.7} active={lt2?1:0}/>
    <line x1={xAnd2+12} y1={rowY(2)+10} x2={xAnd2+24} y2={rowY(2)+10} stroke={wire(lt2?1:0)} strokeWidth={wireSW(lt2?1:0)}/>

    <line x1={xXnor+65} y1={rowY(2)} x2={xAnd2-24} y2={rowY(1)+13} stroke={wire(xi[2])} strokeWidth={wireSW(xi[2])}/>
    <line x1={xAnd1+32} y1={rowY(1)+19} x2={xAnd2-12} y2={rowY(1)+7} stroke={wire(lt1?1:0)} strokeWidth={wireSW(lt1?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(1)+10} s={0.7} active={lt1?1:0}/>
    <line x1={xAnd2+12} y1={rowY(1)+10} x2={xAnd2+24} y2={rowY(1)+10} stroke={wire(lt1?1:0)} strokeWidth={wireSW(lt1?1:0)}/>

    <line x1={xXnor+65} y1={rowY(1)} x2={xAnd2-24} y2={rowY(0)+13} stroke={wire(xi[1])} strokeWidth={wireSW(xi[1])}/>
    <line x1={xAnd1+32} y1={rowY(0)+19} x2={xAnd2-12} y2={rowY(0)+7} stroke={wire(lt0?1:0)} strokeWidth={wireSW(lt0?1:0)}/>
    <GateShape type="AND" cx={xAnd2} cy={rowY(0)+10} s={0.7} active={lt0?1:0}/>
    <line x1={xAnd2+12} y1={rowY(0)+10} x2={xAnd2+24} y2={rowY(0)+10} stroke={wire(lt0?1:0)} strokeWidth={wireSW(lt0?1:0)}/>

    {/* Final OR for A<B */}
    <GateShape type="OR" cx={xOr} cy={60} s={0.9} active={LT}/>
    {[rowY(3)+10, rowY(2)+10, rowY(1)+10, rowY(0)+10].map((y,i)=>{
      const v = [lt3,lt2?1:0,lt1?1:0,lt0?1:0][i];
      return <line key={i} x1={xAnd2+24} y1={y} x2={xOr-14} y2={50+i*10} stroke={wire(v)} strokeWidth={wireSW(v)}/>;
    })}
    <line x1={xOr+13} y1={60} x2={W-10} y2={60} stroke={wire(LT)} strokeWidth={wireSW(LT)}/>
    <Label x={W-8} y={64} text="A<B" color={LT?C.red:C.dim} anchor="end" bold/>

    {/* ══ A=B: 4-input AND of all xi ══ */}
    <GateShape type="AND" cx={xOr} cy={200} s={0.9} active={EQ}/>
    {[3,2,1,0].map((i,idx)=>{
      return <line key={i} x1={xXnor+65} y1={rowY(i)} x2={xOr-14} y2={192+idx*8} stroke={wire(xi[i])} strokeWidth={wireSW(xi[i])}/>;
    })}
    <line x1={xOr+13} y1={200} x2={W-10} y2={200} stroke={wire(EQ)} strokeWidth={wireSW(EQ)}/>
    <Label x={W-8} y={204} text="A=B" color={EQ?amber:C.dim} anchor="end" bold/>

  </svg>;
}

// ── Encoder diagram ─────────────────────────────────────────────────────────
function EncoderDiagram({active,out}) {
  const H = 200, W = 320;
  const inputs = [0,1,2,3,4,5,6,7];
  const iy = i => 18 + i*22;
  // A2=I4|I5|I6|I7, A1=I2|I3|I6|I7, A0=I1|I3|I5|I7
  const a2 = active>=4?1:0;
  const a1 = (active===2||active===3||active===6||active===7)?1:0;
  const a0 = (active===1||active===3||active===5||active===7)?1:0;
  return <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{display:"block",maxHeight:H}}>
    {inputs.map(i=>{
      const on=i===active;
      return <g key={i}>
        <line x1={20} y1={iy(i)} x2={110} y2={iy(i)} stroke={wire(on)} strokeWidth={on?2:1}/>
        <Label x={12} y={iy(i)+4} text={`I${i}`} color={on?C.teal:C.dim} anchor="end" size={9}/>
      </g>;
    })}
    {/* OR box */}
    <rect x={110} y={10} width={80} height={175} rx={6} fill={`${C.teal}12`} stroke={C.teal} strokeWidth={1}/>
    <Label x={150} y={105} text="OR" color={C.teal} size={11}/>
    <Label x={150} y={118} text="LOGIC" color={C.dim} size={9}/>
    {/* Outputs */}
    <line x1={190} y1={50} x2={240} y2={50} stroke={wire(a2)} strokeWidth={wireSW(a2)}/>
    <line x1={190} y1={100} x2={240} y2={100} stroke={wire(a1)} strokeWidth={wireSW(a1)}/>
    <line x1={190} y1={150} x2={240} y2={150} stroke={wire(a0)} strokeWidth={wireSW(a0)}/>
    <Label x={248} y={54} text="A2" color={a2?C.teal:C.dim} anchor="start" bold/>
    <Label x={248} y={104} text="A1" color={a1?C.teal:C.dim} anchor="start" bold/>
    <Label x={248} y={154} text="A0" color={a0?C.teal:C.dim} anchor="start" bold/>
    <Label x={150} y={192} text={`I${active} → ${out.join("")} (binary)`} color={C.faint} size={9}/>
  </svg>;
}

// ── Decoder diagram ─────────────────────────────────────────────────────────
function DecoderDiagram({a,b,c,idx}) {
  const outputs = [0,1,2,3,4,5,6,7].map(i=>i===idx?1:0);
  const oy = i => 18 + i*20;
  return <svg viewBox="0 0 300 200" width="100%" style={{display:"block",maxHeight:195}}>
    {/* Inputs */}
    <line x1={20} y1={50} x2={95} y2={50} stroke={wire(a)} strokeWidth={wireSW(a)}/>
    <line x1={20} y1={100} x2={95} y2={100} stroke={wire(b)} strokeWidth={wireSW(b)}/>
    <line x1={20} y1={150} x2={95} y2={150} stroke={wire(c)} strokeWidth={wireSW(c)}/>
    <Label x={12} y={54} text="A2" color={a?C.purple:C.dim} anchor="end"/>
    <Label x={12} y={104} text="A1" color={b?C.purple:C.dim} anchor="end"/>
    <Label x={12} y={154} text="A0" color={c?C.purple:C.dim} anchor="end"/>
    {/* Decoder box */}
    <rect x={95} y={12} width={80} height={170} rx={6} fill={`${C.purple}12`} stroke={C.purple} strokeWidth={1}/>
    <Label x={135} y={95} text="3-to-8" color={C.purple} size={11}/>
    <Label x={135} y={108} text="DEC" color={C.dim} size={9}/>
    {/* Outputs */}
    {outputs.map((on,i)=><g key={i}>
      <line x1={175} y1={oy(i)} x2={230} y2={oy(i)} stroke={wire(on)} strokeWidth={on?2:1}/>
      <Label x={236} y={oy(i)+4} text={`O${i}`} color={on?C.purple:C.dim} anchor="start" size={9} bold={on}/>
    </g>)}
    <Label x={135} y={192} text={`${a}${b}${c} → O${idx} active`} color={C.faint} size={9}/>
  </svg>;
}

// ── MUX diagram ─────────────────────────────────────────────────────────────
function MuxDiagram({inputs,s1,s0,out}) {
  const sel = s1*2+s0;
  return <svg viewBox="0 0 300 200" width="100%" style={{display:"block",maxHeight:195}}>
    {inputs.map((v,i)=>{
      const on = i===sel;
      return <g key={i}>
        <line x1={20} y1={22+i*36} x2={95} y2={22+i*36} stroke={wire(v)} strokeWidth={wireSW(v)}/>
        <Label x={12} y={26+i*36} text={`I${i}`} color={on?C.green:C.dim} anchor="end" bold={on}/>
      </g>;
    })}
    {/* MUX box (trapezoid-ish) */}
    <path d="M95 12 L95 180 L175 160 L175 32 Z" fill={`${C.green}12`} stroke={C.green} strokeWidth={1}/>
    <Label x={135} y={100} text="MUX" color={C.green} size={11}/>
    <Label x={135} y={113} text="4:1" color={C.dim} size={9}/>
    {/* Select lines */}
    <line x1={120} y1={185} x2={120} y2={170} stroke={wire(s0)} strokeWidth={wireSW(s0)}/>
    <line x1={140} y1={185} x2={140} y2={170} stroke={wire(s1)} strokeWidth={wireSW(s1)}/>
    <Label x={120} y={195} text="S0" color={s0?C.amber:C.dim} size={9}/>
    <Label x={140} y={195} text="S1" color={s1?C.amber:C.dim} size={9}/>
    {/* Output */}
    <line x1={175} y1={96} x2={240} y2={96} stroke={wire(out)} strokeWidth={wireSW(out)}/>
    <Label x={246} y={100} text="Y" color={out?C.green:C.dim} anchor="start" bold/>
    <Label x={135} y={14} text={`S=${s1}${s0} → I${sel}=${inputs[sel]}`} color={C.faint} size={9}/>
  </svg>;
}

// ── DEMUX diagram ────────────────────────────────────────────────────────────
function DemuxDiagram({input,s1,s0,outs}) {
  const sel = s1*2+s0;
  return <svg viewBox="0 0 300 200" width="100%" style={{display:"block",maxHeight:195}}>
    {/* Input */}
    <line x1={20} y1={96} x2={80} y2={96} stroke={wire(input)} strokeWidth={wireSW(input)}/>
    <Label x={12} y={100} text="D" color={input?C.amber:C.dim} anchor="end" bold/>
    {/* DEMUX box */}
    <path d="M80 32 L80 160 L160 180 L160 12 Z" fill={`${C.amber}12`} stroke={C.amber} strokeWidth={1}/>
    <Label x={120} y={100} text="DEMUX" color={C.amber} size={10}/>
    <Label x={120} y={113} text="1:4" color={C.dim} size={9}/>
    {/* Select */}
    <line x1={105} y1={185} x2={105} y2={170} stroke={wire(s0)} strokeWidth={wireSW(s0)}/>
    <line x1={125} y1={185} x2={125} y2={170} stroke={wire(s1)} strokeWidth={wireSW(s1)}/>
    <Label x={105} y={195} text="S0" color={s0?C.amber:C.dim} size={9}/>
    <Label x={125} y={195} text="S1" color={s1?C.amber:C.dim} size={9}/>
    {/* Outputs */}
    {outs.map((on,i)=><g key={i}>
      <line x1={160} y1={22+i*36} x2={230} y2={22+i*36} stroke={wire(on)} strokeWidth={on?2:1}/>
      <Label x={236} y={26+i*36} text={`O${i}`} color={on?C.amber:C.dim} anchor="start" bold={on}/>
    </g>)}
  </svg>;
}

// ── SR Latch diagram ────────────────────────────────────────────────────────
function SRDiagram({S,R,Q,Qb}) {
  // NOR-based SR latch
  return <svg viewBox="0 0 340 180" width="100%" style={{display:"block",maxHeight:175}}>
    <Label x={16} y={44} text="S" color={S?C.green:C.muted} anchor="end" bold/>
    <Label x={16} y={134} text="R" color={R?C.red:C.muted} anchor="end" bold/>
    {/* S → NOR1 top input */}
    <line x1={22} y1={40} x2={80} y2={40} stroke={wire(S)} strokeWidth={wireSW(S)}/>
    {/* R → NOR2 bottom input */}
    <line x1={22} y1={130} x2={80} y2={130} stroke={wire(R)} strokeWidth={wireSW(R)}/>
    {/* NOR1 */}
    <GateShape type="NOR" cx={112} cy={55} active={Q}/>
    <line x1={80} y1={40} x2={94} y2={47} stroke={wire(S)} strokeWidth={wireSW(S)}/>
    {/* NOR1 second input from Qb feedback */}
    <line x1={80} y1={65} x2={94} y2={63} stroke={wire(Qb)} strokeWidth={wireSW(Qb)}/>
    <line x1={126} y1={55} x2={195} y2={55} stroke={wire(Q)} strokeWidth={wireSW(Q)}/>
    <Label x={202} y={59} text="Q" color={Q?C.green:C.dim} anchor="start" bold/>
    {/* NOR2 */}
    <GateShape type="NOR" cx={112} cy={115} active={Qb}/>
    <line x1={80} y1={130} x2={94} y2={123} stroke={wire(R)} strokeWidth={wireSW(R)}/>
    {/* NOR2 second input from Q feedback */}
    <line x1={80} y1={105} x2={94} y2={107} stroke={wire(Q)} strokeWidth={wireSW(Q)}/>
    <line x1={126} y1={115} x2={195} y2={115} stroke={wire(Qb)} strokeWidth={wireSW(Qb)}/>
    <Label x={202} y={119} text="Q'" color={Qb?C.red:C.dim} anchor="start" bold/>
    {/* Feedback Q→NOR2 */}
    <line x1={170} y1={55} x2={170} y2={80} stroke={wire(Q)} strokeWidth={wireSW(Q)} strokeDasharray="4 2"/>
    <line x1={170} y1={80} x2={60} y2={80} stroke={wire(Q)} strokeWidth={wireSW(Q)} strokeDasharray="4 2"/>
    <line x1={60} y1={80} x2={60} y2={105} stroke={wire(Q)} strokeWidth={wireSW(Q)} strokeDasharray="4 2"/>
    <line x1={60} y1={105} x2={80} y2={105} stroke={wire(Q)} strokeWidth={wireSW(Q)} strokeDasharray="4 2"/>
    {/* Feedback Qb→NOR1 */}
    <line x1={170} y1={115} x2={170} y2={95} stroke={wire(Qb)} strokeWidth={wireSW(Qb)} strokeDasharray="4 2"/>
    <line x1={170} y1={95} x2={65} y2={95} stroke={wire(Qb)} strokeWidth={wireSW(Qb)} strokeDasharray="4 2"/>
    <line x1={65} y1={95} x2={65} y2={65} stroke={wire(Qb)} strokeWidth={wireSW(Qb)} strokeDasharray="4 2"/>
    <line x1={65} y1={65} x2={80} y2={65} stroke={wire(Qb)} strokeWidth={wireSW(Qb)} strokeDasharray="4 2"/>
    <Label x={170} y={165} text="NOR-NOR cross-coupled — dashed=feedback" color={C.faint} size={9}/>
  </svg>;
}

// ── D Flip-Flop diagram ──────────────────────────────────────────────────────
function DFFDiagram({D,clk,Q,Qb}) {
  return <svg viewBox="0 0 300 160" width="100%" style={{display:"block",maxHeight:155}}>
    <Label x={12} y={64} text="D" color={D?C.green:C.muted} anchor="end" bold/>
    <Label x={12} y={114} text="CLK" color={clk?C.accent:C.dim} anchor="end" bold/>
    {/* inputs */}
    <line x1={18} y1={60} x2={90} y2={60} stroke={wire(D)} strokeWidth={wireSW(D)}/>
    <line x1={18} y1={110} x2={90} y2={110} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    {/* FF box */}
    <rect x={90} y={30} width={100} height={100} rx={7} fill={`${C.accent}10`} stroke={C.accent} strokeWidth={1.5}/>
    <Label x={140} y={78} text="D-FF" color={C.accent} size={12}/>
    {/* Edge indicator */}
    <polyline points="95,118 105,108 115,118" fill="none" stroke={C.accent} strokeWidth={1.5}/>
    <Label x={108} y={128} text="↑ edge" color={C.dim} size={9}/>
    {/* D label inside */}
    <Label x={98} y={64} text="D" color={C.dim} size={9} anchor="start"/>
    <Label x={98} y={114} text=">" color={C.accent} size={10} anchor="start"/>
    {/* Q, Q' */}
    <line x1={190} y1={60} x2={250} y2={60} stroke={wire(Q)} strokeWidth={wireSW(Q)}/>
    <line x1={190} y1={100} x2={250} y2={100} stroke={wire(Qb)} strokeWidth={wireSW(Qb)}/>
    <Label x={254} y={64} text="Q" color={Q?C.green:C.dim} anchor="start" bold/>
    <Label x={254} y={104} text="Q'" color={Qb?C.red:C.dim} anchor="start" bold/>
    <Label x={182} y={64} text="Q" color={C.dim} size={9} anchor="end"/>
    <Label x={182} y={104} text="Q'" color={C.dim} size={9} anchor="end"/>
    <Label x={140} y={148} text="Captures D on rising clock edge" color={C.faint} size={9}/>
  </svg>;
}

// ── T Flip-Flop diagram ──────────────────────────────────────────────────────
function TFFDiagram({T,clk,Q,Qb}) {
  return <svg viewBox="0 0 300 160" width="100%" style={{display:"block",maxHeight:155}}>
    <Label x={12} y={64} text="T" color={T?C.teal:C.muted} anchor="end" bold/>
    <Label x={12} y={114} text="CLK" color={clk?C.accent:C.dim} anchor="end" bold/>
    <line x1={18} y1={60} x2={90} y2={60} stroke={wire(T)} strokeWidth={wireSW(T)}/>
    <line x1={18} y1={110} x2={90} y2={110} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <rect x={90} y={30} width={100} height={100} rx={7} fill={`${C.teal}10`} stroke={C.teal} strokeWidth={1.5}/>
    <Label x={140} y={78} text="T-FF" color={C.teal} size={12}/>
    <polyline points="95,118 105,108 115,118" fill="none" stroke={C.teal} strokeWidth={1.5}/>
    <Label x={98} y={64} text="T" color={C.dim} size={9} anchor="start"/>
    <Label x={98} y={114} text=">" color={C.teal} size={10} anchor="start"/>
    <line x1={190} y1={60} x2={250} y2={60} stroke={wire(Q)} strokeWidth={wireSW(Q)}/>
    <line x1={190} y1={100} x2={250} y2={100} stroke={wire(Qb)} strokeWidth={wireSW(Qb)}/>
    {/* Feedback wire showing toggle */}
    <line x1={230} y1={60} x2={230} y2={148} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <line x1={230} y1={148} x2={140} y2={148} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <line x1={140} y1={148} x2={140} y2={130} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <Label x={254} y={64} text="Q" color={Q?C.teal:C.dim} anchor="start" bold/>
    <Label x={254} y={104} text="Q'" color={Qb?C.red:C.dim} anchor="start" bold/>
    <Label x={140} y={162} text="T=1: toggles Q on ↑ edge" color={C.faint} size={9}/>
  </svg>;
}

// ── JK Flip-Flop diagram ──────────────────────────────────────────────────────
function JKFFDiagram({J,K,clk,Q,Qb}) {
  return <svg viewBox="0 0 300 180" width="100%" style={{display:"block",maxHeight:175}}>
    <Label x={12} y={54} text="J" color={J?C.purple:C.muted} anchor="end" bold/>
    <Label x={12} y={94} text="K" color={K?C.red:C.muted} anchor="end" bold/>
    <Label x={12} y={134} text="CLK" color={clk?C.accent:C.dim} anchor="end" bold/>
    <line x1={18} y1={50} x2={90} y2={50} stroke={wire(J)} strokeWidth={wireSW(J)}/>
    <line x1={18} y1={90} x2={90} y2={90} stroke={wire(K)} strokeWidth={wireSW(K)}/>
    <line x1={18} y1={130} x2={90} y2={130} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <rect x={90} y={25} width={100} height={120} rx={7} fill={`${C.purple}10`} stroke={C.purple} strokeWidth={1.5}/>
    <Label x={140} y={88} text="JK-FF" color={C.purple} size={12}/>
    <polyline points="95,138 105,128 115,138" fill="none" stroke={C.purple} strokeWidth={1.5}/>
    <Label x={98} y={54} text="J" color={C.dim} size={9} anchor="start"/>
    <Label x={98} y={94} text="K" color={C.dim} size={9} anchor="start"/>
    <Label x={98} y={134} text=">" color={C.purple} size={10} anchor="start"/>
    <line x1={190} y1={60} x2={255} y2={60} stroke={wire(Q)} strokeWidth={wireSW(Q)}/>
    <line x1={190} y1={110} x2={255} y2={110} stroke={wire(Qb)} strokeWidth={wireSW(Qb)}/>
    {/* Q→K feedback, Qb→J feedback */}
    <line x1={238} y1={60} x2={238} y2={165} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <line x1={238} y1={165} x2={50} y2={165} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <line x1={50} y1={165} x2={50} y2={95} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <line x1={50} y1={95} x2={90} y2={95} stroke={wire(Q)} strokeWidth={1} strokeDasharray="4 2"/>
    <Label x={259} y={64} text="Q" color={Q?C.purple:C.dim} anchor="start" bold/>
    <Label x={259} y={114} text="Q'" color={Qb?C.red:C.dim} anchor="start" bold/>
    <Label x={140} y={175} text="J=K=1 → Toggle (unlike SR!)" color={C.faint} size={9}/>
  </svg>;
}

// ── Clocking comparison diagram ──────────────────────────────────────────────
function ClockingDiagram({D,clk,levelQ,edgeQ}) {
  return <svg viewBox="0 0 400 200" width="100%" style={{display:"block",maxHeight:195}}>
    {/* D wire */}
    <Label x={12} y={44} text="D" color={D?C.amber:C.muted} anchor="end" bold/>
    <line x1={18} y1={40} x2={70} y2={40} stroke={wire(D)} strokeWidth={wireSW(D)}/>
    <line x1={70} y1={40} x2={70} y2={150} stroke={wire(D)} strokeWidth={0.8}/>
    {/* CLK wire */}
    <Label x={12} y={174} text="CLK" color={clk?C.accent:C.dim} anchor="end" bold/>
    <line x1={18} y1={170} x2={70} y2={170} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <line x1={70} y1={170} x2={70} y2={150} stroke={wire(clk)} strokeWidth={0.8}/>
    {/* LATCH box */}
    <rect x={90} y={18} width={90} height={60} rx={6} fill={`${C.teal}10`} stroke={C.teal} strokeWidth={1}/>
    <Label x={135} y={46} text="LATCH" color={C.teal} size={10}/>
    <Label x={135} y={60} text="(Level)" color={C.dim} size={9}/>
    <line x1={70} y1={40} x2={90} y2={30} stroke={wire(D)} strokeWidth={wireSW(D)}/>
    <line x1={70} y1={170} x2={90} y2={55} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <line x1={180} y1={48} x2={255} y2={48} stroke={wire(levelQ)} strokeWidth={wireSW(levelQ)}/>
    <Label x={260} y={52} text="Q_latch" color={levelQ?C.teal:C.dim} anchor="start" bold/>
    {/* FLIP-FLOP box */}
    <rect x={90} y={110} width={90} height={60} rx={6} fill={`${C.green}10`} stroke={C.green} strokeWidth={1}/>
    <Label x={135} y={138} text="D-FF" color={C.green} size={10}/>
    <Label x={135} y={152} text="(Edge ↑)" color={C.dim} size={9}/>
    <polyline points="93,158 103,148 113,158" fill="none" stroke={C.green} strokeWidth={1.5}/>
    <line x1={70} y1={40} x2={75} y2={40} stroke={wire(D)} strokeWidth={0} opacity={0}/>
    <line x1={73} y1={40} x2={73} y2={120} stroke={wire(D)} strokeWidth={wireSW(D)}/>
    <line x1={73} y1={120} x2={90} y2={120} stroke={wire(D)} strokeWidth={wireSW(D)}/>
    <line x1={70} y1={170} x2={70} y2={162} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <line x1={70} y1={162} x2={90} y2={162} stroke={wire(clk)} strokeWidth={wireSW(clk)}/>
    <line x1={180} y1={140} x2={255} y2={140} stroke={wire(edgeQ)} strokeWidth={wireSW(edgeQ)}/>
    <Label x={260} y={144} text="Q_ff" color={edgeQ?C.green:C.dim} anchor="start" bold/>
    <Label x={200} y={192} text="Latch=transparent when CLK=1  |  FF=captures on ↑ only" color={C.faint} size={8}/>
  </svg>;
}

// ══════════════════════════════════════════════════════════════════════════════
// SIMULATION VIEWS
// ══════════════════════════════════════════════════════════════════════════════

const DiagramBox = ({children,label}) => (
  <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px 10px 8px"}}>
    <div style={{fontSize:10,fontWeight:600,color:C.dim,textTransform:"uppercase",letterSpacing:".08em",marginBottom:10,paddingLeft:4}}>
      Circuit Diagram
      {label && <span style={{color:C.dim,fontWeight:400,marginLeft:6}}>— {label}</span>}
    </div>
    {children}
  </div>
);

// ── Adder ───────────────────────────────────────────────────────────────────
function AdderSim() {
  const [mode,setMode]=useState("half");
  const [a,setA]=useState(0),[b,setB]=useState(0),[cin,setCin]=useState(0);
  let sum,cout;
  if(mode==="half"){sum=a^b;cout=a&b;}
  else{sum=a^b^cin;cout=(a&b)|(b&cin)|(a&cin);}
  return <div className="fadeIn">
    <SectionTitle color={C.accent} tag="Combinational">Adder</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>Half Adder</strong> — adds 2 bits, no carry-in.
          <Eq>SUM = A ⊕ B</Eq><Eq>COUT = A · B</Eq>
          <strong style={{color:C.text}}>Full Adder</strong> — adds 3 bits (A, B, Carry-in).
          <Eq>SUM = A ⊕ B ⊕ Cin</Eq><Eq>COUT = AB + BCin + ACin</Eq>
          Chain N full adders → N-bit ripple carry adder.
        </TheoryBox>
        <div style={{marginTop:12,display:"flex",gap:8}}>
          {["half","full"].map(m=><button key={m} onClick={()=>setMode(m)} style={{padding:"6px 16px",borderRadius:7,border:`1px solid ${mode===m?C.accent:C.border}`,background:mode===m?C.accentLo:C.card,color:mode===m?C.accent:C.muted,fontSize:13,fontWeight:500}}>{m==="half"?"Half Adder":"Full Adder"}</button>)}
        </div>
      </Panel>
      <Panel>
        <Col gap={16}>
          <Row gap={14}>
            <Bit val={a} onClick={()=>setA(x=>x^1)} label="A"/>
            <Bit val={b} onClick={()=>setB(x=>x^1)} label="B"/>
            {mode==="full" && <Bit val={cin} onClick={()=>setCin(x=>x^1)} label="Cin"/>}
            <div style={{fontSize:18,color:C.dim}}>→</div>
            <BitOut val={sum} label="SUM" color={C.green}/>
            <BitOut val={cout} label="COUT" color={C.amber}/>
          </Row>
          <div style={{padding:10,background:C.surface,borderRadius:8,fontFamily:"'JetBrains Mono'",fontSize:12}}>
            <span style={{color:C.muted}}>{a}+{b}{mode==="full"?`+${cin}`:""} = </span>
            <span style={{color:C.green,fontWeight:700}}>COUT={cout} SUM={sum}</span>
            <span style={{color:C.dim}}> (={a+b+(mode==="full"?cin:0)})</span>
          </div>
        </Col>
      </Panel>
    </div>
    <DiagramBox label={mode==="half"?"Half Adder":"Full Adder"}>
      {mode==="half"
        ? <HalfAdderDiagram a={a} b={b} sum={sum} cout={cout}/>
        : <FullAdderDiagram a={a} b={b} cin={cin} sum={sum} cout={cout}/>}
    </DiagramBox>
    <Panel style={{marginTop:14}}>
      <div style={{fontSize:11,color:C.muted,marginBottom:8}}>Truth Table</div>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <THd headers={mode==="half"?["A","B","SUM","COUT"]:["A","B","Cin","SUM","COUT"]}/>
        <tbody>
          {(mode==="half"?[[0,0,0,0],[0,1,1,0],[1,0,1,0],[1,1,0,1]]:[[0,0,0,0,0],[0,0,1,1,0],[0,1,0,1,0],[0,1,1,0,1],[1,0,0,1,0],[1,0,1,0,1],[1,1,0,0,1],[1,1,1,1,1]])
            .map((row,i)=><TruthRow key={i} vals={row} outFrom={mode==="half"?2:3} highlight={mode==="half"?row[0]===a&&row[1]===b:row[0]===a&&row[1]===b&&row[2]===cin}/>)}
        </tbody>
      </table>
    </Panel>
  </div>;
}

// ── Subtractor ───────────────────────────────────────────────────────────────
function SubtractorSim() {
  const [a,setA]=useState(0),[b,setB]=useState(0);
  const diff=a^b, bout=(~a&b)&1;
  return <div className="fadeIn">
    <SectionTitle color={C.red} tag="Combinational">Subtractor</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>Half Subtractor</strong> — subtracts two 1-bit values.
          <Eq>DIFF = A ⊕ B</Eq><Eq>BORROW = A' · B</Eq>
          The borrow bit means we needed to borrow from the next higher bit. In practice, A−B = A + (B' + 1) using 2's complement so the same adder hardware is reused.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={16}>
          <Row gap={14}>
            <Bit val={a} onClick={()=>setA(x=>x^1)} label="A"/>
            <span style={{fontSize:16,color:C.red,fontWeight:700}}>−</span>
            <Bit val={b} onClick={()=>setB(x=>x^1)} label="B"/>
            <div style={{fontSize:18,color:C.dim}}>→</div>
            <BitOut val={diff} label="DIFF" color={C.green}/>
            <BitOut val={bout} label="BORROW" color={C.red}/>
          </Row>
          <div style={{padding:10,background:C.surface,borderRadius:8,fontFamily:"'JetBrains Mono'",fontSize:12}}>
            <span style={{color:C.muted}}>{a} − {b} = </span>
            <span style={{color:C.green,fontWeight:700}}>BORROW={bout} DIFF={diff}</span>
          </div>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="Half Subtractor">
      <SubtractorDiagram a={a} b={b} diff={diff} borrow={bout}/>
    </DiagramBox>
    <Panel style={{marginTop:14}}>
      <div style={{fontSize:11,color:C.muted,marginBottom:8}}>Truth Table</div>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <THd headers={["A","B","DIFF","BORROW"]}/>
        <tbody>{[[0,0,0,0],[0,1,1,1],[1,0,1,0],[1,1,0,0]].map((row,i)=><TruthRow key={i} vals={row} outFrom={2} highlight={row[0]===a&&row[1]===b}/>)}</tbody>
      </table>
    </Panel>
  </div>;
}

// ── Comparator ───────────────────────────────────────────────────────────────
function ComparatorSim() {
  const [a,setA]=useState(0),[b,setB]=useState(0);
  const gt=a>b?1:0, eq=a===b?1:0, lt=a<b?1:0;
  return <div className="fadeIn">
    <SectionTitle color={C.amber} tag="Combinational">Comparator</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>1-bit Magnitude Comparator</strong>:
          <Eq>A&gt;B = A · B'</Eq><Eq>A=B = XNOR(A,B) = (A⊕B)'</Eq><Eq>A&lt;B = A' · B</Eq>
          Multi-bit: compare MSB first, cascade down. IC 7485 is a standard 4-bit comparator chip.
        </TheoryBox>
        <div className="g2" style={{marginTop:12,display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {["A","B"].map((l,i)=><div key={l}>
            <div style={{fontSize:10,color:C.dim,marginBottom:4,fontFamily:"'JetBrains Mono'"}}>{l} = {i===0?a:b}</div>
            <input type="range" min={0} max={7} value={i===0?a:b} onChange={e=>(i===0?setA:setB)(Number(e.target.value))} style={{width:"100%",accentColor:C.accent}}/>
          </div>)}
        </div>
      </Panel>
      <Panel>
        <Col gap={14}>
          <div style={{display:"flex",gap:18,alignItems:"center",justifyContent:"center",fontSize:30,fontFamily:"'JetBrains Mono'",fontWeight:700}}>
            <span style={{color:C.accent}}>{a}</span><span style={{color:C.dim}}>vs</span><span style={{color:C.purple}}>{b}</span>
          </div>
          <Row gap={14} wrap>
            <BitOut val={gt} label="A > B" color={C.green} size={34}/>
            <BitOut val={eq} label="A = B" color={C.amber} size={34}/>
            <BitOut val={lt} label="A < B" color={C.red} size={34}/>
          </Row>
          <div style={{padding:10,background:C.surface,borderRadius:8,textAlign:"center",fontSize:18,fontWeight:700}}>
            <span style={{color:C.accent}}>{a}</span>
            <span style={{color:C.text,margin:"0 10px"}}>{gt?">":(eq?"=":"<")}</span>
            <span style={{color:C.purple}}>{b}</span>
          </div>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="4-bit Magnitude Comparator">
      <ComparatorDiagram bits={[0,1,2,3].map(i=>({a:(a>>i)&1, b:(b>>i)&1}))}/>
    </DiagramBox>
  </div>;
}

// ── Encoder ─────────────────────────────────────────────────────────────────
function EncoderSim() {
  const [active,setActive]=useState(0);
  const code={0:[0,0,0],1:[0,0,1],2:[0,1,0],3:[0,1,1],4:[1,0,0],5:[1,0,1],6:[1,1,0],7:[1,1,1]};
  const out=code[active];
  return <div className="fadeIn">
    <SectionTitle color={C.teal} tag="Combinational">Encoder</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>8-to-3 Encoder</strong> — converts 1-of-8 active input into a 3-bit binary code.
          <Eq>A2 = I4+I5+I6+I7</Eq><Eq>A1 = I2+I3+I6+I7</Eq><Eq>A0 = I1+I3+I5+I7</Eq>
          A <strong style={{color:C.text}}>Priority Encoder</strong> resolves multiple simultaneous inputs by selecting the highest-priority one. Used in CPU interrupt controllers.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={12}>
          <div className="g4" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7}}>
            {[0,1,2,3,4,5,6,7].map(i=><button key={i} onClick={()=>setActive(i)} style={{padding:"9px 0",borderRadius:7,border:`1.5px solid ${active===i?C.teal:C.border}`,background:active===i?C.tealLo:C.card,color:active===i?C.teal:C.dim,fontFamily:"'JetBrains Mono'",fontSize:13,fontWeight:700}}>I{i}</button>)}
          </div>
          <Row gap={14}>
            <span style={{fontSize:12,color:C.dim}}>I{active} →</span>
            {out.map((b,i)=><BitOut key={i} val={b} label={`A${2-i}`} color={C.teal}/>)}
            <span style={{fontFamily:"'JetBrains Mono'",fontSize:13,color:C.teal}}>= {active}</span>
          </Row>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="8-to-3 Encoder">
      <EncoderDiagram active={active} out={out}/>
    </DiagramBox>
  </div>;
}

// ── Decoder ─────────────────────────────────────────────────────────────────
function DecoderSim() {
  const [a,setA]=useState(0),[b,setB]=useState(0),[c,setC]=useState(0);
  const idx=a*4+b*2+c;
  return <div className="fadeIn">
    <SectionTitle color={C.purple} tag="Combinational">Decoder</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>3-to-8 Decoder</strong> — activates exactly one of 8 outputs for each 3-bit input combination.
          <Eq>O0 = A2'·A1'·A0' (minterm 0)</Eq><Eq>O1 = A2'·A1'·A0  (minterm 1)</Eq><Eq>O7 = A2·A1·A0   (minterm 7)</Eq>
          Used in memory address decoding, 7-segment displays. Add Enable pin → works as DEMUX.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          <Row gap={14}>
            <Bit val={a} onClick={()=>setA(x=>x^1)} label="A2"/>
            <Bit val={b} onClick={()=>setB(x=>x^1)} label="A1"/>
            <Bit val={c} onClick={()=>setC(x=>x^1)} label="A0"/>
            <div style={{fontSize:14,color:C.dim}}>→ O{idx}</div>
          </Row>
          <div className="g4" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6}}>
            {[0,1,2,3,4,5,6,7].map(i=><div key={i} style={{padding:"9px 0",borderRadius:7,textAlign:"center",border:`1.5px solid ${i===idx?C.purple:C.border}`,background:i===idx?C.purpleLo:C.card,color:i===idx?C.purple:C.dim,fontFamily:"'JetBrains Mono'",fontSize:12,fontWeight:700,boxShadow:i===idx?`0 0 10px ${C.purple}44`:"none"}}>O{i}</div>)}
          </div>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="3-to-8 Decoder">
      <DecoderDiagram a={a} b={b} c={c} idx={idx}/>
    </DiagramBox>
  </div>;
}

// ── MUX ─────────────────────────────────────────────────────────────────────
function MuxSim() {
  const [s1,setS1]=useState(0),[s0,setS0]=useState(0);
  const [inputs,setInputs]=useState([0,0,0,0]);
  const sel=s1*2+s0, out=inputs[sel];
  return <div className="fadeIn">
    <SectionTitle color={C.green} tag="Combinational">Multiplexer (MUX)</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>4-to-1 MUX</strong> — routes one of 4 inputs to output Y, chosen by 2 select bits.
          <Eq>Y = S1'S0'·I0 + S1'S0·I1 + S1S0'·I2 + S1S0·I3</Eq>
          Think of it as a <strong style={{color:C.text}}>controlled switch</strong>. A MUX can implement any Boolean function using a truth table. Used in data buses, ALUs, and FPGA routing.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {inputs.map((v,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",borderRadius:8,background:i===sel?`${C.green}12`:C.surface,border:`1px solid ${i===sel?C.green:C.border}`}}>
              <Bit val={v} onClick={()=>setInputs(p=>p.map((x,j)=>j===i?x^1:x))} label={`I${i}`} size={24}/>
              {i===sel && <span style={{fontSize:10,color:C.green,marginLeft:"auto"}}>SELECTED</span>}
            </div>)}
          </div>
          <Row gap={10}>
            <span style={{fontSize:12,color:C.dim}}>Select:</span>
            <Bit val={s1} onClick={()=>setS1(x=>x^1)} label="S1"/>
            <Bit val={s0} onClick={()=>setS0(x=>x^1)} label="S0"/>
            <div style={{fontSize:16,color:C.dim}}>→</div>
            <BitOut val={out} label="Y" color={C.green} size={34}/>
          </Row>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="4-to-1 MUX">
      <MuxDiagram inputs={inputs} s1={s1} s0={s0} out={out}/>
    </DiagramBox>
  </div>;
}

// ── DEMUX ────────────────────────────────────────────────────────────────────
function DemuxSim() {
  const [s1,setS1]=useState(0),[s0,setS0]=useState(0),[input,setInput]=useState(1);
  const sel=s1*2+s0;
  const outs=[0,1,2,3].map(i=>i===sel?input:0);
  return <div className="fadeIn">
    <SectionTitle color={C.amber} tag="Combinational">Demultiplexer (DEMUX)</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>1-to-4 DEMUX</strong> — routes input D to one of 4 outputs.
          <Eq>O0 = D·S1'·S0'</Eq><Eq>O1 = D·S1'·S0</Eq>
          <Eq>O2 = D·S1·S0'</Eq><Eq>O3 = D·S1·S0</Eq>
          Used for data distribution — one serial wire fans out at the destination into parallel lines.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          <Row gap={14}>
            <Bit val={input} onClick={()=>setInput(x=>x^1)} label="D (input)"/>
            <span style={{fontSize:12,color:C.dim}}>Select:</span>
            <Bit val={s1} onClick={()=>setS1(x=>x^1)} label="S1"/>
            <Bit val={s0} onClick={()=>setS0(x=>x^1)} label="S0"/>
          </Row>
          <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {outs.map((v,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:8,border:`1.5px solid ${i===sel?C.amber:C.border}`,background:i===sel?C.amberLo:C.surface}}>
              <BitOut val={v} label={`O${i}`} color={C.amber}/>
              {i===sel && <span style={{fontSize:10,color:C.amber}}>← ACTIVE</span>}
            </div>)}
          </div>
        </Col>
      </Panel>
    </div>
    <DiagramBox label="1-to-4 DEMUX">
      <DemuxDiagram input={input} s1={s1} s0={s0} outs={outs}/>
    </DiagramBox>
  </div>;
}

// ── SR Latch ─────────────────────────────────────────────────────────────────
function SRLatchSim() {
  const [Q,setQ]=useState(0),[Qb,setQb]=useState(1),[S,setS]=useState(0),[R,setR]=useState(0);
  const [history,setHistory]=useState([]);
  const [invalid,setInvalid]=useState(false);

  const applyInput=(s,r)=>{
    setInvalid(false); let nQ=Q,nQb=Qb;
    if(s&&!r){nQ=1;nQb=0;}
    else if(!s&&r){nQ=0;nQb=1;}
    else if(s&&r){setInvalid(true);nQ=1;nQb=1;}
    setQ(nQ);setQb(nQb);setHistory(h=>[...h.slice(-15),nQ]);setS(s);setR(r);
  };

  return <div className="fadeIn">
    <SectionTitle color={C.red} tag="Sequential">SR Latch</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>SR Latch</strong> is the simplest bistable memory element — stores 1 bit using two cross-coupled NOR (or NAND) gates.
          <div style={{overflowX:"auto",marginTop:8}}>
            <table style={{fontSize:12,fontFamily:"'JetBrains Mono'",borderCollapse:"collapse",width:"100%"}}>
              <THd headers={["S","R","Q","Q'","State"]}/>
              <tbody>
                {[["0","0","Q","Q'","Hold"],["0","1","0","1","Reset"],["1","0","1","0","Set"],["1","1","?","?","INVALID"]].map((r,i)=>(
                  <tr key={i} style={{background:i===3?C.redLo:"transparent"}}>{r.map((v,j)=><td key={j} style={{padding:"4px 10px",color:i===3?C.red:j>=2?C.green:C.text,textAlign:"center"}}>{v}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{marginTop:8,fontSize:12,color:C.red}}>⚠ S=R=1 is FORBIDDEN — both outputs forced to 1, undefined when released.</div>
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          {invalid && <div style={{padding:9,background:C.redLo,border:`1px solid ${C.red}`,borderRadius:7,fontSize:12,color:C.red,fontWeight:600}}>⚠ Invalid: S=R=1! Undefined behavior.</div>}
          <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {[["Set (S=1,R=0)",[1,0]],["Reset (S=0,R=1)",[0,1]],["Hold (S=0,R=0)",[0,0]],["INVALID (S=R=1)",[1,1]]].map(([lbl,[s,r]])=>(
              <button key={lbl} onClick={()=>applyInput(s,r)} style={{padding:"9px 4px",borderRadius:7,border:`1px solid ${s&&r?C.red:C.border}`,background:s&&r?C.redLo:C.surface,color:s&&r?C.red:C.text,fontSize:12,fontWeight:500,lineHeight:1.4}}>{lbl}</button>
            ))}
          </div>
          <Row gap={18}>
            <BitOut val={Q} label="Q" color={C.green} size={38}/>
            <BitOut val={Qb} label="Q'" color={C.red} size={38}/>
            <span style={{fontSize:13,color:C.muted}}>{Q&&!Qb?"→ SET state":!Q&&Qb?"→ RESET state":"→ Invalid"}</span>
          </Row>
          {history.length>1 && <><div style={{fontSize:10,color:C.dim}}>Q history</div><Waveform history={history} color={C.green}/></>}
        </Col>
      </Panel>
    </div>
    <DiagramBox label="NOR-NOR SR Latch">
      <SRDiagram S={S} R={R} Q={Q} Qb={Qb}/>
    </DiagramBox>
  </div>;
}

// ── D Flip-Flop ──────────────────────────────────────────────────────────────
function DFFSim() {
  const [D,setD]=useState(0),[Q,setQ]=useState(0),[clk,setClk]=useState(0);
  const [edge,setEdge]=useState("rising");
  const [clkH,setClkH]=useState([0]),[qH,setQH]=useState([0]);

  const clock=()=>{
    const nc=clk^1; setClk(nc); setClkH(h=>[...h.slice(-15),nc]);
    if((edge==="rising"&&nc===1)||(edge==="falling"&&nc===0)){setQ(D);setQH(h=>[...h.slice(-15),D]);}
    else setQH(h=>[...h.slice(-15),Q]);
  };

  return <div className="fadeIn">
    <SectionTitle color={C.accent} tag="Sequential">D Flip-Flop</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>D Flip-Flop</strong> (Data/Delay) — captures D on a clock edge, holds it until next edge.
          <Eq>Q(next) = D   (on clock edge)</Eq>
          No invalid state. Whatever D is, Q follows on the edge. Used everywhere — registers, pipeline stages, FSMs.
          <br/><br/>
          <strong style={{color:C.text}}>Edge-triggered</strong>: reacts only at the exact moment of transition, not while clock is high or low.
        </TheoryBox>
        <div style={{marginTop:10,display:"flex",gap:8}}>
          {["rising","falling"].map(e=><button key={e} onClick={()=>setEdge(e)} style={{padding:"5px 12px",borderRadius:6,border:`1px solid ${edge===e?C.accent:C.border}`,background:edge===e?C.accentLo:C.card,color:edge===e?C.accent:C.muted,fontSize:12}}>{e==="rising"?"↑ Rising":"↓ Falling"} edge</button>)}
        </div>
      </Panel>
      <Panel>
        <Col gap={14}>
          <Row gap={18}>
            <Bit val={D} onClick={()=>setD(x=>x^1)} label="D (data)"/>
            <button onClick={clock} style={{padding:"8px 18px",borderRadius:8,background:C.accentLo,border:`1.5px solid ${C.accent}`,color:C.accent,fontSize:13,fontWeight:600}}>CLK ⚡</button>
            <BitOut val={Q} label="Q" color={C.green} size={34}/>
            <BitOut val={Q^1} label="Q'" color={C.red} size={34}/>
          </Row>
          <div style={{padding:9,background:C.surface,borderRadius:8,fontSize:12,color:C.muted,fontFamily:"'JetBrains Mono'"}}>D={D} CLK={clk} Q={Q} edge={edge}</div>
          {clkH.length>1 && <Col gap={4}>
            {[["CLK",clkH,C.accent],["Q",qH,C.green]].map(([l,h,col])=><Row key={l} gap={10}><span style={{fontSize:10,color:C.dim,width:40,textAlign:"right",fontFamily:"'JetBrains Mono'"}}>{l}</span><Waveform history={h} color={col}/></Row>)}
          </Col>}
        </Col>
      </Panel>
    </div>
    <DiagramBox label="D Flip-Flop (edge-triggered)">
      <DFFDiagram D={D} clk={clk} Q={Q} Qb={Q^1}/>
    </DiagramBox>
  </div>;
}

// ── T Flip-Flop ──────────────────────────────────────────────────────────────
function TFFSim() {
  const [T,setT]=useState(1),[Q,setQ]=useState(0),[clk,setClk]=useState(0);
  const [clkH,setClkH]=useState([0]),[qH,setQH]=useState([0]);

  const clock=()=>{
    const nc=clk^1; setClk(nc); setClkH(h=>[...h.slice(-15),nc]);
    if(nc===1){const nQ=T?Q^1:Q; setQ(nQ); setQH(h=>[...h.slice(-15),nQ]);}
    else setQH(h=>[...h.slice(-15),Q]);
  };

  return <div className="fadeIn">
    <SectionTitle color={C.teal} tag="Sequential">T Flip-Flop</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>T (Toggle) Flip-Flop</strong> — toggles Q on each clock edge when T=1.
          <Eq>Q(next) = T ⊕ Q</Eq>
          T=1 → toggle, T=0 → hold. Tying T=1 permanently creates a <strong style={{color:C.text}}>frequency divider ÷2</strong>. Chain N T-FFs → count 0 to 2ⁿ−1.
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          <Row gap={18}>
            <Bit val={T} onClick={()=>setT(x=>x^1)} label="T (toggle)"/>
            <button onClick={clock} style={{padding:"8px 18px",borderRadius:8,background:C.tealLo,border:`1.5px solid ${C.teal}`,color:C.teal,fontSize:13,fontWeight:600}}>CLK ⚡</button>
            <BitOut val={Q} label="Q" color={C.green} size={34}/>
            <BitOut val={Q^1} label="Q'" color={C.red} size={34}/>
          </Row>
          <div style={{padding:9,background:C.surface,borderRadius:8,fontSize:12,color:T?C.teal:C.muted}}>{T?"T=1 → will TOGGLE on ↑ edge":"T=0 → will HOLD on ↑ edge"}</div>
          {clkH.length>1 && <Col gap={4}>
            {[["CLK",clkH,C.accent],["Q",qH,C.teal]].map(([l,h,col])=><Row key={l} gap={10}><span style={{fontSize:10,color:C.dim,width:40,textAlign:"right",fontFamily:"'JetBrains Mono'"}}>{l}</span><Waveform history={h} color={col}/></Row>)}
          </Col>}
        </Col>
      </Panel>
    </div>
    <DiagramBox label="T Flip-Flop">
      <TFFDiagram T={T} clk={clk} Q={Q} Qb={Q^1}/>
    </DiagramBox>
  </div>;
}

// ── JK Flip-Flop ─────────────────────────────────────────────────────────────
function JKFFSim() {
  const [J,setJ]=useState(0),[K,setK]=useState(0),[Q,setQ]=useState(0),[clk,setClk]=useState(0);
  const [clkH,setClkH]=useState([0]),[qH,setQH]=useState([0]);

  const clock=()=>{
    const nc=clk^1; setClk(nc); setClkH(h=>[...h.slice(-15),nc]);
    if(nc===1){
      let nQ=Q;
      if(!J&&!K) nQ=Q; else if(!J&&K) nQ=0; else if(J&&!K) nQ=1; else nQ=Q^1;
      setQ(nQ); setQH(h=>[...h.slice(-15),nQ]);
    } else setQH(h=>[...h.slice(-15),Q]);
  };
  const action=!J&&!K?"Hold":!J&&K?"Reset":J&&!K?"Set":"Toggle";

  return <div className="fadeIn">
    <SectionTitle color={C.purple} tag="Sequential">JK Flip-Flop</SectionTitle>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <TheoryBox>
          <strong style={{color:C.text}}>JK Flip-Flop</strong> — the most versatile FF. Extends SR by making J=K=1 a valid Toggle state (no forbidden combination).
          <div style={{overflowX:"auto",marginTop:8}}>
            <table style={{fontSize:12,fontFamily:"'JetBrains Mono'",borderCollapse:"collapse",width:"100%"}}>
              <THd headers={["J","K","Q(next)","Action"]}/>
              <tbody>
                {[["0","0","Q","Hold"],["0","1","0","Reset"],["1","0","1","Set"],["1","1","Q'","Toggle"]].map((r,i)=>(
                  <tr key={i}>{r.map((v,j)=><td key={j} style={{padding:"4px 10px",color:j===2?C.green:j===3?C.accent:C.text,textAlign:"center"}}>{v}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </TheoryBox>
      </Panel>
      <Panel>
        <Col gap={14}>
          <Row gap={16}>
            <Bit val={J} onClick={()=>setJ(x=>x^1)} label="J"/>
            <Bit val={K} onClick={()=>setK(x=>x^1)} label="K"/>
            <button onClick={clock} style={{padding:"8px 18px",borderRadius:8,background:C.purpleLo,border:`1.5px solid ${C.purple}`,color:C.purple,fontSize:13,fontWeight:600}}>CLK ⚡</button>
            <BitOut val={Q} label="Q" color={C.green} size={34}/>
            <BitOut val={Q^1} label="Q'" color={C.red} size={34}/>
          </Row>
          <div style={{padding:9,background:C.surface,borderRadius:8,fontSize:13,color:C.purple,fontWeight:600}}>J={J}, K={K} → <span style={{color:C.text}}>{action}</span></div>
          {clkH.length>1 && <Col gap={4}>
            {[["CLK",clkH,C.accent],["Q",qH,C.purple]].map(([l,h,col])=><Row key={l} gap={10}><span style={{fontSize:10,color:C.dim,width:40,textAlign:"right",fontFamily:"'JetBrains Mono'"}}>{l}</span><Waveform history={h} color={col}/></Row>)}
          </Col>}
        </Col>
      </Panel>
    </div>
    <DiagramBox label="JK Flip-Flop">
      <JKFFDiagram J={J} K={K} clk={clk} Q={Q} Qb={Q^1}/>
    </DiagramBox>
  </div>;
}

// ── Clocking ─────────────────────────────────────────────────────────────────
function ClockingSim() {
  const [clk,setClk]=useState(0),[D,setD]=useState(0);
  const [levelQ,setLevelQ]=useState(0),[edgeQ,setEdgeQ]=useState(0);
  const [clkH,setClkH]=useState([0]),[levelH,setLevelH]=useState([0]),[edgeH,setEdgeH]=useState([0]);
  const prevClk=useRef(0);

  const pulse=()=>{
    const nc=clk^1; setClk(nc); setClkH(h=>[...h.slice(-15),nc]);
    if(nc===1){setLevelQ(D);setLevelH(h=>[...h.slice(-15),D]);}
    else setLevelH(h=>[...h.slice(-15),levelQ]);
    if(nc===1&&prevClk.current===0){setEdgeQ(D);setEdgeH(h=>[...h.slice(-15),D]);}
    else setEdgeH(h=>[...h.slice(-15),edgeQ]);
    prevClk.current=nc;
  };

  return <div className="fadeIn">
    <SectionTitle color={C.amber} tag="Sequential">Clocking & Edge-Triggered</SectionTitle>
    <Panel style={{marginBottom:14}}>
      <TheoryBox>
        <strong style={{color:C.text}}>Level-sensitive (Latch)</strong>: transparent — follows D continuously while CLK=1.<br/>
        <strong style={{color:C.text}}>Edge-triggered (Flip-Flop)</strong>: samples D only at the exact ↑ (or ↓) moment of the clock. Ignores D otherwise.<br/><br/>
        Why edge-triggered? All FFs in a synchronous system update simultaneously on one edge → no timing races. Clock frequency is limited by the critical path:
        <Eq>f_max = 1 / (t_setup + t_clk→Q + t_propagation)</Eq>
      </TheoryBox>
    </Panel>
    <div className="g2" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <Panel>
        <Col gap={14}>
          <Row gap={14}>
            <Bit val={D} onClick={()=>setD(x=>x^1)} label="D"/>
            <button onClick={pulse} style={{padding:"8px 18px",borderRadius:8,background:C.amberLo,border:`1.5px solid ${C.amber}`,color:C.amber,fontSize:13,fontWeight:600}}>CLK ⚡</button>
          </Row>
          <Row gap={18}>
            <div><div style={{fontSize:11,color:C.muted,marginBottom:6}}>Latch (level)</div><BitOut val={levelQ} label="Q_latch" color={C.teal} size={34}/></div>
            <div><div style={{fontSize:11,color:C.muted,marginBottom:6}}>FF (↑ edge)</div><BitOut val={edgeQ} label="Q_ff" color={C.green} size={34}/></div>
          </Row>
          {clkH.length>1 && <Col gap={4}>
            {[["CLK",clkH,C.accent],["Q(latch)",levelH,C.teal],["Q(ff)",edgeH,C.green]].map(([l,h,col])=><Row key={l} gap={6}><span style={{fontSize:9,color:C.dim,width:58,textAlign:"right",fontFamily:"'JetBrains Mono'"}}>{l}</span><Waveform history={h} color={col}/></Row>)}
            <div style={{fontSize:11,color:C.muted,marginTop:4,paddingLeft:64}}>Latch follows D when CLK=1. FF only captures on ↑.</div>
          </Col>}
        </Col>
      </Panel>
      <DiagramBox label="Latch vs Edge-FF">
        <ClockingDiagram D={D} clk={clk} levelQ={levelQ} edgeQ={edgeQ}/>
      </DiagramBox>
    </div>
  </div>;
}

// ══════════════════════════════════════════════════════════════════════════════
// APP SHELL
// ══════════════════════════════════════════════════════════════════════════════
const TOPICS=[
  {id:"adder",    label:"Adder",       section:"comb", color:C.accent,  Component:AdderSim},
  {id:"sub",      label:"Subtractor",  section:"comb", color:C.red,     Component:SubtractorSim},
  {id:"comp",     label:"Comparator",  section:"comb", color:C.amber,   Component:ComparatorSim},
  {id:"enc",      label:"Encoder",     section:"comb", color:C.teal,    Component:EncoderSim},
  {id:"dec",      label:"Decoder",     section:"comb", color:C.purple,  Component:DecoderSim},
  {id:"mux",      label:"MUX",         section:"comb", color:C.green,   Component:MuxSim},
  {id:"demux",    label:"DEMUX",       section:"comb", color:C.amber,   Component:DemuxSim},
  {id:"sr",       label:"SR Latch",    section:"seq",  color:C.red,     Component:SRLatchSim},
  {id:"dff",      label:"D Flip-Flop", section:"seq",  color:C.accent,  Component:DFFSim},
  {id:"tff",      label:"T Flip-Flop", section:"seq",  color:C.teal,    Component:TFFSim},
  {id:"jkff",     label:"JK Flip-Flop",section:"seq",  color:C.purple,  Component:JKFFSim},
  {id:"clk",      label:"Clocking",    section:"seq",  color:C.amber,   Component:ClockingSim},
];
const SECTIONS=[{id:"comb",label:"Combinational",color:C.accent},{id:"seq",label:"Sequential",color:C.purple}];

export default function App() {
  const [active,setActive]=useState("adder");const [menuOpen,setMenuOpen]=useState(false);
  const topic=TOPICS.find(t=>t.id===active);
  const {Component}=topic;
  return (
    <div style={{background:C.bg,minHeight:"100vh",display:"flex"}}>
      <style>{gCSS}</style>
      <aside className={"sidebar"+(menuOpen?" open":"")} style={{width:220,background:C.surface,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",position:"sticky",top:0,height:"100vh",flexShrink:0}}>
        <div className="sh" style={{padding:"18px 16px 14px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:34,height:34,borderRadius:9,background:C.accentLo,border:`1.5px solid ${C.accent}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>⚡</div>
              <div className="st">
                <div style={{fontSize:13,fontWeight:600,color:C.text}}>Digital Logic</div>
                <div style={{fontSize:10,color:C.dim,fontFamily:"'JetBrains Mono'"}}>Interactive Lab</div>
              </div>
            </div>
            <button className="sclose" onClick={()=>setMenuOpen(false)} style={{width:28,height:28,borderRadius:6,border:`1px solid ${C.border}`,background:C.card,color:C.muted,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .15s"}}>✕</button>
          </div>
        </div>
        <nav style={{flex:1,overflowY:"auto",padding:"12px 10px"}}>
          {SECTIONS.map(sec=>(
            <div key={sec.id} style={{marginBottom:18}}>
              <div style={{fontSize:10,fontWeight:600,color:sec.color,textTransform:"uppercase",letterSpacing:".1em",padding:"0 8px",marginBottom:6,display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:12,height:1.5,background:sec.color,borderRadius:1}}/>{sec.label}
              </div>
              {TOPICS.filter(t=>t.section===sec.id).map(t=>(
                <button key={t.id} onClick={()=>{setActive(t.id);setMenuOpen(false)}} style={{width:"100%",textAlign:"left",padding:"8px 12px",borderRadius:8,marginBottom:2,border:`1px solid ${active===t.id?t.color+"55":"transparent"}`,background:active===t.id?t.color+"14":"transparent",color:active===t.id?t.color:C.muted,fontSize:13,fontWeight:active===t.id?600:400,transition:"all .15s",cursor:"pointer",display:"flex",alignItems:"center",gap:8}}>
                  {active===t.id && <div style={{width:3,height:14,background:t.color,borderRadius:2,flexShrink:0}}/>}
                  {t.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="sf" style={{padding:"12px 16px",borderTop:`1px solid ${C.border}`,fontSize:10,color:C.dim}}>Click bits to toggle • ⚡ to clock</div>
      </aside>
      {menuOpen && <div className="backdrop show" onClick={()=>setMenuOpen(false)}/>}
      <button className="menu-btn" onClick={()=>setMenuOpen(x=>!x)}>{menuOpen?"✕":"☰"}</button>
      <main className="main" style={{flex:1,overflowY:"auto",padding:26,maxWidth:980}}>
        <Component key={active}/>
      </main>
    </div>
  );
}
