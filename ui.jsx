/* ============================================================
   ui.jsx — shared primitives (badges, modal, inputs, icons)
   ============================================================ */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

/* ---------- tone → colors ---------- */
const TONE = {
  blue:  { fg:"#2f6bff", bg:"var(--ac-dim)",   line:"var(--ac-line)" },
  green: { fg:"#0f9d63", bg:"var(--green-bg)",  line:"rgba(31,191,122,.32)" },
  teal:  { fg:"#0c968f", bg:"var(--teal-bg)",   line:"rgba(16,181,173,.32)" },
  amber: { fg:"#b9810f", bg:"var(--amber-bg)",  line:"rgba(240,169,42,.34)" },
  orange:{ fg:"#e0671c", bg:"var(--orange-bg)", line:"rgba(255,140,59,.34)" },
  violet:{ fg:"#7549e0", bg:"var(--violet-bg)", line:"rgba(139,92,246,.32)" },
  red:   { fg:"#e0464c", bg:"var(--red-bg)",    line:"rgba(240,86,92,.32)" },
  slate: { fg:"#67707e", bg:"var(--slate-bg)",  line:"rgba(107,116,128,.28)" },
};
function tone(t){ return TONE[t] || TONE.slate; }

/* ---------- icons (minimal geometric line set) ---------- */
function Icon({ name, size=18, stroke=1.6, style }){
  const p = { width:size, height:size, viewBox:"0 0 24 24", fill:"none",
    stroke:"currentColor", strokeWidth:stroke, strokeLinecap:"round", strokeLinejoin:"round", style };
  switch(name){
    case "dashboard": return <svg {...p}><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>;
    case "campaign": return <svg {...p}><path d="M3 11v2a1 1 0 0 0 1 1h2l9 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M18 8a4 4 0 0 1 0 8"/></svg>;
    case "people": return <svg {...p}><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M17 6.5a3 3 0 0 1 0 6"/><path d="M16.5 14.5a5.5 5.5 0 0 1 4 4.5"/></svg>;
    case "search": return <svg {...p}><circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.2-3.2"/></svg>;
    case "plus": return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case "close": return <svg {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>;
    case "chevron": return <svg {...p}><path d="m9 6 6 6-6 6"/></svg>;
    case "chevdown": return <svg {...p}><path d="m6 9 6 6 6-6"/></svg>;
    case "back": return <svg {...p}><path d="m15 6-6 6 6 6"/></svg>;
    case "edit": return <svg {...p}><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg>;
    case "trash": return <svg {...p}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-9 0 1 13h8l1-13"/></svg>;
    case "link": return <svg {...p}><path d="M9 15 15 9"/><path d="M11 7.5 13 5.5a3.5 3.5 0 0 1 5 5l-2 2"/><path d="M13 16.5 11 18.5a3.5 3.5 0 0 1-5-5l2-2"/></svg>;
    case "table": return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="1.6"/><path d="M3 9h18M3 14.5h18M9 4v16"/></svg>;
    case "board": return <svg {...p}><rect x="3" y="4" width="5" height="16" rx="1.4"/><rect x="9.5" y="4" width="5" height="11" rx="1.4"/><rect x="16" y="4" width="5" height="14" rx="1.4"/></svg>;
    case "phone": return <svg {...p}><path d="M5 4h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>;
    case "filter": return <svg {...p}><path d="M3 5h18l-7 8v5l-4 2v-7L3 5Z"/></svg>;
    case "check": return <svg {...p}><path d="m5 12 5 5 9-11"/></svg>;
    case "dots": return <svg {...p}><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>;
    case "reset": return <svg {...p}><path d="M4 4v5h5"/><path d="M4 9a8 8 0 1 1-1.5 5"/></svg>;
    case "external": return <svg {...p}><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>;
    case "calendar": return <svg {...p}><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg>;
    case "wallet": return <svg {...p}><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/></svg>;
    default: return null;
  }
}

/* ---------- avatar ---------- */
const AV_COLORS = ["#5b8cff","#46b97e","#e0a83a","#9b7cf0","#e88a4c","#3fb3b0","#e06363","#6b8fd6"];
function avatarColor(name){ let h=0; for(let i=0;i<name.length;i++) h=(h*31+name.charCodeAt(i))>>>0; return AV_COLORS[h%AV_COLORS.length]; }
function Avatar({ name, size=30 }){
  const c = avatarColor(name||"?");
  const initial = (name||"?").trim().replace(/^(น้อง|พี่)/,"").charAt(0) || "?";
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", flex:"0 0 auto",
      background:c+"22", color:c, border:"1px solid "+c+"44",
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size*0.42, fontWeight:600 }}>{initial}</div>
  );
}

/* ---------- badge ---------- */
function Badge({ tone:t="slate", children, dot=true, size="md" }){
  const c = tone(t);
  const pad = size==="sm" ? "1px 8px" : "3px 10px";
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:6, padding:pad,
      borderRadius:999, background:c.bg, color:c.fg, border:"1px solid "+c.line,
      fontSize:12, fontWeight:500, whiteSpace:"nowrap", lineHeight:1.4 }}>
      {dot && <span style={{ width:6, height:6, borderRadius:"50%", background:"currentColor", flex:"0 0 auto" }}/>}
      {children}
    </span>
  );
}
function StageBadge({ stage, size }){ const s=STAGE[stage]; return <Badge tone={s.tone} size={size}>{s.th}</Badge>; }
function InfStatusBadge({ status, size }){ const s=INF_STATUS[status]; return <Badge tone={s.tone} size={size}>{s.th}</Badge>; }
function CmpStatusBadge({ status, size }){ const s=CMP_STATUS[status]; return <Badge tone={s.tone} size={size}>{s.th}</Badge>; }

/* ---------- buttons ---------- */
function Button({ variant="default", icon, children, style, size="md", ...rest }){
  const base = {
    display:"inline-flex", alignItems:"center", justifyContent:"center", gap:7,
    height: size==="sm"?30:36, padding: size==="sm"?"0 11px":"0 14px",
    borderRadius:8, fontWeight:500, fontSize: size==="sm"?13:14, whiteSpace:"nowrap",
    transition:"background .14s, border-color .14s, color .14s, transform .05s", ...style,
  };
  const v = {
    primary:{ background:"var(--ac)", color:"#fff", fontWeight:600 },
    default:{ background:"var(--panel-2)", color:"var(--tx)", border:"1px solid var(--border)" },
    ghost:{ background:"transparent", color:"var(--tx-2)" },
    danger:{ background:"var(--red-bg)", color:"#ef9a9a", border:"1px solid rgba(224,99,99,.4)" },
  }[variant];
  const ref = useRef();
  return (
    <button ref={ref} style={{ ...base, ...v }} {...rest}
      onMouseEnter={e=>{ if(variant==="primary") e.currentTarget.style.background="var(--ac-hi)";
        else if(variant==="ghost") e.currentTarget.style.background="var(--hover)";
        else if(variant==="default") e.currentTarget.style.borderColor="#39424f";
        else e.currentTarget.style.background="rgba(224,99,99,.2)"; }}
      onMouseLeave={e=>{ e.currentTarget.style.background=v.background; if(v.border) e.currentTarget.style.borderColor=v.border.split(" ").pop(); }}>
      {icon && <Icon name={icon} size={size==="sm"?15:16}/>}
      {children}
    </button>
  );
}

/* ---------- inputs ---------- */
const inputStyle = {
  width:"100%", height:38, padding:"0 12px", borderRadius:8,
  background:"var(--bg-2)", border:"1px solid var(--border)", color:"var(--tx)",
  outline:"none", transition:"border-color .14s, box-shadow .14s",
};
function focusable(setFocus){
  return {
    onFocus:e=>{ e.target.style.borderColor="var(--ac)"; e.target.style.boxShadow="0 0 0 3px var(--ac-dim)"; },
    onBlur:e=>{ e.target.style.borderColor="var(--border)"; e.target.style.boxShadow="none"; },
  };
}
function Field({ label, children, hint, required }){
  return (
    <label style={{ display:"flex", flexDirection:"column", gap:6 }}>
      {label && <span style={{ fontSize:12.5, color:"var(--tx-2)", fontWeight:500 }}>{label}{required && <span style={{color:"var(--ac)"}}> *</span>}</span>}
      {children}
      {hint && <span style={{ fontSize:11.5, color:"var(--tx-3)" }}>{hint}</span>}
    </label>
  );
}
function TextInput(props){ return <input {...props} style={{ ...inputStyle, ...props.style }} {...focusable()} />; }
function TextArea(props){ return <textarea {...props} style={{ ...inputStyle, height:"auto", padding:"10px 12px", lineHeight:1.55, resize:"vertical", fontFamily:"var(--sans)", ...props.style }} {...focusable()} />; }
function NumberInput(props){ return <input type="number" {...props} style={{ ...inputStyle, fontFamily:"var(--mono)", ...props.style }} {...focusable()} />; }

function Select({ value, onChange, options, style, placeholder }){
  return (
    <div style={{ position:"relative", ...style }}>
      <select value={value} onChange={onChange}
        style={{ ...inputStyle, appearance:"none", paddingRight:32, cursor:"pointer" }}
        {...focusable()}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map(o=> <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)", pointerEvents:"none", color:"var(--tx-3)" }}>
        <Icon name="chevdown" size={16}/>
      </span>
    </div>
  );
}

function SearchInput({ value, onChange, placeholder="ค้นหา...", style }){
  return (
    <div style={{ position:"relative", ...style }}>
      <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"var(--tx-3)", pointerEvents:"none" }}>
        <Icon name="search" size={16}/>
      </span>
      <input value={value} onChange={onChange} placeholder={placeholder}
        style={{ ...inputStyle, height:36, paddingLeft:34 }} {...focusable()} />
    </div>
  );
}

/* ---------- modal ---------- */
function Modal({ open, onClose, title, subtitle, children, footer, width=560 }){
  useEffect(()=>{
    if(!open) return;
    const h = e=>{ if(e.key==="Escape") onClose(); };
    window.addEventListener("keydown", h);
    return ()=>window.removeEventListener("keydown", h);
  },[open,onClose]);
  if(!open) return null;
  return (
    <div onMouseDown={onClose} style={{ position:"fixed", inset:0, zIndex:100,
      background:"rgba(6,8,12,.66)", backdropFilter:"blur(3px)",
      display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"7vh 20px 40px", overflowY:"auto" }}>
      <div className="pop-in" onMouseDown={e=>e.stopPropagation()} style={{ width:"100%", maxWidth:width,
        background:"var(--panel)", border:"1px solid var(--border)", borderRadius:14, boxShadow:"var(--shadow-lg)" }}>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:16, padding:"18px 22px", borderBottom:"1px solid var(--border-soft)" }}>
          <div>
            <h3 style={{ fontSize:16.5, fontWeight:600 }}>{title}</h3>
            {subtitle && <p style={{ fontSize:13, color:"var(--tx-3)", marginTop:3 }}>{subtitle}</p>}
          </div>
          <button onClick={onClose} style={{ color:"var(--tx-3)", padding:4, borderRadius:7, marginTop:-2 }}
            onMouseEnter={e=>{e.currentTarget.style.background="var(--hover)";e.currentTarget.style.color="var(--tx)";}}
            onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="var(--tx-3)";}}>
            <Icon name="close" size={20}/>
          </button>
        </div>
        <div style={{ padding:"20px 22px" }}>{children}</div>
        {footer && <div style={{ display:"flex", justifyContent:"flex-end", gap:10, padding:"15px 22px", borderTop:"1px solid var(--border-soft)" }}>{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- small bits ---------- */
function Empty({ icon="search", title, sub }){
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10, padding:"56px 20px", color:"var(--tx-3)" }}>
      <div style={{ width:46, height:46, borderRadius:12, background:"var(--panel-2)", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--tx-faint)" }}>
        <Icon name={icon} size={22}/>
      </div>
      <div style={{ fontSize:14.5, fontWeight:500, color:"var(--tx-2)" }}>{title}</div>
      {sub && <div style={{ fontSize:13 }}>{sub}</div>}
    </div>
  );
}

/* simple confirm */
function ConfirmDialog({ open, title, message, confirmLabel="ลบ", onConfirm, onCancel }){
  return (
    <Modal open={open} onClose={onCancel} title={title} width={420}
      footer={<>
        <Button variant="ghost" onClick={onCancel}>ยกเลิก</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </>}>
      <p style={{ color:"var(--tx-2)", lineHeight:1.6 }}>{message}</p>
    </Modal>
  );
}

Object.assign(window, {
  Icon, Avatar, avatarColor, Badge, StageBadge, InfStatusBadge, CmpStatusBadge,
  Button, Field, TextInput, TextArea, NumberInput, Select, SearchInput, Modal, Empty, ConfirmDialog,
  tone, inputStyle,
});
