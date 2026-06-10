/* ============================================================
   data.js — constants, sample data, persistent store
   ============================================================ */

/* ---------- option sets ---------- */
const CATEGORIES = [
  { key: "automotive", th: "ยานยนต์",      en: "Automotive" },
  { key: "home",       th: "บ้าน",          en: "Home" },
  { key: "beauty",     th: "ความงาม",       en: "Beauty" },
  { key: "pet",        th: "สัตว์เลี้ยง",    en: "Pet" },
  { key: "momkids",    th: "แม่และเด็ก",     en: "Mom & Kids" },
  { key: "lifestyle",  th: "ไลฟ์สไตล์",      en: "Lifestyle" },
  { key: "food",       th: "อาหาร",         en: "Food" },
  { key: "other",      th: "อื่น ๆ",         en: "Other" },
];

// influencer database status
const INF_STATUS = {
  new:     { th: "ใหม่",         en: "New",          tone: "blue" },
  active:  { th: "กำลังร่วมงาน",  en: "Active",       tone: "green" },
  worked:  { th: "เคยร่วมงาน",   en: "Worked Before", tone: "teal" },
  inactive:{ th: "พัก",          en: "Inactive",     tone: "slate" },
  blacklist:{ th: "แบล็กลิสต์",   en: "Blacklist",    tone: "red" },
};
const INF_STATUS_ORDER = ["new", "active", "worked", "inactive", "blacklist"];

// campaign status
const CMP_STATUS = {
  draft:    { th: "ร่าง",        en: "Draft",     tone: "slate" },
  active:   { th: "กำลังทำงาน",   en: "Active",    tone: "green" },
  completed:{ th: "เสร็จสิ้น",    en: "Completed", tone: "blue" },
  cancelled:{ th: "ยกเลิก",      en: "Cancelled", tone: "red" },
};
const CMP_STATUS_ORDER = ["draft", "active", "completed", "cancelled"];

// influencer-within-campaign pipeline status
const STAGE = {
  contact: { th: "กำลังติดต่อ",  en: "Contacting",   tone: "amber"  },
  pay:     { th: "รอจ่ายเงิน",   en: "Awaiting pay", tone: "orange" },
  making:  { th: "กำลังทำคลิป",   en: "Making clip",  tone: "violet" },
  posted:  { th: "ลงคลิปแล้ว",   en: "Posted",       tone: "green"  },
};
const STAGE_ORDER = ["contact", "pay", "making", "posted"];

/* ---------- sample data generation ---------- */
const TH_FIRST = ["น้องมุก","พี่บอล","เจได","ครีม","มายมิ้นท์","ป๋อง","ฟ้าใส","แบงค์","ตูน","หนูนา","กานต์","เบนซ์","พลอย","อาร์ม","ก้อย","ภูมิ","แพรว","นนท์","จูน","ตั๊ก","ออม","เก้า","ใบเฟิร์น","โดนัท","มะปราง","กระต่าย","ปาล์ม","ขนมจีน","ไอซ์","ตาล","เพชร","หมิว","วุ้นเส้น","น้ำหวาน","เจมส์","กบ","ดิว","มิ้นต์","แตงโม","โอ๊ต","ปลื้ม","เนย","ฝ้าย","กิ๊ฟ","นิว","ปุ๊กกี้","เฟรม","มะนาว","ซี","แพน"];
const TH_HANDLE = ["review","daily","family","life","studio","official","th","world","diary","club","story","lab","home","kitchen","garage","care","style","journal","gang","space"];
const NOTES_POOL = ["คุยง่าย ตอบไว","ขอเรทเพิ่มได้ถ้างานเยอะ","เคยทำให้แบรนด์ใหญ่มาก่อน","ต้องนัดล่วงหน้า 1 สัปดาห์","เนื้อหาคุณภาพดี ยอดวิวสูง","ติดต่อผ่านไลน์สะดวกสุด","ขอตัวอย่างสินค้าก่อนรับงาน","ทำคลิปรีวิวสายแม่บ้านโดยเฉพาะ","สไตล์สนุก เข้าถึงวัยรุ่น","",""];

function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
function rint(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }
function pad(n){ return String(n).padStart(2,"0"); }

function genFollowers(){
  const r = Math.random();
  if (r < 0.5) return rint(8,99)*1000;       // 8k–99k
  if (r < 0.85) return rint(100,499)*1000;   // 100k–499k
  return rint(5,28)*100000;                   // 500k–2.8M
}
function rateCardText(rate){
  const tk = Math.round(rate/100)*100;
  const fb = Math.round(rate*0.7/100)*100;
  return `1 TikTok Video: ${tk.toLocaleString()} บาท\n1 Facebook Post: ${fb.toLocaleString()} บาท\n1 IG Story: ${Math.round(rate*0.35/100)*100} บาท`;
}

function buildInfluencers(n){
  const out = [];
  const usedHandles = new Set();
  for (let i=0;i<n;i++){
    const name = rnd(TH_FIRST);
    let handle;
    do { handle = name.replace(/[^a-z]/gi,"") || "kol"; handle = (rnd(["","x","",""])+ (name.length>3? "":"") ) + romanize(name) + "." + rnd(TH_HANDLE); } while(usedHandles.has(handle));
    usedHandles.add(handle);
    const cat = rnd(CATEGORIES).key;
    const followers = genFollowers();
    const rate = Math.max(500, Math.round(followers/1000*rint(8,22)/100)*100);
    const statusKey = weighted([["new",24],["active",20],["worked",34],["inactive",14],["blacklist",4]]);
    out.push({
      id: "inf_"+(i+1),
      name: name + " " + rnd(["รีวิว","แฟมิลี่","สตูดิโอ","เดลี่","ออฟฟิเชียล","ไดอารี่","แล็บ"]),
      phone: "08"+rint(0,9)+"-"+rint(100,999)+"-"+rint(1000,9999),
      lineId: "@"+handle.split(".")[0]+rint(1,99),
      facebookUrl: "facebook.com/"+handle,
      tiktokUrl: "tiktok.com/@"+handle,
      followers,
      category: cat,
      rate,
      status: statusKey,
      rateCard: rateCardText(rate),
      note: rnd(NOTES_POOL),
    });
  }
  return out;
}
function romanize(s){
  const map={"น้องมุก":"mook","พี่บอล":"ball","เจได":"jedi","ครีม":"cream","มายมิ้นท์":"mymint","ป๋อง":"pong","ฟ้าใส":"fasai","แบงค์":"bank","ตูน":"toon","หนูนา":"nuna","กานต์":"karn","เบนซ์":"benz","พลอย":"ploy","อาร์ม":"arm","ก้อย":"koi","ภูมิ":"poom","แพรว":"praew","นนท์":"non","จูน":"june","ตั๊ก":"tak","ออม":"aom","เก้า":"kao","ใบเฟิร์น":"fern","โดนัท":"donut","มะปราง":"maprang","กระต่าย":"rabbit","ปาล์ม":"palm","ขนมจีน":"kanomjeen","ไอซ์":"ice","ตาล":"tan","เพชร":"phet","หมิว":"miew","วุ้นเส้น":"woonsen","น้ำหวาน":"namwan","เจมส์":"james","กบ":"kob","ดิว":"dew","มิ้นต์":"mint","แตงโม":"tangmo","โอ๊ต":"oat","ปลื้ม":"pleum","เนย":"noey","ฝ้าย":"fai","กิ๊ฟ":"gift","นิว":"new","ปุ๊กกี้":"pookie","เฟรม":"frame","มะนาว":"manao","ซี":"cee","แพน":"pan"};
  return map[s]||"kol"+rint(1,999);
}
function weighted(pairs){
  const total = pairs.reduce((s,p)=>s+p[1],0);
  let r = Math.random()*total;
  for (const [k,w] of pairs){ if ((r-=w)<=0) return k; }
  return pairs[0][0];
}

/* campaigns */
const CAMPAIGN_SEED = [
  { name:"Sunwax Spray สเปรย์เคลือบสีรถ", product:"Sunwax Spray", status:"active",    start:"2026-05-20", end:"2026-06-25", target:42, note:"เน้นสาย Automotive และ Lifestyle ยอดวิวรวมเป้า 2 ล้าน" },
  { name:"GlowDew Serum เปิดตัวคอลใหม่",   product:"GlowDew Vitamin C Serum", status:"active", start:"2026-06-01", end:"2026-07-10", target:30, note:"สาย Beauty เป็นหลัก ขอคลิปก่อนวางขายจริง" },
  { name:"PawFresh อาหารแมวเกรดพรีเมียม",  product:"PawFresh Cat Food", status:"active",  start:"2026-05-28", end:"2026-06-30", target:24, note:"สาย Pet รีวิวแมวกินจริง" },
  { name:"KrobKrua Cleaner น้ำยาทำความสะอาด", product:"KrobKrua Multi Cleaner", status:"active", start:"2026-06-05", end:"2026-07-15", target:20, note:"สายแม่บ้าน/Home" },
  { name:"BabySoft ผ้าอ้อมรุ่นใหม่",       product:"BabySoft Pants L", status:"draft",     start:"2026-07-01", end:"2026-08-01", target:18, note:"กำลังร่างบรีฟ สาย Mom & Kids" },
  { name:"SpicyBite ซอสพริกเกาหลี",        product:"SpicyBite Gochujang", status:"completed", start:"2026-03-10", end:"2026-04-20", target:25, note:"จบแคมเปญแล้ว ยอดขายโต 38%" },
  { name:"RideOn น้ำมันเครื่องมอเตอร์ไซค์", product:"RideOn 10W-40", status:"completed",   start:"2026-02-01", end:"2026-03-15", target:16, note:"สายมอเตอร์ไซค์ จบงานเรียบร้อย" },
  { name:"ZenHome เครื่องฟอกอากาศ",        product:"ZenHome Air Purifier", status:"cancelled", start:"2026-04-01", end:"2026-05-01", target:15, note:"ยกเลิกเพราะสินค้าเลื่อนวางขาย" },
];

function buildCampaigns(influencers){
  return CAMPAIGN_SEED.map((c,i)=>{
    const id = "cmp_"+(i+1);
    let members = [];
    if (c.status !== "draft"){
      // pick members from influencers (avoid blacklist)
      const pool = influencers.filter(f=>f.status!=="blacklist").slice();
      shuffle(pool);
      const count = c.status==="cancelled" ? rint(3,6)
                  : c.status==="completed" ? Math.min(c.target, rint(c.target-4, c.target))
                  : rint(Math.floor(c.target*0.55), Math.floor(c.target*0.85));
      const chosen = pool.slice(0, count);
      members = chosen.map(f=>{
        let stage;
        if (c.status==="completed") stage = "posted";
        else if (c.status==="cancelled") stage = rnd(["contact","pay"]);
        else stage = weighted([["contact",30],["pay",14],["making",26],["posted",30]]);
        const clip = {};
        if (stage==="posted"){
          if (Math.random()<0.85) clip.tiktok = "tiktok.com/@"+f.tiktokUrl.split("@")[1]+"/video/"+rint(7100000000000000000,7399999999999999999);
          if (Math.random()<0.4) clip.facebook = f.facebookUrl+"/videos/"+rint(100000000,999999999);
          if (Math.random()<0.25) clip.instagram = "instagram.com/reel/C"+Math.random().toString(36).slice(2,10);
        }
        return {
          influencerId: f.id,
          stage,
          rate: f.rate,
          clip,
          note: Math.random()<0.25 ? rnd(NOTES_POOL) : "",
        };
      });
    }
    return { id, name:c.name, product:c.product, status:c.status, start:c.start, end:c.end, target:c.target, note:c.note, members };
  });
}
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } }

/* ---------- store ---------- */
const STORE_KEY = "kol_tracker_v1";

function seed(){
  const influencers = buildInfluencers(58);
  const campaigns = buildCampaigns(influencers);
  return { influencers, campaigns };
}

function loadData(){
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw){ const d = JSON.parse(raw); if (d && d.influencers && d.campaigns) return d; }
  } catch(e){}
  const fresh = seed();
  saveData(fresh);
  return fresh;
}
function saveData(d){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch(e){}
}
function resetData(){
  localStorage.removeItem(STORE_KEY);
  return loadData();
}

/* ---------- helpers ---------- */
function fmtFollowers(n){
  if (n>=1000000) return (n/1000000).toFixed(n%1000000===0?0:1)+"M";
  if (n>=1000) return Math.round(n/1000)+"K";
  return String(n);
}
function fmtBaht(n){ return "฿"+Number(n).toLocaleString("th-TH"); }
function fmtDate(iso){
  if (!iso) return "—";
  const [y,m,d] = iso.split("-");
  const months = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  return `${parseInt(d)} ${months[parseInt(m)-1]} ${(parseInt(y)+543)%100}`;
}
function catOf(key){ return CATEGORIES.find(c=>c.key===key) || CATEGORIES[CATEGORIES.length-1]; }
function uid(p){ return p+"_"+Date.now().toString(36)+Math.random().toString(36).slice(2,6); }

Object.assign(window, {
  CATEGORIES, INF_STATUS, INF_STATUS_ORDER, CMP_STATUS, CMP_STATUS_ORDER, STAGE, STAGE_ORDER,
  loadData, saveData, resetData,
  fmtFollowers, fmtBaht, fmtDate, catOf, uid,
});
