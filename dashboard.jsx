/* ============================================================
   dashboard.jsx — overview page
   ============================================================ */

function StatCard({ label, value, sub, tone:t="slate", icon, big }){
  const c = tone(t);
  return (
    <div style={{ background:"var(--panel)", border:"1px solid var(--border)", borderRadius:12, padding:"18px 20px", boxShadow:"var(--shadow)",
      display:"flex", flexDirection:"column", gap:10, position:"relative", overflow:"hidden" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:13, color:"var(--tx-2)", fontWeight:500 }}>{label}</span>
        <span style={{ width:30, height:30, borderRadius:8, background:c.bg, color:c.fg,
          display:"flex", alignItems:"center", justifyContent:"center", border:"1px solid "+c.line }}>
          <Icon name={icon} size={16}/>
        </span>
      </div>
      <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
        <span className="num" style={{ fontSize:big?40:32, fontWeight:600, letterSpacing:"-.02em", lineHeight:1 }}>{value}</span>
        <span style={{ fontSize:14, color:"var(--tx-3)" }}>คน</span>
      </div>
      {sub && <span style={{ fontSize:12, color:"var(--tx-3)" }}>{sub}</span>}
    </div>
  );
}

function StageMini({ stage, count }){
  const s = STAGE[stage]; const c = tone(s.tone);
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 11px", borderRadius:8,
      background:"var(--bg-2)", border:"1px solid var(--border-soft)", flex:"1 1 0", minWidth:0 }}>
      <span style={{ width:8, height:8, borderRadius:"50%", background:c.fg, flex:"0 0 auto" }}/>
      <span style={{ fontSize:12, color:"var(--tx-2)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{s.th}</span>
      <span className="num" style={{ marginLeft:"auto", fontWeight:600, fontSize:14, color:"var(--tx)" }}>{count}</span>
    </div>
  );
}

function CampaignSummaryRow({ c, onOpen }){
  const counts = STAGE_ORDER.reduce((a,k)=>(a[k]=0,a),{});
  c.members.forEach(m=>counts[m.stage]++);
  const remaining = Math.max(0, c.target - c.members.length);
  const posted = counts.posted;
  const pct = c.members.length ? Math.round(posted / c.members.length * 100) : 0;

  return (
    <div onClick={onOpen} style={{ background:"var(--panel)", border:"1px solid var(--border)", borderRadius:12, boxShadow:"var(--shadow)",
      padding:"16px 18px", cursor:"pointer", transition:"border-color .14s, background .14s" }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="#39424f";e.currentTarget.style.background="var(--panel-2)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.background="var(--panel)";}}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:14, marginBottom:14 }}>
        <div style={{ minWidth:0 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <h4 style={{ fontSize:15.5, fontWeight:600, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{c.name}</h4>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginTop:4, color:"var(--tx-3)", fontSize:12.5 }}>
            <span>{c.product}</span><span>·</span>
            <span style={{ display:"inline-flex", alignItems:"center", gap:4 }}><Icon name="calendar" size={13}/>{fmtDate(c.start)} – {fmtDate(c.end)}</span>
          </div>
        </div>
        <div style={{ textAlign:"right", flex:"0 0 auto" }}>
          <div className="num" style={{ fontSize:20, fontWeight:600 }}>{c.members.length}<span style={{ fontSize:13, color:"var(--tx-3)", fontWeight:400 }}>/{c.target}</span></div>
          <div style={{ fontSize:11.5, color:"var(--tx-3)" }}>Influencer</div>
        </div>
      </div>

      {/* progress */}
      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:13 }}>
        <div style={{ flex:1, height:6, borderRadius:3, background:"var(--bg-2)", overflow:"hidden", display:"flex" }}>
          <div style={{ width:pct+"%", background:"var(--green)", transition:"width .5s" }}/>
        </div>
        <span className="num" style={{ fontSize:12, color:"var(--tx-2)", minWidth:64, textAlign:"right" }}>ลงแล้ว {pct}%</span>
      </div>

      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {STAGE_ORDER.map(k=> <StageMini key={k} stage={k} count={counts[k]}/>)}
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 11px", borderRadius:8,
          background:"transparent", border:"1px dashed var(--border)", flex:"1 1 0", minWidth:0 }}>
          <span style={{ fontSize:12, color:"var(--tx-3)", whiteSpace:"nowrap" }}>เหลือ (โควตา)</span>
          <span className="num" style={{ marginLeft:"auto", fontWeight:600, fontSize:14, color:"var(--tx-2)" }}>{remaining}</span>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ data, go }){
  const { influencers, campaigns } = data;
  const total = influencers.length;
  const cActive = influencers.filter(f=>f.status==="active").length;
  const cWorked = influencers.filter(f=>f.status==="worked").length;
  const cNew = influencers.filter(f=>f.status==="new").length;
  const cInactive = influencers.filter(f=>f.status==="inactive").length;
  const cBlack = influencers.filter(f=>f.status==="blacklist").length;

  const active = campaigns.filter(c=>c.status==="active");
  const totalActiveSlots = active.reduce((s,c)=>s+c.members.length,0);

  return (
    <div className="fade-in" style={{ padding:"26px 32px 60px", maxWidth:1180, margin:"0 auto" }}>
      <header style={{ marginBottom:22 }}>
        <h1 style={{ fontSize:23, fontWeight:600, letterSpacing:"-.01em" }}>ภาพรวม</h1>
        <p style={{ color:"var(--tx-3)", fontSize:13.5, marginTop:3 }}>สรุปสถานะ Influencer และแคมเปญที่กำลังดำเนินการ · อัปเดตล่าสุดวันนี้</p>
      </header>

      {/* stat cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(210px, 1fr))", gap:14, marginBottom:14 }}>
        <StatCard label="Influencer ทั้งหมด" value={total} icon="people" tone="blue" big sub={`พัก ${cInactive} · แบล็กลิสต์ ${cBlack}`}/>
        <StatCard label="กำลังร่วมงาน" value={cActive} icon="campaign" tone="green" sub={`อยู่ในแคมเปญ Active ${totalActiveSlots} ที่นั่ง`}/>
        <StatCard label="เคยร่วมงานแล้ว" value={cWorked} icon="check" tone="teal" sub="พร้อมชวนกลับมาทำงานอีก"/>
        <StatCard label="ยังไม่เคยร่วมงาน" value={cNew} icon="plus" tone="amber" sub="Influencer ใหม่ในฐานข้อมูล"/>
      </div>

      {/* mix bar */}
      <div style={{ background:"var(--panel)", border:"1px solid var(--border)", borderRadius:12, padding:"16px 20px", marginBottom:28, boxShadow:"var(--shadow)" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:11 }}>
          <span style={{ fontSize:13, fontWeight:500, color:"var(--tx-2)" }}>สัดส่วนสถานะในฐานข้อมูล</span>
          <button onClick={()=>go("influencers")} style={{ fontSize:12.5, color:"var(--ac)", display:"inline-flex", alignItems:"center", gap:3 }}>
            ดูทั้งหมด <Icon name="chevron" size={13}/>
          </button>
        </div>
        <div style={{ display:"flex", height:10, borderRadius:5, overflow:"hidden", background:"var(--bg-2)" }}>
          {INF_STATUS_ORDER.map(k=>{
            const n = influencers.filter(f=>f.status===k).length;
            if(!n) return null;
            return <div key={k} title={`${INF_STATUS[k].th}: ${n}`} style={{ width:(n/total*100)+"%", background:tone(INF_STATUS[k].tone).fg, opacity:.85 }}/>;
          })}
        </div>
        <div style={{ display:"flex", gap:18, flexWrap:"wrap", marginTop:12 }}>
          {INF_STATUS_ORDER.map(k=>{
            const n = influencers.filter(f=>f.status===k).length;
            return (
              <div key={k} style={{ display:"flex", alignItems:"center", gap:7, fontSize:12.5 }}>
                <span style={{ width:9, height:9, borderRadius:3, background:tone(INF_STATUS[k].tone).fg }}/>
                <span style={{ color:"var(--tx-2)" }}>{INF_STATUS[k].th}</span>
                <span className="num" style={{ color:"var(--tx)", fontWeight:600 }}>{n}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* active campaigns */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <h2 style={{ fontSize:17, fontWeight:600, whiteSpace:"nowrap" }}>แคมเปญที่กำลัง Active</h2>
          <span style={{ background:"var(--green-bg)", color:"#0f9d63", border:"1px solid rgba(31,191,122,.32)", borderRadius:999, padding:"1px 9px", fontSize:12.5, fontWeight:600 }} className="num">{active.length}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={()=>go("campaigns")}>จัดการแคมเปญ <Icon name="chevron" size={14}/></Button>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {active.length ? active.map(c=> <CampaignSummaryRow key={c.id} c={c} onOpen={()=>go("campaigns", c.id)}/>)
          : <Empty icon="campaign" title="ยังไม่มีแคมเปญที่ Active" sub="สร้างแคมเปญใหม่ในเมนู Campaign"/>}
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard });
