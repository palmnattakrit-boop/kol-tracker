/* ============================================================
   campaign_detail.jsx — detail view: table / kanban, clips, members
   ============================================================ */

/* ---- inline stage picker ---- */
function StagePicker({ value, onChange }){
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({top:0, left:0});
  const ref = useRef();
  const btnRef = useRef();
  useEffect(()=>{
    if(!open || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 5, left: rect.left - 50 });
    const h = e=>{ if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return ()=>document.removeEventListener("mousedown", h);
  },[open]);
  const s = STAGE[value]; const c = tone(s.tone);
  return (
    <div ref={ref} style={{ position:"relative" }} onClick={e=>e.stopPropagation()}>
      <button ref={btnRef} onClick={()=>setOpen(o=>!o)} style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"3px 9px 3px 10px",
        borderRadius:999, background:c.bg, color:c.fg, border:"1px solid "+c.line, fontSize:12, fontWeight:500 }}>
        <span style={{ width:6, height:6, borderRadius:"50%", background:"currentColor" }}/>
        {s.th}
        <Icon name="chevdown" size={13} style={{ opacity:.7 }}/>
      </button>
      {open && (
        <div className="pop-in" style={{ position:"fixed", top:pos.top, left:pos.left, zIndex:9999, minWidth:158,
          background:"var(--panel)", border:"1px solid var(--border)", borderRadius:10, boxShadow:"var(--shadow-lg)", padding:5 }}>
          {STAGE_ORDER.map(k=>{ const st=STAGE[k]; const cc=tone(st.tone); const sel=k===value; return (
            <button key={k} onClick={()=>{ onChange(k); setOpen(false); }}
              style={{ width:"100%", display:"flex", alignItems:"center", gap:9, padding:"7px 9px", borderRadius:7, fontSize:13,
                color:"var(--tx)", background: sel?"var(--hover)":"transparent" }}
              onMouseEnter={e=>e.currentTarget.style.background="var(--hover)"} onMouseLeave={e=>e.currentTarget.style.background=sel?"var(--hover)":"transparent"}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:cc.fg }}/>
              <span style={{ flex:1, textAlign:"left" }}>{st.th}</span>
              {sel && <Icon name="check" size={14} style={{ color:"var(--ac)" }}/>}
            </button>
          );})}
        </div>
      )}
    </div>
  );
}

/* ---- clip cell + editor ---- */
function ClipCell({ member, onEdit }){
  const links = member.clip||{};
  const has = links.tiktok||links.facebook||links.instagram;
  if(member.stage!=="posted" && !has){
    return <span style={{ color:"var(--tx-faint)", fontSize:12.5 }}>—</span>;
  }
  return (
    <div style={{ display:"flex", alignItems:"center", gap:6 }}>
      {has ? (
        <div style={{ display:"flex", gap:5 }}>
          {links.tiktok && <ClipChip label="TikTok" url={links.tiktok}/>}
          {links.facebook && <ClipChip label="FB" url={links.facebook}/>}
          {links.instagram && <ClipChip label="IG" url={links.instagram}/>}
        </div>
      ) : <span style={{ fontSize:12.5, color:"var(--amber)" }}>ยังไม่ใส่ลิงก์</span>}
      <button onClick={e=>{e.stopPropagation();onEdit();}} style={{ width:24, height:24, borderRadius:6, color:"var(--tx-3)", display:"flex", alignItems:"center", justifyContent:"center" }}
        onMouseEnter={e=>{e.currentTarget.style.background="var(--hover)";e.currentTarget.style.color="var(--tx)";}} onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="var(--tx-3)";}}>
        <Icon name="edit" size={13}/>
      </button>
    </div>
  );
}
function ClipChip({ label, url }){
  return (
    <a href={"https://"+url.replace(/^https?:\/\//,"")} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}
      style={{ display:"inline-flex", alignItems:"center", gap:4, padding:"2px 8px", borderRadius:6, background:"var(--ac-dim)", color:"var(--ac)", border:"1px solid var(--ac-line)", fontSize:11.5, fontWeight:500 }}>
      <Icon name="external" size={11}/>{label}
    </a>
  );
}
function ClipEditor({ member, inf, onSave, onClose }){
  const [c, setC] = useState(member.clip||{ tiktok:"", facebook:"", instagram:"" });
  const set=(k,v)=>setC(p=>({...p,[k]:v}));
  return (
    <Modal open={true} onClose={onClose} width={500}
      title="ลิงก์คลิป" subtitle={inf?inf.name:""}
      footer={<><Button variant="ghost" onClick={onClose}>ยกเลิก</Button><Button variant="primary" onClick={()=>onSave({ tiktok:c.tiktok?.trim()||"", facebook:c.facebook?.trim()||"", instagram:c.instagram?.trim()||"" })}>บันทึกลิงก์</Button></>}>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <Field label="TikTok Video URL"><TextInput value={c.tiktok||""} onChange={e=>set("tiktok",e.target.value)} placeholder="tiktok.com/@user/video/..."/></Field>
        <Field label="Facebook Video URL"><TextInput value={c.facebook||""} onChange={e=>set("facebook",e.target.value)} placeholder="facebook.com/.../videos/..."/></Field>
        <Field label="Instagram Reel URL"><TextInput value={c.instagram||""} onChange={e=>set("instagram",e.target.value)} placeholder="instagram.com/reel/..."/></Field>
      </div>
    </Modal>
  );
}

/* ---- add member modal ---- */
function AddMemberModal({ campaign, influencers, groups, onAdd, onClose }){
  const [q, setQ] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [budgets, setBudgets] = useState({});
  const [sel, setSel] = useState(()=>new Set());
  const existing = new Set(campaign.members.map(m=>m.influencerId));
  const list = useMemo(()=>{
    const term=q.trim().toLowerCase();
    let filtered = influencers.filter(f=>!existing.has(f.id) && f.status!=="blacklist")
      .filter(f=> !term || (f.name+f.category).toLowerCase().includes(term)||catOf(f.category).th.includes(term));
    if(groupFilter) filtered = filtered.filter(f=> (f.groups||[]).includes(groupFilter));
    return filtered.sort((a,b)=>b.followers-a.followers);
  },[influencers, q, groupFilter]);
  const toggle=id=>setSel(s=>{ const n=new Set(s); n.has(id)?n.delete(id):n.add(id); return n; });
  const handleAdd=()=>{
    const data = [...sel].map(id=>({ influencerId:id, budget:Number(budgets[id])||0 }));
    onAdd(data);
    onClose();
  };
  return (
    <Modal open={true} onClose={onClose} width={560}
      title="เพิ่ม Influencer เข้าแคมเปญ" subtitle={`เลือกจากฐานข้อมูล · ${campaign.name}`}
      footer={<><Button variant="ghost" onClick={onClose}>ยกเลิก</Button>
        <Button variant="primary" disabled={!sel.size} style={!sel.size?{opacity:.5,cursor:"not-allowed"}:{}}
          onClick={handleAdd}>เพิ่ม {sel.size?`(${sel.size})`:""}</Button></>}>
      <div style={{ display:"flex", gap:10, marginBottom:12 }}>
        <div style={{ flex:1 }}>
          <SearchInput value={q} onChange={e=>setQ(e.target.value)} placeholder="ค้นหาชื่อหรือหมวดหมู่..."/>
        </div>
        {groups && groups.length > 0 && (
          <select value={groupFilter} onChange={e=>setGroupFilter(e.target.value)}
            style={{ flex:"0 0 140px", padding:"0 10px", borderRadius:8, background:"var(--bg-2)", border:"1px solid var(--border)", color:"var(--tx)", outline:"none", cursor:"pointer", fontSize:13 }}>
            <option value="">ทั้งหมด</option>
            {groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        )}
      </div>
      <div style={{ maxHeight:360, overflowY:"auto", display:"flex", flexDirection:"column", gap:6, margin:"0 -4px", padding:"0 4px" }}>
        {list.map(f=>{ const on=sel.has(f.id); return (
          <div key={f.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 11px", borderRadius:9,
            background: on?"var(--ac-dim)":"var(--bg-2)", border:"1px solid "+(on?"var(--ac-line)":"var(--border-soft)"), transition:"background .12s, border-color .12s" }}>
            <button onClick={()=>toggle(f.id)} style={{ display:"flex", alignItems:"center", gap:11, flex:1, background:"none", border:"none", cursor:"pointer", textAlign:"left" }}>
              <span style={{ width:18, height:18, borderRadius:5, border:"1.5px solid "+(on?"var(--ac)":"var(--tx-faint)"), background:on?"var(--ac)":"transparent",
                display:"flex", alignItems:"center", justifyContent:"center", flex:"0 0 auto", color:"#fff" }}>{on&&<Icon name="check" size={13} stroke={2.4}/>}</span>
              <Avatar name={f.name} size={30}/>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13.5, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{f.name}</div>
                <div style={{ fontSize:12, color:"var(--tx-3)" }}>{catOf(f.category).th} · {fmtFollowers(f.followers)} · {fmtBaht(f.rate)}</div>
              </div>
              <InfStatusBadge status={f.status} size="sm"/>
            </button>
            {on && (
              <input type="number" value={budgets[f.id]||""} onChange={e=>setBudgets(b=>({...b,[f.id]:e.target.value}))}
                placeholder="งบ" style={{ width:70, padding:"4px 8px", borderRadius:6, border:"1px solid var(--border)", fontSize:12, textAlign:"right" }}/>
            )}
          </div>
        );})}
        {!list.length && <Empty title="ไม่มี Influencer ให้เพิ่ม" sub="ทุกคนถูกเพิ่มแล้ว หรือลองค้นหาใหม่"/>}
      </div>
    </Modal>
  );
}

/* ---- KANBAN ---- */
function KanbanCard({ member, inf, onStage, onClip, onRemove, dragHandlers }){
  if(!inf) return null;
  return (
    <div draggable {...dragHandlers}
      style={{ background:"var(--panel)", border:"1px solid var(--border)", borderRadius:10, padding:"11px 12px", cursor:"grab",
        display:"flex", flexDirection:"column", gap:9, boxShadow:"var(--shadow)" }}>
      <div style={{ display:"flex", alignItems:"center", gap:9 }}>
        <Avatar name={inf.name} size={28}/>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:13, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{inf.name}</div>
          <div className="num" style={{ fontSize:11.5, color:"var(--tx-3)" }}>{fmtFollowers(inf.followers)} · {fmtBaht(member.rate)}</div>
        </div>
        <IconBtn icon="trash" danger onClick={onRemove}/>
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
        <Badge tone="slate" dot={false} size="sm">{catOf(inf.category).th}</Badge>
        {(member.stage==="posted" || member.clip&&(member.clip.tiktok||member.clip.facebook||member.clip.instagram))
          ? <ClipCell member={member} onEdit={onClip}/>
          : <button onClick={onClip} style={{ fontSize:11.5, color:"var(--tx-3)" }} onMouseEnter={e=>e.currentTarget.style.color="var(--ac)"} onMouseLeave={e=>e.currentTarget.style.color="var(--tx-3)"}>+ ลิงก์</button>}
      </div>
    </div>
  );
}

function Kanban({ campaign, infMap, actions, onClip, onRemove }){
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);
  const byStage = STAGE_ORDER.reduce((a,k)=>(a[k]=[],a),{});
  campaign.members.forEach(m=>byStage[m.stage]?.push(m));

  return (
    <div style={{ display:"grid", gridTemplateColumns:"repeat(4, minmax(220px, 1fr))", gap:12, alignItems:"start", overflowX:"auto", paddingBottom:8 }}>
      {STAGE_ORDER.map(k=>{
        const st=STAGE[k]; const c=tone(st.tone); const items=byStage[k];
        const isOver = overCol===k;
        return (
          <div key={k}
            onDragOver={e=>{e.preventDefault();setOverCol(k);}}
            onDragLeave={()=>setOverCol(o=>o===k?null:o)}
            onDrop={e=>{ e.preventDefault(); if(dragId) actions.updateMember(campaign.id, dragId, { stage:k }); setDragId(null); setOverCol(null); }}
            style={{ background: isOver?"var(--panel-2)":"var(--bg-2)", border:"1px solid "+(isOver?c.line:"var(--border-soft)"), borderRadius:12, padding:10,
              display:"flex", flexDirection:"column", gap:9, minHeight:120, transition:"background .14s, border-color .14s" }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"2px 4px" }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:c.fg, flex:"0 0 auto" }}/>
              <span style={{ fontSize:13, fontWeight:600, color:"var(--tx)", whiteSpace:"nowrap" }}>{st.th}</span>
              <span className="num" style={{ marginLeft:"auto", fontSize:12, color:"var(--tx-3)", background:"var(--panel)", borderRadius:999, padding:"1px 8px" }}>{items.length}</span>
            </div>
            {items.map(m=>(
              <KanbanCard key={m.influencerId} member={m} inf={infMap[m.influencerId]}
                onStage={s=>actions.updateMember(campaign.id, m.influencerId, { stage:s })}
                onClip={()=>onClip(m)} onRemove={e=>{e.stopPropagation();onRemove(m);}}
                dragHandlers={{ onDragStart:()=>setDragId(m.influencerId), onDragEnd:()=>{setDragId(null);setOverCol(null);} }}/>
            ))}
            {!items.length && <div style={{ textAlign:"center", padding:"16px 0", color:"var(--tx-faint)", fontSize:12 }}>ลากการ์ดมาวางที่นี่</div>}
          </div>
        );
      })}
    </div>
  );
}

Object.assign(window, { StagePicker, ClipCell, ClipChip, ClipEditor, AddMemberModal, Kanban, KanbanCard });
