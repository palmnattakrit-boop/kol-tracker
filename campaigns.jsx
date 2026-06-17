/* ============================================================
   campaigns.jsx — Campaign list, form, and detail
   ============================================================ */

/* ---------- campaign form ---------- */
function CampaignForm({ initial, onSave, onCancel }){
  const [f, setF] = useState(initial || { name:"", product:"", status:"draft", start:"", end:"", target:20, budget:0, note:"" });
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const valid = f.name.trim() && f.product.trim();
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={{ gridColumn:"1 / -1" }}><Field label="ชื่อแคมเปญ" required><TextInput value={f.name} onChange={e=>set("name",e.target.value)} placeholder="เช่น Sunwax Spray เปิดตัว"/></Field></div>
        <div style={{ gridColumn:"1 / -1" }}><Field label="ชื่อสินค้า" required><TextInput value={f.product} onChange={e=>set("product",e.target.value)} placeholder="เช่น Sunwax Spray"/></Field></div>
        <Field label="วันเริ่ม"><TextInput type="date" value={f.start} onChange={e=>set("start",e.target.value)} style={{ fontFamily:"var(--mono)" }}/></Field>
        <Field label="วันสิ้นสุด"><TextInput type="date" value={f.end} onChange={e=>set("end",e.target.value)} style={{ fontFamily:"var(--mono)" }}/></Field>
        <Field label="สถานะ"><Select value={f.status} onChange={e=>set("status",e.target.value)} options={CMP_STATUS_ORDER.map(k=>({value:k,label:CMP_STATUS[k].th}))}/></Field>
        <Field label="เป้าหมายจำนวน Influencer" hint="ใช้คำนวณ 'เหลือ' (โควตา)"><NumberInput value={f.target} onChange={e=>set("target",e.target.value)} placeholder="20"/></Field>
        <Field label="งบประมาณรวม (บาท)"><NumberInput value={f.budget} onChange={e=>set("budget",e.target.value)} placeholder="30000"/></Field>
        <div style={{ gridColumn:"1 / -1" }}><Field label="โน้ต / บรีฟ"><TextArea value={f.note} onChange={e=>set("note",e.target.value)} rows={2} placeholder="รายละเอียดแคมเปญ..."/></Field></div>
      </div>
      <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:20 }}>
        <Button variant="ghost" onClick={onCancel}>ยกเลิก</Button>
        <Button variant="primary" disabled={!valid} style={!valid?{opacity:.5,cursor:"not-allowed"}:{}}
          onClick={()=>valid&&onSave({ ...f, target:Number(f.target)||0, budget:Number(f.budget)||0 })}>{initial?"บันทึก":"สร้างแคมเปญ"}</Button>
      </div>
    </>
  );
}

/* ---------- campaign card (list) ---------- */
function CampaignCard({ c, onOpen, onEdit, onDelete }){
  const counts = STAGE_ORDER.reduce((a,k)=>(a[k]=0,a),{});
  c.members.forEach(m=>counts[m.stage]++);
  const pct = c.members.length ? Math.round(counts.posted/c.members.length*100) : 0;
  const spent = c.members.reduce((sum,m)=>(sum+Number(m.budget||0)),0);
  const total = c.budget || 0;
  return (
    <div onClick={onOpen} style={{ background:"var(--panel)", border:"1px solid var(--border)", borderRadius:12, padding:"17px 18px", cursor:"pointer", boxShadow:"var(--shadow)",
      display:"flex", flexDirection:"column", gap:13, transition:"border-color .14s, transform .14s" }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="#39424f";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";}}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:10 }}>
        <div style={{ minWidth:0 }}>
          <CmpStatusBadge status={c.status}/>
          <h3 style={{ fontSize:16, fontWeight:600, marginTop:9, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", paddingLeft:10, borderLeft:"3px solid var(--ac)" }}>{c.name}</h3>
          <div style={{ fontSize:12.5, color:"var(--tx-3)", marginTop:2 }}>{c.product}</div>
        </div>
        <div style={{ display:"flex", gap:2 }} onClick={e=>e.stopPropagation()}>
          <IconBtn icon="edit" onClick={onEdit}/>
          <IconBtn icon="trash" danger onClick={onDelete}/>
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:8, fontSize:15, fontWeight:600, color:"var(--tx)" }}>
        <Icon name="wallet" size={16}/><span className="num">{fmtBaht(spent)}/{fmtBaht(total)}</span>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:10 }}>
        <div style={{ flex:1, height:6, borderRadius:3, background:"var(--bg-2)", overflow:"hidden" }}>
          <div style={{ width:pct+"%", height:"100%", background:"var(--green)" }}/>
        </div>
        <span className="num" style={{ fontSize:12.5, color:"var(--tx-2)" }}>{c.members.length}/{c.target}</span>
      </div>
      <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
        {STAGE_ORDER.map(k=>{ const s=STAGE[k]; const cc=tone(s.tone); return (
          <span key={k} style={{ display:"inline-flex", alignItems:"center", gap:5, fontSize:11.5, color:"var(--tx-3)" }}>
            <span style={{ width:7, height:7, borderRadius:"50%", background:cc.fg }}/>{s.th} <span className="num" style={{ color:"var(--tx-2)", fontWeight:600 }}>{counts[k]}</span>
          </span>
        );})}
      </div>
    </div>
  );
}

/* ---------- campaign list ---------- */
function CampaignList({ data, actions, onOpen }){
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const rows = useMemo(()=>{
    let r = data.campaigns.slice();
    const term=q.trim().toLowerCase();
    if(term) r=r.filter(c=>(c.name+c.product).toLowerCase().includes(term));
    if(fStatus) r=r.filter(c=>c.status===fStatus);
    const order={active:0,draft:1,completed:2,cancelled:3};
    r.sort((a,b)=>(order[a.status]-order[b.status]) || a.name.localeCompare(b.name,"th"));
    return r;
  },[data.campaigns,q,fStatus]);

  return (
    <div className="fade-in" style={{ padding:"22px 32px 60px", maxWidth:1180, margin:"0 auto" }}>
      <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:16, flexWrap:"wrap" }}>
        <div>
          <h1 style={{ fontSize:23, fontWeight:600 }}>แคมเปญ</h1>
          <p style={{ color:"var(--tx-3)", fontSize:13.5, marginTop:3 }}>จัดการแคมเปญและติดตามสถานะ Influencer ในแต่ละงาน</p>
        </div>
        <Button variant="primary" icon="plus" onClick={()=>setEditing("new")}>สร้างแคมเปญ</Button>
      </div>

      <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center", margin:"18px 0 18px" }}>
        <SearchInput value={q} onChange={e=>setQ(e.target.value)} placeholder="ค้นหาแคมเปญหรือสินค้า..." style={{ width:300 }}/>
        <Select value={fStatus} onChange={e=>setFStatus(e.target.value)} placeholder="ทุกสถานะ" style={{ width:150 }}
          options={CMP_STATUS_ORDER.map(k=>({value:k,label:CMP_STATUS[k].th}))}/>
        <span style={{ marginLeft:"auto", fontSize:13, color:"var(--tx-3)" }} className="num">{rows.length} แคมเปญ</span>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(330px, 1fr))", gap:14 }}>
        {rows.map(c=> <CampaignCard key={c.id} c={c} onOpen={()=>onOpen(c.id)}
          onEdit={()=>setEditing(c)} onDelete={()=>setConfirm(c)}/>)}
      </div>
      {!rows.length && <Empty icon="campaign" title="ไม่พบแคมเปญ" sub="สร้างแคมเปญใหม่เพื่อเริ่มต้น"/>}

      <Modal open={!!editing} onClose={()=>setEditing(null)} width={560}
        title={editing==="new"?"สร้างแคมเปญใหม่":"แก้ไขแคมเปญ"}>
        {editing && <CampaignForm initial={editing==="new"?null:editing} onCancel={()=>setEditing(null)}
          onSave={d=>{ if(editing==="new") actions.addCampaign(d); else actions.updateCampaign(editing.id,d); setEditing(null); }}/>}
      </Modal>
      <ConfirmDialog open={!!confirm} title="ลบแคมเปญ" confirmLabel="ลบแคมเปญ"
        message={confirm?`ต้องการลบแคมเปญ "${confirm.name}" ใช่หรือไม่?`:""}
        onCancel={()=>setConfirm(null)} onConfirm={()=>{ actions.deleteCampaign(confirm.id); setConfirm(null); }}/>
    </div>
  );
}

/* ---------- campaign detail ---------- */
function CampaignDetail({ campaign, data, actions, onBack }){
  const [view, setView] = useState("table");
  const [adding, setAdding] = useState(false);
  const [clipFor, setClipFor] = useState(null);   // member
  const [editing, setEditing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const infMap = useMemo(()=>Object.fromEntries(data.influencers.map(f=>[f.id,f])),[data.influencers]);
  const counts = STAGE_ORDER.reduce((a,k)=>(a[k]=0,a),{});
  campaign.members.forEach(m=>counts[m.stage]++);
  const remaining = Math.max(0, campaign.target - campaign.members.length);
  const pct = campaign.members.length ? Math.round(counts.posted/campaign.members.length*100) : 0;

  return (
    <div className="fade-in" style={{ height:"100%", display:"flex", flexDirection:"column" }}>
      {/* top */}
      <div style={{ padding:"18px 32px 0" }}>
        <button onClick={onBack} style={{ display:"inline-flex", alignItems:"center", gap:5, color:"var(--tx-3)", fontSize:13, marginBottom:14 }}
          onMouseEnter={e=>e.currentTarget.style.color="var(--tx)"} onMouseLeave={e=>e.currentTarget.style.color="var(--tx-3)"}>
          <Icon name="back" size={16}/> แคมเปญทั้งหมด
        </button>
        <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:16, flexWrap:"wrap" }}>
          <div style={{ minWidth:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:11, flexWrap:"wrap" }}>
              <h1 style={{ fontSize:22, fontWeight:600, lineHeight:1.3 }}>{campaign.name}</h1>
              <CmpStatusBadge status={campaign.status}/>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:14, marginTop:6, color:"var(--tx-3)", fontSize:13 }}>
              <span style={{ display:"inline-flex", alignItems:"center", gap:5 }}><Icon name="wallet" size={14}/>{campaign.product}</span>
              <span style={{ display:"inline-flex", alignItems:"center", gap:5 }} className="num"><Icon name="calendar" size={14}/>{fmtDate(campaign.start)} – {fmtDate(campaign.end)}</span>
            </div>
            {campaign.note && <p style={{ marginTop:9, color:"var(--tx-2)", fontSize:13, maxWidth:640, lineHeight:1.55 }}>{campaign.note}</p>}
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <Button variant="default" icon="edit" size="sm" onClick={()=>setEditing(true)}>แก้ไข</Button>
            <Button variant="default" icon="trash" size="sm" onClick={()=>setConfirmDelete(true)}>ลบ</Button>
          </div>
        </div>

        {/* stat strip */}
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", margin:"18px 0 4px" }}>
          {STAGE_ORDER.map(k=>{ const s=STAGE[k]; const c=tone(s.tone); return (
            <div key={k} style={{ flex:"1 1 0", minWidth:130, background:"var(--panel)", border:"1px solid var(--border)", borderRadius:10, padding:"12px 14px", boxShadow:"var(--shadow)" }}>
              <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:6 }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:c.fg }}/>
                <span style={{ fontSize:12.5, color:"var(--tx-2)" }}>{s.th}</span>
              </div>
              <div className="num" style={{ fontSize:24, fontWeight:600 }}>{counts[k]}</div>
            </div>
          );})}
          <div style={{ flex:"1 1 0", minWidth:130, background:"var(--bg-2)", border:"1px dashed var(--border)", borderRadius:10, padding:"12px 14px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:6 }}>
              <span style={{ fontSize:12.5, color:"var(--tx-3)" }}>เหลือ (โควตา)</span>
            </div>
            <div className="num" style={{ fontSize:24, fontWeight:600, color:"var(--tx-2)" }}>{remaining}</div>
          </div>
          <div style={{ flex:"1 1 0", minWidth:130, background:"var(--panel)", border:"1px solid var(--border)", borderRadius:10, padding:"12px 14px", boxShadow:"var(--shadow)" }}>
            <div style={{ display:"flex", alignItems:"center", gap:7, marginBottom:6 }}>
              <Icon name="wallet" size={14} style={{ color:"var(--ac)" }} />
              <span style={{ fontSize:12.5, color:"var(--tx-2)" }}>งบประมาณ</span>
            </div>
            <div className="num" style={{ fontSize:18, fontWeight:600 }}>{fmtBaht(campaign.members.reduce((s,m)=>s+(m.budget||0),0))}<span style={{fontSize:12, color:"var(--tx-3)", fontWeight:400}}>/{fmtBaht(campaign.budget)}</span></div>
          </div>
        </div>

        {/* toolbar */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, margin:"16px 0 14px", flexWrap:"wrap" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ display:"flex", background:"var(--bg-2)", border:"1px solid var(--border)", borderRadius:9, padding:3 }}>
              {[["table","table","ตาราง"],["kanban","board","บอร์ด"]].map(([v,ic,lb])=>(
                <button key={v} onClick={()=>setView(v)} style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"5px 12px", borderRadius:7, fontSize:13, fontWeight:500,
                  background: view===v?"var(--panel-2)":"transparent", color: view===v?"var(--tx)":"var(--tx-3)", boxShadow: view===v?"0 1px 2px rgba(0,0,0,.3)":"none" }}>
                  <Icon name={ic} size={15}/>{lb}
                </button>
              ))}
            </div>
            <span style={{ fontSize:13, color:"var(--tx-3)" }} className="num">{campaign.members.length} คน · ลงคลิปแล้ว {pct}%</span>
          </div>
          <Button variant="primary" icon="plus" size="sm" onClick={()=>setAdding(true)}>เพิ่ม Influencer</Button>
        </div>
      </div>

      {/* body */}
      <div style={{ flex:1, overflow:"auto", padding:"0 32px 40px" }}>
        {!campaign.members.length ? (
          <Empty icon="people" title="ยังไม่มี Influencer ในแคมเปญนี้" sub="กดปุ่ม 'เพิ่ม Influencer' เพื่อเลือกจากฐานข้อมูล"/>
        ) : view==="table" ? (
          <MemberTable campaign={campaign} infMap={infMap} actions={actions}
            onClip={m=>setClipFor(m)} onRemove={m=>setConfirmRemove(m)}/>
        ) : (
          <Kanban campaign={campaign} infMap={infMap} actions={actions}
            onClip={m=>setClipFor(m)} onRemove={m=>setConfirmRemove(m)}/>
        )}
      </div>

      {/* modals */}
      {adding && <AddMemberModal campaign={campaign} influencers={data.influencers} groups={data.groups}
        onAdd={members=>actions.addMembers(campaign.id, members)} onClose={()=>setAdding(false)}/>}
      {clipFor && <ClipEditor member={clipFor} inf={infMap[clipFor.influencerId]}
        onClose={()=>setClipFor(null)}
        onSave={clip=>{ actions.updateMember(campaign.id, clipFor.influencerId, { clip, ...(Object.values(clip).some(Boolean)?{stage:"posted"}:{}) }); setClipFor(null); }}/>}
      <Modal open={editing} onClose={()=>setEditing(false)} width={560} title="แก้ไขแคมเปญ">
        {editing && <CampaignForm initial={campaign} onCancel={()=>setEditing(false)}
          onSave={d=>{ actions.updateCampaign(campaign.id, d); setEditing(false); }}/>}
      </Modal>
      <ConfirmDialog open={!!confirmRemove} title="นำออกจากแคมเปญ" confirmLabel="นำออก"
        message={confirmRemove?`นำ "${infMap[confirmRemove.influencerId]?.name}" ออกจากแคมเปญนี้?`:""}
        onCancel={()=>setConfirmRemove(null)} onConfirm={()=>{ actions.removeMember(campaign.id, confirmRemove.influencerId); setConfirmRemove(null); }}/>
      <ConfirmDialog open={confirmDelete} title="ลบแคมเปญ" confirmLabel="ลบแคมเปญ"
        message={`ต้องการลบแคมเปญ "${campaign.name}" ใช่หรือไม่?`}
        onCancel={()=>setConfirmDelete(false)} onConfirm={()=>{ actions.deleteCampaign(campaign.id); onBack(); }}/>
    </div>
  );
}

/* ---------- member table ---------- */
function MemberTable({ campaign, infMap, actions, onClip, onRemove }){
  return (
    <div style={{ border:"1px solid var(--border)", borderRadius:12, overflowX:"auto", background:"var(--panel)", boxShadow:"var(--shadow)" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", minWidth:1400 }}>
        <thead>
          <tr>
            <TH style={{ left:0, zIndex:3, minWidth:220 }}>Influencer</TH>
            <TH style={{ textAlign:"right", minWidth:110 }}>ผู้ติดตาม</TH>
            <TH style={{ minWidth:110 }}>หมวดหมู่</TH>
            <TH style={{ minWidth:130 }}>TikTok</TH>
            <TH style={{ textAlign:"right", minWidth:90 }}>งบ</TH>
            <TH style={{ minWidth:160 }}>สถานะ</TH>
            <TH style={{ minWidth:170 }}>ลิงก์คลิป</TH>
            <TH style={{ minWidth:200 }}>โน้ต</TH>
            <TH style={{ minWidth:130 }}>เบอร์โทร</TH><TH style={{ minWidth:130 }}>Line ID</TH><TH style={{ minWidth:140 }}>Facebook</TH>
            <TH style={{ minWidth:50 }}></TH>
          </tr>
        </thead>
        <tbody>
          {campaign.members.map(m=>{ const f=infMap[m.influencerId]; if(!f) return null; return (
            <tr key={m.influencerId} style={{ transition:"background .12s", overflow:"visible" }}
              onMouseEnter={e=>e.currentTarget.style.background="var(--hover)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
              <TD style={{ position:"sticky", left:0, background:"var(--panel)", zIndex:2, overflow:"visible" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <Avatar name={f.name} size={30}/>
                  <span style={{ fontWeight:500, whiteSpace:"nowrap" }}>{f.name}</span>
                </div>
              </TD>
              <TD style={{ textAlign:"right" }}><span className="num" style={{ fontWeight:600 }}>{fmtFollowers(f.followers)}</span></TD>
              <TD><Badge tone="slate" dot={false}>{catOf(f.category).th}</Badge></TD>
              <TD><LinkCell url={f.tiktokUrl}/></TD>
              <TD style={{ textAlign:"right" }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"flex-end", gap:4 }}>
                  <span style={{ color:"var(--tx-3)" }}>฿</span>
                  <input type="number" defaultValue={m.budget||""} placeholder="0" onBlur={e=>actions.updateMember(campaign.id, m.influencerId, { budget:Number(e.target.value)||0 })}
                    style={{ width:70, background:"transparent", border:"1px solid transparent", borderRadius:6, padding:"4px 7px", color:"var(--tx-2)", fontSize:12.5, outline:"none", textAlign:"right" }}
                    onFocus={e=>{e.target.style.background="var(--bg-2)";e.target.style.borderColor="var(--border)";}}
                    onMouseEnter={e=>{ if(document.activeElement!==e.target) e.target.style.borderColor="var(--border-soft)"; }}
                    onMouseLeave={e=>{ if(document.activeElement!==e.target) e.target.style.borderColor="transparent"; }}/>
                </div>
              </TD>
              <TD style={{ overflow:"visible" }}><StagePicker value={m.stage} onChange={s=>actions.updateMember(campaign.id, m.influencerId, { stage:s })}/></TD>
              <TD><ClipCell member={m} onEdit={()=>onClip(m)}/></TD>
              <TD>
                <input defaultValue={m.note||""} placeholder="—" onBlur={e=>actions.updateMember(campaign.id, m.influencerId, { note:e.target.value })}
                  style={{ width:"100%", maxWidth:160, background:"transparent", border:"1px solid transparent", borderRadius:6, padding:"4px 7px", color:"var(--tx-2)", fontSize:12.5, outline:"none" }}
                  onFocus={e=>{e.target.style.background="var(--bg-2)";e.target.style.borderColor="var(--border)";}}
                  onMouseEnter={e=>{ if(document.activeElement!==e.target) e.target.style.borderColor="var(--border-soft)"; }}
                  onMouseLeave={e=>{ if(document.activeElement!==e.target) e.target.style.borderColor="transparent"; }}/>
              </TD>
              <TD style={{ whiteSpace:"nowrap" }}><span className="num" style={{ color:"var(--tx-2)" }}>{f.phone}</span></TD>
              <TD style={{ whiteSpace:"nowrap", color:"var(--tx-2)" }}>{f.lineId}</TD>
              <TD><LinkCell url={f.facebookUrl}/></TD>
              <TD style={{ textAlign:"right" }}><IconBtn icon="trash" danger onClick={()=>onRemove(m)}/></TD>
            </tr>
          );})}
        </tbody>
      </table>
    </div>
  );
}

Object.assign(window, { Campaigns:{}, CampaignList, CampaignDetail, CampaignForm, CampaignCard, MemberTable });
