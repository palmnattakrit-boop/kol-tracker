/* ============================================================
   app.jsx — shell, sidebar, routing, state + Supabase sync (async)
   ============================================================ */

function Sidebar({ route, go, counts, onReset }) {
  const items = [
  { key: "dashboard", label: "Dashboard", icon: "dashboard" },
  { key: "campaigns", label: "Campaigns", icon: "campaign", badge: counts.activeCampaigns },
  { key: "influencers", label: "KOL KOC", icon: "people", badge: counts.influencers },
  { key: "groups", label: "Groups", icon: "people", badge: counts.groups }];

  return (
    <aside style={{ width: 236, flex: "0 0 auto", background: "#fbfcfe", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ padding: "20px 18px 14px", display: "flex", alignItems: "center", gap: 11 }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(150deg,var(--ac),#3f6fe0)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 15, boxShadow: "0 2px 10px -2px var(--ac)" }}>K</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-.01em" }}>KOL Tracker</div>
          <div style={{ fontSize: 11.5, color: "var(--tx-3)" }}>ระบบติดตามงาน Influencer</div>
        </div>
      </div>

      <nav style={{ padding: "6px 12px", display: "flex", flexDirection: "column", gap: 3 }}>
        {items.map((it) => {const on = route.page === it.key;return (
            <button key={it.key} onClick={() => go(it.key)} style={{ display: "flex", alignItems: "center", gap: 11, padding: "9px 12px", borderRadius: 9,
              background: on ? "var(--ac-dim)" : "transparent", color: on ? "var(--ac)" : "var(--tx-2)", fontWeight: on ? 600 : 500, fontSize: 14, position: "relative", transition: "background .12s, color .12s" }}
            onMouseEnter={(e) => {if (!on) {e.currentTarget.style.background = "var(--hover)";e.currentTarget.style.color = "var(--tx)";}}}
            onMouseLeave={(e) => {if (!on) {e.currentTarget.style.background = "transparent";e.currentTarget.style.color = "var(--tx-2)";}}}>
            {on && <span style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: 3, borderRadius: 3, background: "var(--ac)" }} />}
            <Icon name={it.icon} size={18} />
            <span style={{ flex: 1, textAlign: "left" }}>{it.label}</span>
            {it.badge != null && <span className="num" style={{ fontSize: 11.5, color: on ? "var(--ac)" : "var(--tx-3)", background: on ? "rgba(47,107,255,.12)" : "var(--panel-2)", borderRadius: 999, padding: "1px 7px", minWidth: 22, textAlign: "center" }}>{it.badge}</span>}
          </button>);
        })}
      </nav>

      <div style={{ marginTop: "auto", padding: "14px 16px", borderTop: "1px solid var(--border-soft)" }}>
        <button onClick={onReset} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--tx-3)", padding: "6px 8px", borderRadius: 7, width: "100%" }}
        onMouseEnter={(e) => {e.currentTarget.style.background = "var(--hover)";e.currentTarget.style.color = "var(--tx-2)";}} onMouseLeave={(e) => {e.currentTarget.style.background = "transparent";e.currentTarget.style.color = "var(--tx-3)";}}>
          <Icon name="reset" size={14} /> รีเซ็ตข้อมูลตัวอย่าง
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "10px 8px 2px" }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: "var(--panel-2)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--tx-2)", fontSize: 13, fontWeight: 600 }}>A</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap" }}>Admin Marketing</div>
            <div style={{ fontSize: 11, color: "var(--tx-faint)" }}>admin@company.co.th</div>
          </div>
        </div>
      </div>
    </aside>);

}

/* ---- helper: convert camelCase → snake_case for Supabase ---- */
const toDbInfluencer = (inf) => ({
  id: inf.id,
  name: inf.name,
  phone: inf.phone,
  line_id: inf.lineId,
  facebook_url: inf.facebookUrl,
  tiktok_url: inf.tiktokUrl,
  followers: inf.followers,
  category: inf.category,
  rate: inf.rate,
  status: inf.status,
  rate_card: inf.rateCard,
  note: inf.note
});

const fromDbInfluencer = (row) => ({
  id: row.id,
  name: row.name,
  phone: row.phone,
  lineId: row.line_id,
  facebookUrl: row.facebook_url,
  tiktokUrl: row.tiktok_url,
  followers: row.followers,
  category: row.category,
  rate: row.rate,
  status: row.status,
  rateCard: row.rate_card,
  note: row.note,
  groups: []
});

const toDbGroup = (grp) => ({
  id: grp.id,
  name: grp.name,
  description: grp.description || ""
});

const fromDbGroup = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  influencerCount: row.influencerCount || 0
});

function App() {
  const [data, setData] = useState({ influencers: [], campaigns: [], groups: [] });
  const [route, setRoute] = useState({ page: "dashboard", id: null });
  const [resetAsk, setResetAsk] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load data from Supabase on mount
  useEffect(() => {
    (async () => {
      try {
        const [infRes, cmpRes, grpRes, infGrpRes] = await Promise.all([
          supabase.from('influencers').select('*'),
          supabase.from('campaigns').select('*'),
          supabase.from('groups').select('*'),
          supabase.from('influencer_groups').select('*')
        ]);

        if (infRes.data && cmpRes.data && grpRes.data) {
          const campaigns = cmpRes.data;
          const groups = grpRes.data || [];
          const infGroups = infGrpRes.data || [];

          // Map influencer groups
          const infGroupMap = {};
          infGroups.forEach(ig => {
            if (!infGroupMap[ig.influencer_id]) infGroupMap[ig.influencer_id] = [];
            infGroupMap[ig.influencer_id].push(ig.group_id);
          });

          // Load campaign members for each campaign
          const withMembers = await Promise.all(
            campaigns.map(async (c) => {
              const { data: members } = await supabase
                .from('campaign_members')
                .select('*')
                .eq('campaign_id', c.id);
              return { ...c, members: members ? members.map(m => ({ influencerId: m.influencer_id, stage: m.stage, rate: m.rate, budget: m.budget || 0, clip: { tiktok: m.clip_tiktok, facebook: m.clip_facebook, instagram: m.clip_instagram }, note: m.note })) : [] };
            })
          );

          const influencers = (infRes.data || []).map(inf => ({
            ...fromDbInfluencer(inf),
            groups: infGroupMap[inf.id] || []
          }));

          setData({ influencers, campaigns: withMembers, groups });
        }
      } catch (e) {
        console.error('Load error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const go = useCallback((page, id = null) => {setRoute({ page, id });const m = document.getElementById("main-scroll");if (m) m.scrollTop = 0;}, []);

  /* ---- actions with proper Supabase sync ---- */
  const actions = useMemo(() => ({
    addInfluencer: async (inf) => {
      const id = uid("inf");
      const newInf = { ...inf, id };
      console.log('Adding influencer:', newInf);
      try {
        const { data, error } = await supabase.from('influencers').insert([toDbInfluencer(newInf)]);
        if (error) {
          console.error('Supabase insert error:', error);
          return;
        }
        console.log('Insert success:', data);
        setData((d) => ({ ...d, influencers: [newInf, ...d.influencers] }));
      } catch (e) {
        console.error('Add influencer exception:', e);
      }
    },
    updateInfluencer: async (id, patch) => {
      try {
        const dbPatch = {};
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.phone !== undefined) dbPatch.phone = patch.phone;
        if (patch.lineId !== undefined) dbPatch.line_id = patch.lineId;
        if (patch.facebookUrl !== undefined) dbPatch.facebook_url = patch.facebookUrl;
        if (patch.tiktokUrl !== undefined) dbPatch.tiktok_url = patch.tiktokUrl;
        if (patch.followers !== undefined) dbPatch.followers = patch.followers;
        if (patch.category !== undefined) dbPatch.category = patch.category;
        if (patch.rate !== undefined) dbPatch.rate = patch.rate;
        if (patch.status !== undefined) dbPatch.status = patch.status;
        if (patch.rateCard !== undefined) dbPatch.rate_card = patch.rateCard;
        if (patch.note !== undefined) dbPatch.note = patch.note;

        await supabase.from('influencers').update(dbPatch).eq('id', id);
        setData((d) => ({ ...d, influencers: d.influencers.map((f) => f.id === id ? { ...f, ...patch } : f) }));
      } catch (e) {
        console.error('Update influencer error:', e);
      }
    },
    deleteInfluencer: async (id) => {
      try {
        await supabase.from('influencers').delete().eq('id', id);
        await supabase.from('campaign_members').delete().eq('influencer_id', id);
        setData((d) => ({ influencers: d.influencers.filter((f) => f.id !== id),
          campaigns: d.campaigns.map((c) => ({ ...c, members: c.members.filter((m) => m.influencerId !== id) })) }));
      } catch (e) {
        console.error('Delete influencer error:', e);
      }
    },

    addCampaign: async (c) => {
      const id = uid("cmp");
      const newCmp = { ...c, id, members: [], budget: c.budget || 0 };
      try {
        await supabase.from('campaigns').insert([{ id, name: c.name, product: c.product, status: c.status, start_date: c.start, end_date: c.end, target: c.target, budget: c.budget || 0, note: c.note }]);
        setData((d) => ({ ...d, campaigns: [newCmp, ...d.campaigns] }));
      } catch (e) {
        console.error('Add campaign error:', e);
      }
    },
    updateCampaign: async (id, patch) => {
      try {
        const dbPatch = {};
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.product !== undefined) dbPatch.product = patch.product;
        if (patch.status !== undefined) dbPatch.status = patch.status;
        if (patch.start !== undefined) dbPatch.start_date = patch.start;
        if (patch.end !== undefined) dbPatch.end_date = patch.end;
        if (patch.target !== undefined) dbPatch.target = patch.target;
        if (patch.budget !== undefined) dbPatch.budget = patch.budget;
        if (patch.note !== undefined) dbPatch.note = patch.note;

        await supabase.from('campaigns').update(dbPatch).eq('id', id);
        setData((d) => ({ ...d, campaigns: d.campaigns.map((c) => c.id === id ? { ...c, ...patch } : c) }));
      } catch (e) {
        console.error('Update campaign error:', e);
      }
    },
    deleteCampaign: async (id) => {
      try {
        await supabase.from('campaigns').delete().eq('id', id);
        setData((d) => ({ ...d, campaigns: d.campaigns.filter((c) => c.id !== id) }));
      } catch (e) {
        console.error('Delete campaign error:', e);
      }
    },

    addMembers: async (cid, members) => {
      try {
        const campaign = data.campaigns.find(c => c.id === cid);
        const existing = new Set(campaign.members.map((m) => m.influencerId));
        const newMembers = [];
        const membersToInsert = [];

        members.forEach((member) => {
          const id = member.influencerId || member;
          const budget = member.budget || 0;
          if (!existing.has(id)) {
            const f = data.influencers.find((x) => x.id === id);
            const mid = uid("member");
            membersToInsert.push({ id: mid, campaign_id: cid, influencer_id: id, stage: "contact", rate: f ? f.rate : 0, budget: budget, clip_tiktok: "", clip_facebook: "", clip_instagram: "", note: "" });
            newMembers.push({ influencerId: id, stage: "contact", rate: f ? f.rate : 0, budget: budget, clip: {}, note: "" });
          }
        });

        if (membersToInsert.length > 0) {
          await supabase.from('campaign_members').insert(membersToInsert);
          setData((d) => ({ ...d, campaigns: d.campaigns.map((c) => c.id !== cid ? c : { ...c, members: [...c.members, ...newMembers] }) }));
        }
      } catch (e) {
        console.error('Add members error:', e);
      }
    },
    updateMember: async (cid, iid, patch) => {
      try {
        const dbPatch = {};
        if (patch.stage !== undefined) dbPatch.stage = patch.stage;
        if (patch.rate !== undefined) dbPatch.rate = patch.rate;
        if (patch.budget !== undefined) dbPatch.budget = patch.budget;
        if (patch.clip) {
          dbPatch.clip_tiktok = patch.clip.tiktok || "";
          dbPatch.clip_facebook = patch.clip.facebook || "";
          dbPatch.clip_instagram = patch.clip.instagram || "";
        }
        if (patch.note !== undefined) dbPatch.note = patch.note;

        await supabase.from('campaign_members').update(dbPatch).eq('campaign_id', cid).eq('influencer_id', iid);
        setData((d) => ({ ...d, campaigns: d.campaigns.map((c) => c.id !== cid ? c : { ...c, members: c.members.map((m) => m.influencerId === iid ? { ...m, ...patch } : m) }) }));
      } catch (e) {
        console.error('Update member error:', e);
      }
    },
    removeMember: async (cid, iid) => {
      try {
        await supabase.from('campaign_members').delete().eq('campaign_id', cid).eq('influencer_id', iid);
        setData((d) => ({ ...d, campaigns: d.campaigns.map((c) => c.id !== cid ? c : { ...c, members: c.members.filter((m) => m.influencerId !== iid) }) }));
      } catch (e) {
        console.error('Remove member error:', e);
      }
    },

    // Group actions
    createGroup: async (name, description) => {
      const id = uid("grp");
      const newGroup = { id, name, description, influencerCount: 0 };
      try {
        await supabase.from('groups').insert([toDbGroup(newGroup)]);
        setData((d) => ({ ...d, groups: [newGroup, ...d.groups] }));
      } catch (e) {
        console.error('Create group error:', e);
      }
    },
    addInfluencerToGroup: async (influencerId, groupId) => {
      const id = uid("ig");
      try {
        await supabase.from('influencer_groups').insert([{ id, influencer_id: influencerId, group_id: groupId }]);
        setData((d) => ({
          ...d,
          influencers: d.influencers.map(inf => inf.id === influencerId ? { ...inf, groups: [...(inf.groups || []), groupId] } : inf)
        }));
      } catch (e) {
        console.error('Add to group error:', e);
      }
    },
    removeInfluencerFromGroup: async (influencerId, groupId) => {
      try {
        await supabase.from('influencer_groups').delete().eq('influencer_id', influencerId).eq('group_id', groupId);
        setData((d) => ({
          ...d,
          influencers: d.influencers.map(inf => inf.id === influencerId ? { ...inf, groups: (inf.groups || []).filter(g => g !== groupId) } : inf)
        }));
      } catch (e) {
        console.error('Remove from group error:', e);
      }
    },
    updateGroup: async (groupId, patch) => {
      try {
        const dbPatch = {};
        if (patch.name !== undefined) dbPatch.name = patch.name;
        if (patch.description !== undefined) dbPatch.description = patch.description;
        await supabase.from('groups').update(dbPatch).eq('id', groupId);
        setData((d) => ({ ...d, groups: d.groups.map(g => g.id === groupId ? { ...g, ...patch } : g) }));
      } catch (e) {
        console.error('Update group error:', e);
      }
    },
    deleteGroup: async (groupId) => {
      try {
        await supabase.from('groups').delete().eq('id', groupId);
        await supabase.from('influencer_groups').delete().eq('group_id', groupId);
        setData((d) => ({
          ...d,
          groups: d.groups.filter(g => g.id !== groupId),
          influencers: d.influencers.map(inf => ({ ...inf, groups: (inf.groups || []).filter(g => g !== groupId) }))
        }));
      } catch (e) {
        console.error('Delete group error:', e);
      }
    }
  }), [data.campaigns, data.influencers, data.groups]);

  const counts = {
    influencers: data.influencers.length,
    activeCampaigns: data.campaigns.length,
    groups: data.groups.length
  };

  const activeCampaign = route.page === "campaigns" && route.id ? data.campaigns.find((c) => c.id === route.id) : null;

  const handleReset = async () => {
    try {
      await supabase.from('campaign_members').delete().neq('id', '');
      await supabase.from('campaigns').delete().neq('id', '');
      await supabase.from('influencers').delete().neq('id', '');

      const fresh = seed();

      await supabase.from('influencers').insert(fresh.influencers.map(toDbInfluencer));

      const campaignsData = fresh.campaigns.map(c => ({ id: c.id, name: c.name, product: c.product, status: c.status, start_date: c.start, end_date: c.end, target: c.target, note: c.note }));
      await supabase.from('campaigns').insert(campaignsData);

      const membersData = [];
      fresh.campaigns.forEach(c => {
        c.members.forEach(m => {
          membersData.push({ id: uid('member'), campaign_id: c.id, influencer_id: m.influencerId, stage: m.stage, rate: m.rate, clip_tiktok: m.clip?.tiktok || "", clip_facebook: m.clip?.facebook || "", clip_instagram: m.clip?.instagram || "", note: m.note });
        });
      });

      if (membersData.length > 0) {
        await supabase.from('campaign_members').insert(membersData);
      }

      setData(fresh);
      setRoute({ page: "dashboard", id: null });
    } catch (e) {
      console.error('Reset error:', e);
    }
    setResetAsk(false);
  };

  if (loading) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "var(--tx-3)" }}>กำลังโหลด...</div>;
  }

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Sidebar route={route} go={go} counts={counts} onReset={() => setResetAsk(true)} />
      <main id="main-scroll" style={{ flex: 1, overflow: "auto", height: "100%", position: "relative" }}>
        {route.page === "dashboard" && <Dashboard data={data} go={go} />}
        {route.page === "influencers" && <Influencers data={data} actions={actions} />}
        {route.page === "groups" && <Groups data={data} actions={actions} />}
        {route.page === "campaigns" && (activeCampaign ?
        <CampaignDetail campaign={activeCampaign} data={data} actions={actions} onBack={() => go("campaigns")} /> :
        <CampaignList data={data} actions={actions} onOpen={(id) => go("campaigns", id)} />)}
      </main>

      <ConfirmDialog open={resetAsk} title="รีเซ็ตข้อมูลตัวอย่าง" confirmLabel="รีเซ็ต"
      message="ระบบจะลบข้อมูลทั้งหมดและสร้างข้อมูลตัวอย่างชุดใหม่ ต้องการดำเนินการต่อหรือไม่?"
      onCancel={() => setResetAsk(false)} onConfirm={handleReset} />
    </div>);

}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
