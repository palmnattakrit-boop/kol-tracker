/* ============================================================
   groups.jsx — Groups management page
   ============================================================ */

function GroupCard({ group, infCount, onView, onEdit, onDelete, onManageMembers }) {
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 18px", boxShadow: "var(--shadow)", display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0, cursor: "pointer" }} onClick={onView}>
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>{group.name}</h3>
          <div style={{ fontSize: 13, color: "var(--tx-3)", marginTop: 4 }}>{infCount} Influencers</div>
          {group.description && <p style={{ fontSize: 12.5, color: "var(--tx-2)", marginTop: 6 }}>{group.description}</p>}
        </div>
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button onClick={onEdit} style={{ width: 30, height: 30, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--tx-3)", transition: "background .12s" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--hover)"; e.currentTarget.style.color = "var(--tx)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--tx-3)"; }}>
            <Icon name="edit" size={15} />
          </button>
          <button onClick={onDelete} style={{ width: 30, height: 30, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--tx-3)", transition: "background .12s" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--red-bg)"; e.currentTarget.style.color = "#ef9a9a"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--tx-3)"; }}>
            <Icon name="trash" size={15} />
          </button>
        </div>
      </div>
      <Button variant="default" size="sm" style={{ width: "100%" }} onClick={onManageMembers}>เพิ่ม / ลบ Influencer</Button>
    </div>
  );
}

function GroupForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name: "", description: "" });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const valid = form.name.trim().length > 0;

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Field label="ชื่อกลุ่ม" required>
          <TextInput value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="เช่น ลายสไตล์" />
        </Field>
        <Field label="คำอธิบาย">
          <TextArea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} placeholder="คำอธิบายกลุ่ม (ตัวเลือก)" />
        </Field>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
        <Button variant="ghost" onClick={onCancel}>ยกเลิก</Button>
        <Button variant="primary" disabled={!valid} style={!valid ? { opacity: .5, cursor: "not-allowed" } : {}}
          onClick={() => valid && onSave({ ...form })}>
          {initial ? "บันทึก" : "สร้างกลุ่ม"}
        </Button>
      </div>
    </>
  );
}

function Groups({ data, actions }) {
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [managingMembers, setManagingMembers] = useState(null);
  const [memberSelection, setMemberSelection] = useState({});
  const [viewingGroup, setViewingGroup] = useState(null);
  const [searchMembers, setSearchMembers] = useState("");

  const infCountByGroup = {};
  data.groups.forEach(g => infCountByGroup[g.id] = 0);
  data.influencers.forEach(inf => {
    (inf.groups || []).forEach(gid => {
      if (infCountByGroup[gid] !== undefined) infCountByGroup[gid]++;
    });
  });

  const openManageMembers = (group) => {
    const selected = {};
    data.influencers.forEach(inf => {
      selected[inf.id] = (inf.groups || []).includes(group.id);
    });
    setMemberSelection(selected);
    setManagingMembers(group);
  };

  const saveMembers = () => {
    if (!managingMembers) return;
    data.influencers.forEach(inf => {
      const wasInGroup = (inf.groups || []).includes(managingMembers.id);
      const isChecked = memberSelection[inf.id];
      if (isChecked && !wasInGroup) actions.addInfluencerToGroup(inf.id, managingMembers.id);
      else if (!isChecked && wasInGroup) actions.removeInfluencerFromGroup(inf.id, managingMembers.id);
    });
    setManagingMembers(null);
  };

  return (
    <div className="fade-in" style={{ padding: "22px 32px 60px", maxWidth: 1180, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: 23, fontWeight: 600 }}>กลุ่ม Influencers</h1>
          <p style={{ color: "var(--tx-3)", fontSize: 13.5, marginTop: 3 }}>จัดกลุ่ม Influencers เพื่อหาง่ายๆ ตอนใช้ใน Campaign</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>สร้างกลุ่ม</Button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14, marginTop: 22 }}>
        {data.groups.length ? data.groups.map(g => (
          <GroupCard key={g.id} group={g} infCount={infCountByGroup[g.id] || 0}
            onView={() => setViewingGroup(g)} onEdit={() => setEditing(g)} onDelete={() => setConfirm(g)} onManageMembers={() => openManageMembers(g)} />
        )) : <Empty icon="people" title="ยังไม่มีกลุ่ม" sub="สร้างกลุ่มใหม่เพื่อจัดกลุ่ม Influencers" />}
      </div>

      {/* Modals */}
      <Modal open={creating} onClose={() => setCreating(false)} width={500} title="สร้างกลุ่มใหม่">
        {creating && <GroupForm onCancel={() => setCreating(false)}
          onSave={(form) => { actions.createGroup(form.name, form.description); setCreating(false); }} />}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} width={500} title="แก้ไขกลุ่ม">
        {editing && <GroupForm initial={editing} onCancel={() => setEditing(null)}
          onSave={(form) => { actions.updateGroup(editing.id, { name: form.name, description: form.description }); setEditing(null); }} />}
      </Modal>

      <Modal open={!!managingMembers} onClose={() => { setManagingMembers(null); setSearchMembers(""); }} width={600} title={managingMembers ? `เพิ่ม Influencer ใน "${managingMembers.name}"` : ""}>
        {managingMembers && (
          <>
            <div style={{ marginBottom: 16 }}>
              <SearchInput value={searchMembers} onChange={e => setSearchMembers(e.target.value)} placeholder="ค้นหา Influencer..." />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 350, overflowY: "auto", marginBottom: 20 }}>
              {data.influencers.filter(inf => inf.name.toLowerCase().includes(searchMembers.toLowerCase())).map(inf => (
                <label key={inf.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px", borderRadius: 8, background: "var(--hover)", cursor: "pointer" }}>
                  <input type="checkbox" checked={memberSelection[inf.id] || false} onChange={e => setMemberSelection(s => ({ ...s, [inf.id]: e.target.checked }))} style={{ cursor: "pointer" }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{inf.name}</div>
                    <div style={{ fontSize: 12, color: "var(--tx-3)" }}>{inf.category || "—"}</div>
                  </div>
                </label>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <Button variant="ghost" onClick={() => { setManagingMembers(null); setSearchMembers(""); }}>ยกเลิก</Button>
              <Button variant="primary" onClick={saveMembers}>บันทึก</Button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmDialog open={!!confirm} title="ลบกลุ่ม" confirmLabel="ลบ"
        message={confirm ? `ต้องการลบกลุ่ม "${confirm.name}" ใช่หรือไม่?` : ""}
        onCancel={() => setConfirm(null)} onConfirm={() => { actions.deleteGroup(confirm.id); setConfirm(null); }} />

      {viewingGroup && (
        <Modal open={!!viewingGroup} onClose={() => setViewingGroup(null)} width={500} title={viewingGroup.name}>
          <div style={{ marginBottom: 20 }}>
            {viewingGroup.description && <p style={{ color: "var(--tx-2)", marginBottom: 16 }}>{viewingGroup.description}</p>}
            <div style={{ fontSize: 13, color: "var(--tx-3)", marginBottom: 16 }}>
              รวม {data.influencers.filter(inf => (inf.groups || []).includes(viewingGroup.id)).length} Influencers
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 350, overflowY: "auto" }}>
            {data.influencers.filter(inf => (inf.groups || []).includes(viewingGroup.id)).length ? (
              data.influencers.filter(inf => (inf.groups || []).includes(viewingGroup.id)).map(inf => (
                <div key={inf.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "var(--hover)", borderRadius: 8 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{inf.name}</div>
                    <div style={{ fontSize: 12, color: "var(--tx-3)" }}>{inf.category || "—"}</div>
                  </div>
                  <button onClick={() => actions.removeInfluencerFromGroup(inf.id, viewingGroup.id)}
                    style={{ padding: "4px 8px", borderRadius: 6, background: "var(--red-bg)", color: "#ef9a9a", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500 }}>
                    ลบ
                  </button>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", padding: "20px", color: "var(--tx-3)" }}>ยังไม่มี Influencer ในกลุ่มนี้</div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

Object.assign(window, { Groups, GroupForm, GroupCard });
