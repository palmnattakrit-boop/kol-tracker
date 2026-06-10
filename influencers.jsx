/* ============================================================
   influencers.jsx — Influencer Database
   ============================================================ */

function LinkCell({ url, icon }){
  if(!url) return <span style={{ color:"var(--tx-faint)" }}>—</span>;
  const label = url.replace(/^https?:\/\//,"").replace(/^www\./,"");
  return (
    <a href={"https://"+label} target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()}
      style={{ display:"inline-flex", alignItems:"center", gap:5, color:"var(--tx-2)", maxWidth:170 }}
      onMouseEnter={e=>e.currentTarget.style.color="var(--ac)"} onMouseLeave={e=>e.currentTarget.style.color="var(--tx-2)"}>
      <Icon name={icon||"link"} size={13}/>
      <span style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{label}</span>
    </a>
  );
}

const TH = ({ children, style, ...r }) => <th {...r} style={{ textAlign:"left", padding:"10px 14px", fontSize:12, fontWeight:500, color:"var(--tx-3)", whiteSpace:"nowrap", borderBottom:"1px solid var(--border)", background:"var(--bg-2)", position:"sticky", top:0, zIndex:2, ...style }}>{children}</th>;
const TD = ({ children, style, ...r }) => <td {...r} style={{ padding:"11px 14px", borderBottom:"1px solid var(--border-soft)", fontSize:13.5, verticalAlign:"middle", ...style }}>{children}</td>;

/* ---------- form ---------- */
function InfluencerForm({ initial, onSave, onCancel }){
  const [f, setF] = useState(initial || {
    name:"", phone:"", lineId:"", facebookUrl:"", tiktokUrl:"", followers:"",
    category:"lifestyle", rate:"", status:"new", rateCard:"", note:"",
  });
  const set = (k,v)=>setF(p=>({...p,[k]:v}));
  const valid = f.name.trim().length>0;
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={{ gridColumn:"1 / -1" }}>
          <Field label="ชื่อ Influencer" required>
            <TextInput value={f.name} onChange={e=>set("name",e.target.value)} placeholder="เช่น น้องมุก รีวิว" />
          </Field>
        </div>
        <Field label="เบอร์โทร"><TextInput value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="08x-xxx-xxxx"/></Field>
        <Field label="Line ID"><TextInput value={f.lineId} onChange={e=>set("lineId",e.target.value)} placeholder="@lineid"/></Field>
        <Field label="Facebook URL"><TextInput value={f.facebookUrl} onChange={e=>set("facebookUrl",e.target.value)} placeholder="facebook.com/..."/></Field>
        <Field label="TikTok URL"><TextInput value={f.tiktokUrl} onChange={e=>set("tiktokUrl",e.target.value)} placeholder="tiktok.com/@..."/></Field>
        <Field label="จำนวนผู้ติดตาม"><NumberInput value={f.followers} onChange={e=>set("followers",e.target.value)} placeholder="เช่น 120000"/></Field>
        <Field label="เรท (บาท)"><NumberInput value={f.rate} onChange={e=>set("rate",e.target.value)} placeholder="เช่น 1500"/></Field>
        <Field label="หมวดหมู่">
          <Select value={f.category} onChange={e=>set("category",e.target.value)} options={CATEGORIES.map(c=>({value:c.key,label:c.th}))}/>
        </Field>
        <Field label="สถานะ">
          <Select value={f.status} onChange={e=>set("status",e.target.value)} options={INF_STATUS_ORDER.map(k=>({value:k,label:INF_STATUS[k].th}))}/>
        </Field>
        <div style={{ gridColumn:"1 / -1" }}>
          <Field label="Rate Card (รายละเอียดเรท)" hint="พิมพ์ได้หลายบรรทัด เช่น 1 TikTok Video: 1,500 บาท">
            <TextArea value={f.rateCard} onChange={e=>set("rateCard",e.target.value)} rows={3} placeholder={"1 TikTok Video: 1,500 บาท\n1 Facebook Post: 1,000 บาท"}/>
          </Field>
        </div>
        <div style={{ gridColumn:"1 / -1" }}>
          <Field label="โน้ต">
            <TextArea value={f.note} onChange={e=>set("note",e.target.value)} rows={2} placeholder="บันทึกเพิ่มเติม..."/>
          </Field>
        </div>
      </div>
      <div style={{ display:"flex", justifyContent:"flex-end", gap:10, marginTop:20 }}>
        <Button variant="ghost" onClick={onCancel}>ยกเลิก</Button>
        <Button variant="primary" disabled={!valid} style={!valid?{opacity:.5,cursor:"not-allowed"}:{}}
          onClick={()=>valid&&onSave({ ...f, followers:Number(f.followers)||0, rate:Number(f.rate)||0 })}>
          {initial?"บันทึกการแก้ไข":"เพิ่ม Influencer"}
        </Button>
      </div>
    </>
  );
}

/* ---------- detail drawer (read) ---------- */
function InfluencerDetail({ inf, campaigns, onEdit, onClose }){
  if(!inf) return null;
  const inCampaigns = campaigns.filter(c=>c.members.some(m=>m.influencerId===inf.id));
  const cat = catOf(inf.category);
  const Row = ({label,value,mono})=> (
    <div style={{ display:"flex", gap:14, padding:"9px 0", borderBottom:"1px solid var(--border-soft)" }}>
      <span style={{ width:118, flex:"0 0 auto", color:"var(--tx-3)", fontSize:12.5 }}>{label}</span>
      <span className={mono?"num":""} style={{ color:"var(--tx)", fontSize:13.5, wordBreak:"break-word" }}>{value||<span style={{color:"var(--tx-faint)"}}>—</span>}</span>
    </div>
  );
  return (
    <Modal open={!!inf} onClose={onClose} width={520}
      title={<div style={{ display:"flex", alignItems:"center", gap:12 }}><Avatar name={inf.name} size={40}/><div><div>{inf.name}</div><div style={{ fontSize:12.5, color:"var(--tx-3)", fontWeight:400 }}>{fmtFollowers(inf.followers)} followers · {cat.th}</div></div></div>}
      footer={<><Button variant="ghost" onClick={onClose}>ปิด</Button><Button variant="primary" icon="edit" onClick={onEdit}>แก้ไขข้อมูล</Button></>}>
      <div style={{ display:"flex", gap:8, marginBottom:14 }}>
        <InfStatusBadge status={inf.status}/>
        <Badge tone="slate">{cat.th}</Badge>
      </div>
      <Row label="เบอร์โทร" value={inf.phone} mono/>
      <Row label="Line ID" value={inf.lineId}/>
      <Row label="Facebook" value={inf.facebookUrl}/>
      <Row label="TikTok" value={inf.tiktokUrl}/>
      <Row label="ผู้ติดตาม" value={inf.followers.toLocaleString()} mono/>
      <Row label="เรท" value={fmtBaht(inf.rate)} mono/>
      <div style={{ padding:"11px 0", borderBottom:"1px solid var(--border-soft)" }}>
        <div style={{ color:"var(--tx-3)", fontSize:12.5, marginBottom:6 }}>Rate Card</div>
        <pre style={{ fontFamily:"var(--mono)", fontSize:12.5, color:"var(--tx-2)", whiteSpace:"pre-wrap", lineHeight:1.7, background:"var(--bg-2)", padding:"10px 12px", borderRadius:8, border:"1px solid var(--border-soft)" }}>{inf.rateCard||"—"}</pre>
      </div>
      {inf.note && <div style={{ padding:"11px 0", borderBottom:"1px solid var(--border-soft)" }}>
        <div style={{ color:"var(--tx-3)", fontSize:12.5, marginBottom:5 }}>โน้ต</div>
        <div style={{ color:"var(--tx-2)", fontSize:13.5, lineHeight:1.6 }}>{inf.note}</div>
      </div>}
      <div style={{ paddingTop:13 }}>
        <div style={{ color:"var(--tx-3)", fontSize:12.5, marginBottom:8 }}>อยู่ในแคมเปญ ({inCampaigns.length})</div>
        {inCampaigns.length ? <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
          {inCampaigns.map(c=>{ const m=c.members.find(m=>m.influencerId===inf.id); return (
            <div key={c.id} style={{ display:"flex", alignItems:"center", gap:7, background:"var(--bg-2)", border:"1px solid var(--border-soft)", borderRadius:8, padding:"5px 10px", fontSize:12.5 }}>
              <span style={{ color:"var(--tx-2)" }}>{c.name.length>22?c.name.slice(0,22)+"…":c.name}</span>
              <StageBadge stage={m.stage} size="sm"/>
            </div>
          );})}
        </div> : <div style={{ color:"var(--tx-faint)", fontSize:13 }}>ยังไม่อยู่ในแคมเปญใด</div>}
      </div>
    </Modal>
  );
}

/* ---------- main page ---------- */
function Influencers({ data, actions }){
  const [q, setQ] = useState("");
  const [fCat, setFCat] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [sort, setSort] = useState("name");
  const [editing, setEditing] = useState(null);   // inf object or "new"
  const [viewing, setViewing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const rows = useMemo(()=>{
    let r = data.influencers.slice();
    const term = q.trim().toLowerCase();
    if(term) r = r.filter(f=> (f.name+f.phone+f.lineId+f.tiktokUrl+f.facebookUrl).toLowerCase().includes(term));
    if(fCat) r = r.filter(f=>f.category===fCat);
    if(fStatus) r = r.filter(f=>f.status===fStatus);
    r.sort((a,b)=> sort==="followers" ? b.followers-a.followers : sort==="rate" ? b.rate-a.rate : a.name.localeCompare(b.name,"th"));
    return r;
  },[data.influencers, q, fCat, fStatus, sort]);

  return (
    <div className="fade-in" style={{ height:"100%", display:"flex", flexDirection:"column" }}>
      {/* header */}
      <div style={{ padding:"22px 32px 0" }}>
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", gap:16, flexWrap:"wrap" }}>
          <div>
            <h1 style={{ fontSize:23, fontWeight:600 }}>ฐานข้อมูล Influencer</h1>
            <p style={{ color:"var(--tx-3)", fontSize:13.5, marginTop:3 }}>เก็บข้อมูลติดต่อ เรท และสถานะของ Influencer ทั้งหมด</p>
          </div>
          <Button variant="primary" icon="plus" onClick={()=>setEditing("new")}>เพิ่ม Influencer</Button>
        </div>

        {/* toolbar */}
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center", margin:"18px 0 14px" }}>
          <SearchInput value={q} onChange={e=>setQ(e.target.value)} placeholder="ค้นหาชื่อ, เบอร์, Line, ช่อง..." style={{ width:300 }}/>
          <Select value={fCat} onChange={e=>setFCat(e.target.value)} placeholder="ทุกหมวดหมู่" style={{ width:150 }}
            options={CATEGORIES.map(c=>({value:c.key,label:c.th}))}/>
          <Select value={fStatus} onChange={e=>setFStatus(e.target.value)} placeholder="ทุกสถานะ" style={{ width:140 }}
            options={INF_STATUS_ORDER.map(k=>({value:k,label:INF_STATUS[k].th}))}/>
          <Select value={sort} onChange={e=>setSort(e.target.value)} style={{ width:160 }}
            options={[{value:"name",label:"เรียง: ชื่อ"},{value:"followers",label:"เรียง: ผู้ติดตาม"},{value:"rate",label:"เรียง: เรท"}]}/>
          <span style={{ marginLeft:"auto", fontSize:13, color:"var(--tx-3)" }} className="num">{rows.length} รายการ</span>
        </div>
      </div>

      {/* table */}
      <div style={{ flex:1, overflow:"auto", padding:"0 32px 40px" }}>
        <div style={{ border:"1px solid var(--border)", borderRadius:12, overflow:"hidden", background:"var(--panel)", boxShadow:"var(--shadow)" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", minWidth:1080 }}>
            <thead>
              <tr>
                <TH style={{ left:0, zIndex:3, minWidth:200 }}>ชื่อ</TH>
                <TH>เบอร์โทร</TH><TH>Line ID</TH><TH>Facebook</TH><TH>TikTok</TH>
                <TH style={{ textAlign:"right" }}>ผู้ติดตาม</TH>
                <TH>หมวดหมู่</TH>
                <TH style={{ textAlign:"right" }}>เรท</TH>
                <TH>สถานะ</TH><TH>โน้ต</TH>
                <TH style={{ textAlign:"right" }}></TH>
              </tr>
            </thead>
            <tbody>
              {rows.map(f=>(
                <tr key={f.id} onClick={()=>setViewing(f)} style={{ cursor:"pointer", transition:"background .12s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="var(--hover)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <TD style={{ position:"sticky", left:0, background:"inherit" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <Avatar name={f.name} size={30}/>
                      <span style={{ fontWeight:500, whiteSpace:"nowrap" }}>{f.name}</span>
                    </div>
                  </TD>
                  <TD style={{ whiteSpace:"nowrap" }}><span className="num" style={{ color:"var(--tx-2)" }}>{f.phone}</span></TD>
                  <TD style={{ whiteSpace:"nowrap", color:"var(--tx-2)" }}>{f.lineId}</TD>
                  <TD><LinkCell url={f.facebookUrl} icon="link"/></TD>
                  <TD><LinkCell url={f.tiktokUrl} icon="link"/></TD>
                  <TD style={{ textAlign:"right" }}><span className="num" style={{ fontWeight:600 }}>{fmtFollowers(f.followers)}</span></TD>
                  <TD><Badge tone="slate" dot={false}>{catOf(f.category).th}</Badge></TD>
                  <TD style={{ textAlign:"right" }}><span className="num" style={{ color:"var(--tx-2)" }}>{fmtBaht(f.rate)}</span></TD>
                  <TD><InfStatusBadge status={f.status}/></TD>
                  <TD style={{ maxWidth:180, color:"var(--tx-3)", fontSize:12.5 }}><div style={{ whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", maxWidth:170 }}>{f.note||"—"}</div></TD>
                  <TD style={{ textAlign:"right", whiteSpace:"nowrap" }}>
                    <div style={{ display:"inline-flex", gap:2 }}>
                      <IconBtn icon="edit" onClick={e=>{e.stopPropagation();setEditing(f);}}/>
                      <IconBtn icon="trash" danger onClick={e=>{e.stopPropagation();setConfirm(f);}}/>
                    </div>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <Empty title="ไม่พบ Influencer" sub="ลองปรับคำค้นหาหรือฟิลเตอร์"/>}
        </div>
      </div>

      {/* modals */}
      <Modal open={!!editing} onClose={()=>setEditing(null)} width={620}
        title={editing==="new"?"เพิ่ม Influencer ใหม่":"แก้ไขข้อมูล Influencer"}
        subtitle={editing==="new"?"กรอกข้อมูลเพื่อเพิ่มเข้าฐานข้อมูล":null}>
        {editing && <InfluencerForm initial={editing==="new"?null:editing}
          onCancel={()=>setEditing(null)}
          onSave={d=>{ if(editing==="new") actions.addInfluencer(d); else actions.updateInfluencer(editing.id,d); setEditing(null); }}/>}
      </Modal>

      <InfluencerDetail inf={viewing} campaigns={data.campaigns} onClose={()=>setViewing(null)}
        onEdit={()=>{ setEditing(viewing); setViewing(null); }}/>

      <ConfirmDialog open={!!confirm} title="ลบ Influencer"
        message={confirm?`ต้องการลบ "${confirm.name}" ออกจากฐานข้อมูลใช่หรือไม่? ระบบจะนำออกจากแคมเปญที่เกี่ยวข้องด้วย`:""}
        onCancel={()=>setConfirm(null)} onConfirm={()=>{ actions.deleteInfluencer(confirm.id); setConfirm(null); }}/>
    </div>
  );
}

function IconBtn({ icon, onClick, danger }){
  return (
    <button onClick={onClick} style={{ width:30, height:30, borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", color:"var(--tx-3)", transition:"background .12s, color .12s" }}
      onMouseEnter={e=>{e.currentTarget.style.background=danger?"var(--red-bg)":"var(--hover)";e.currentTarget.style.color=danger?"#ef9a9a":"var(--tx)";}}
      onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.color="var(--tx-3)";}}>
      <Icon name={icon} size={15}/>
    </button>
  );
}

Object.assign(window, { Influencers, InfluencerForm, IconBtn, TH, TD, LinkCell });
