import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";

// ─── SEED DATA ────────────────────────────────────────────────────────────────

const CONTACTS_SEED = [
  { id:1,  name:'Sarah Chen',       initials:'SC', email:'sarah@techcorp.io',       phone:'+1 555-0101',       company:'TechCorp',         status:'active',   score:94, tags:['enterprise','hot-lead'],   lastContact:'2h ago',  source:'Website'    },
  { id:2,  name:'Marcus Williams',  initials:'MW', email:'m.williams@venture.co',    phone:'+1 555-0102',       company:'Venture Co',       status:'active',   score:78, tags:['mid-market'],              lastContact:'1d ago',  source:'LinkedIn'   },
  { id:3,  name:'Priya Kapoor',     initials:'PK', email:'priya@startups.in',        phone:'+91 98765-43210',   company:'StartupHub IN',    status:'pending',  score:65, tags:['startup','nurture'],        lastContact:'3d ago',  source:'Referral'   },
  { id:4,  name:'Diego Ramirez',    initials:'DR', email:'d.ramirez@mx.corp',        phone:'+52 55-1234-5678',  company:'MX Corp',          status:'inactive', score:41, tags:['cold'],                     lastContact:'2w ago',  source:'Campaign'   },
  { id:5,  name:'Emma Johansson',   initials:'EJ', email:'emma@nordic.se',           phone:'+46 70-123-4567',   company:'Nordic Solutions', status:'active',   score:88, tags:['enterprise','warm'],        lastContact:'5h ago',  source:'Website'    },
  { id:6,  name:"James O'Brien",    initials:'JO', email:'james@fintech.ie',         phone:'+353 87 123 4567',  company:'Dublin Fintech',   status:'active',   score:72, tags:['fintech','interested'],     lastContact:'1d ago',  source:'Webinar'    },
  { id:7,  name:'Yuki Tanaka',      initials:'YT', email:'yuki@jp-ventures.co',      phone:'+81 90-1234-5678',  company:'JP Ventures',      status:'pending',  score:55, tags:['prospect'],                 lastContact:'1w ago',  source:'Conference' },
  { id:8,  name:'Amira Hassan',     initials:'AH', email:'amira@cairo.tech',         phone:'+20 100-123-4567',  company:'Cairo Tech',       status:'active',   score:81, tags:['warm','demo-done'],         lastContact:'3h ago',  source:'Inbound'    },
];

const CAMPAIGNS_SEED = [
  { id:1, name:'Q1 Product Launch',        status:'active',    subject:"Introducing our game-changing feature",    sent:4821, opens:1928, clicks:387, openRate:39.99, clickRate:8.02,  date:'Mar 15', type:'email'     },
  { id:2, name:'Re-engagement: Cold Leads', status:'completed', subject:"We miss you — here's 20% off",            sent:2310, opens:648,  clicks:193, openRate:28.05, clickRate:8.35,  date:'Mar 10', type:'email'     },
  { id:3, name:'WhatsApp Product Demo',    status:'active',    subject:"🚀 See what's new in 2 minutes",           sent:890,  opens:712,  clicks:445, openRate:80.0,  clickRate:50.0,  date:'Mar 18', type:'whatsapp'  },
  { id:4, name:'Onboarding Drip Seq.',     status:'active',    subject:"Welcome — your account is ready",          sent:1204, opens:843,  clicks:271, openRate:70.02, clickRate:22.51, date:'Mar 1',  type:'email'     },
  { id:5, name:'Enterprise Q2 Outreach',   status:'draft',     subject:"Custom solution for {{company}}",          sent:0,    opens:0,    clicks:0,   openRate:0,     clickRate:0,     date:'Mar 20', type:'email'     },
];

const AUTOMATIONS_SEED = [
  { id:1, name:'New Lead Welcome Sequence',  trigger:'Contact Created',        status:'active', runs:1842, lastRun:'2 min ago',  steps:5 },
  { id:2, name:'High Score → Sales Alert',   trigger:'Score ≥ 80',             status:'active', runs:234,  lastRun:'1 hour ago', steps:3 },
  { id:3, name:'Re-engagement (14 days)',    trigger:'No Activity (14d)',       status:'active', runs:891,  lastRun:'3 hours ago',steps:4 },
  { id:4, name:'WhatsApp Opt-in Follow-up',  trigger:'WA Message: "YES"',      status:'active', runs:445,  lastRun:'30 min ago', steps:3 },
  { id:5, name:'Post-Demo Email Nurture',    trigger:'Tag Added: demo-done',   status:'paused', runs:102,  lastRun:'2 days ago', steps:7 },
];

const EMAIL_CHART = [
  { m:'Oct', sent:12400, opens:4960,  clicks:992  },
  { m:'Nov', sent:15800, opens:6794,  clicks:1422 },
  { m:'Dec', sent:9200,  opens:3588,  clicks:644  },
  { m:'Jan', sent:18200, opens:8008,  clicks:1820 },
  { m:'Feb', sent:22100, opens:10387, clicks:2431 },
  { m:'Mar', sent:25400, opens:12192, clicks:3048 },
];

const GROWTH_CHART = [
  { w:'W1',n:1240 },{ w:'W2',n:1890 },{ w:'W3',n:2340 },{ w:'W4',n:3120 },
  { w:'W5',n:4580 },{ w:'W6',n:5920 },{ w:'W7',n:7340 },{ w:'W8',n:8821 },
];

const WA_TEMPLATES = [
  { id:1, name:'Welcome Message',       content:"Hi {{name}}! 👋 Welcome to {{company}}. We're excited to have you. Reply YES to learn more or STOP to opt out.",                     status:'approved', cat:'Marketing' },
  { id:2, name:'Product Demo Invite',   content:"Hi {{name}}, this is {{agent}} from {{company}}. Want a free 15-min demo? Reply DEMO to schedule or STOP to opt out.",               status:'approved', cat:'Marketing' },
  { id:3, name:'Follow-up (No Reply)',  content:"Hi {{name}}, just checking in! Did you get a chance to review our last message? Happy to answer any questions. 😊",                  status:'pending',  cat:'Utility'   },
  { id:4, name:'Appointment Reminder', content:"Reminder: Your demo with {{agent}} is at {{time}}. Reply CONFIRM to lock it in or RESCHEDULE to change.",                            status:'approved', cat:'Utility'   },
];

// ─── THEME ────────────────────────────────────────────────────────────────────

const C = {
  bg:'#05070d', card:'#090e1c', hover:'#0d1525',
  border:'#131e35', borderH:'#1e2e4a',
  blue:'#3b82f6',   blueD:'rgba(59,130,246,0.1)',   blueB:'rgba(59,130,246,0.3)',
  amber:'#f59e0b',  amberD:'rgba(245,158,11,0.1)',   amberB:'rgba(245,158,11,0.3)',
  green:'#10b981',  greenD:'rgba(16,185,129,0.1)',   greenB:'rgba(16,185,129,0.3)',
  red:'#f87171',    redD:'rgba(248,113,113,0.1)',     redB:'rgba(248,113,113,0.3)',
  violet:'#a78bfa', violetD:'rgba(167,139,250,0.1)',
  text:'#e2e8f0', sub:'#4e6080', muted:'#111827',
};

const NAV_ITEMS = [
  { id:'dashboard',  label:'Dashboard',  icon:'⌂',  group:'main'   },
  { id:'contacts',   label:'Contacts',   icon:'◎',  group:'main'   },
  { id:'campaigns',  label:'Campaigns',  icon:'◈',  group:'main'   },
  { id:'whatsapp',   label:'WhatsApp',   icon:'◉',  group:'main'   },
  { id:'automation', label:'Automation', icon:'⚡', group:'main'   },
  { id:'settings',   label:'Settings',   icon:'⚙',  group:'system' },
];

// ─── PRIMITIVES ───────────────────────────────────────────────────────────────

const inp = { width:'100%', background:C.bg, border:`1px solid ${C.border}`, borderRadius:8, padding:'10px 14px', color:C.text, fontSize:14, outline:'none', fontFamily:"'DM Sans',sans-serif", boxSizing:'border-box' };
const sel = { ...inp, cursor:'pointer' };

const Badge = ({ children, color=C.blue }) => (
  <span style={{ background:color+'22', color, border:`1px solid ${color}44`, borderRadius:4, padding:'2px 8px', fontSize:11, fontWeight:500, whiteSpace:'nowrap', fontFamily:"'DM Sans',sans-serif" }}>
    {children}
  </span>
);

const Dot = ({ status }) => {
  const m = { active:C.green, pending:C.amber, inactive:C.sub, paused:C.amber, completed:C.blue, draft:C.sub, approved:C.green };
  return <span style={{ width:7, height:7, borderRadius:'50%', background:m[status]||C.sub, display:'inline-block', marginRight:6, flexShrink:0 }} />;
};

const ScoreBar = ({ score }) => {
  const color = score>=80?C.green:score>=60?C.amber:C.red;
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
      <div style={{ width:56, height:3, background:C.muted, borderRadius:2, overflow:'hidden' }}>
        <div style={{ width:`${score}%`, height:'100%', background:color, borderRadius:2 }} />
      </div>
      <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color, minWidth:22 }}>{score}</span>
    </div>
  );
};

const Btn = ({ children, onClick, variant='primary', small, disabled, full, style:s={} }) => {
  const base = { border:'none', borderRadius:8, cursor:disabled?'not-allowed':'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:500, transition:'all 0.15s', display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, padding:small?'7px 14px':'10px 20px', fontSize:small?12:14, opacity:disabled?0.45:1, width:full?'100%':'auto', ...s };
  const V = {
    primary:  { background:C.blue,   color:'#fff'  },
    ghost:    { background:'transparent', color:C.sub, border:`1px solid ${C.border}` },
    danger:   { background:C.redD,   color:C.red,   border:`1px solid ${C.redB}`   },
    success:  { background:C.greenD, color:C.green, border:`1px solid ${C.greenB}` },
    amber:    { background:C.amberD, color:C.amber, border:`1px solid ${C.amberB}` },
    violet:   { background:C.violetD,color:C.violet,border:`1px solid ${C.violet}44` },
  };
  return <button style={{ ...base, ...V[variant] }} onClick={onClick} disabled={disabled}>{children}</button>;
};

const Modal = ({ title, onClose, children, wide }) => (
  <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:9999 }}>
    <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:28, width:wide?820:480, maxWidth:'95vw', maxHeight:'90vh', overflow:'auto', boxShadow:'0 30px 80px rgba(0,0,0,0.6)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:22 }}>
        <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:17, color:C.text }}>{title}</span>
        <button onClick={onClose} style={{ background:'none', border:'none', color:C.sub, cursor:'pointer', fontSize:22, lineHeight:1, padding:4 }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <label style={{ fontSize:12, color:C.sub, display:'block', marginBottom:6, fontWeight:500 }}>{label}</label>
    {children}
  </div>
);

const Divider = () => <div style={{ height:1, background:C.border, margin:'8px 0' }} />;

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────

const Sidebar = ({ view, setView, waConnected }) => (
  <aside style={{ width:220, minHeight:'100vh', height:'100vh', position:'sticky', top:0, background:C.card, borderRight:`1px solid ${C.border}`, display:'flex', flexDirection:'column', flexShrink:0 }}>
    <div style={{ padding:'26px 22px 20px', borderBottom:`1px solid ${C.border}` }}>
      <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:17, color:C.text, letterSpacing:-0.5 }}>
        <span style={{ color:C.blue, marginRight:6 }}>▲</span>NexusCRM
      </div>
      <div style={{ fontSize:11, color:C.sub, marginTop:3, fontFamily:"'JetBrains Mono',monospace" }}>v1.0 · self-hosted</div>
    </div>

    <nav style={{ flex:1, padding:'10px 10px' }}>
      {['main','system'].map(g => (
        <div key={g}>
          <div style={{ fontSize:9, color:C.sub, fontWeight:700, letterSpacing:1.2, padding:'10px 12px 6px', textTransform:'uppercase' }}>{g}</div>
          {NAV_ITEMS.filter(n=>n.group===g).map(n => {
            const active = view===n.id;
            return (
              <div key={n.id} onClick={()=>setView(n.id)} style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:8, cursor:'pointer', marginBottom:2, transition:'all 0.12s', background:active?C.blue+'18':'transparent', color:active?C.blue:C.sub, border:`1px solid ${active?C.blue+'30':'transparent'}`, fontSize:14, fontWeight:active?500:400 }}>
                <span style={{ fontSize:13, width:16, textAlign:'center' }}>{n.icon}</span>
                {n.label}
              </div>
            );
          })}
        </div>
      ))}
    </nav>

    <div style={{ padding:'14px 18px', borderTop:`1px solid ${C.border}` }}>
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:7 }}>
        <div style={{ width:6, height:6, borderRadius:'50%', background:C.green, boxShadow:`0 0 6px ${C.green}` }} />
        <span style={{ fontSize:11, color:C.sub }}>Brevo SMTP · active</span>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
        <div style={{ width:6, height:6, borderRadius:'50%', background:waConnected?C.green:C.amber, boxShadow:`0 0 6px ${waConnected?C.green:C.amber}` }} />
        <span style={{ fontSize:11, color:C.sub }}>{waConnected?'WhatsApp · connected':'WhatsApp · offline'}</span>
      </div>
    </div>
  </aside>
);

// ─── TOPBAR ──────────────────────────────────────────────────────────────────

const TITLES = { dashboard:'Dashboard', contacts:'Contacts', campaigns:'Campaigns', whatsapp:'WhatsApp', automation:'Automation', settings:'Settings' };

const TopBar = ({ view }) => (
  <div style={{ padding:'18px 32px', borderBottom:`1px solid ${C.border}`, background:C.bg, position:'sticky', top:0, zIndex:100, display:'flex', alignItems:'center', gap:16 }}>
    <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:21, color:C.text, margin:0, flex:1 }}>{TITLES[view]}</h1>
    <div style={{ display:'flex', gap:8, alignItems:'center' }}>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:11, color:C.sub, padding:'5px 10px', background:C.card, border:`1px solid ${C.border}`, borderRadius:6 }}>
        {new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
      </div>
      <div style={{ width:32, height:32, borderRadius:'50%', background:C.blueD, border:`1px solid ${C.blueB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:C.blue, fontWeight:700 }}>A</div>
    </div>
  </div>
);

// ─── DASHBOARD ───────────────────────────────────────────────────────────────

const Dashboard = ({ contacts }) => {
  const [aiState, setAiState] = useState({ loading:false, text:'', shown:false });

  const getInsights = async () => {
    setAiState({ loading:true, text:'', shown:true });
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514', max_tokens:700,
          messages:[{ role:'user', content:`You are a CRM growth analyst. Given these metrics:
- Total contacts: 8,821 (↑23% MoM)
- Email open rate: 47.9% (industry avg: 21.5%)  
- Email click rate: 12.0%
- Active campaigns: 3 (1 email drip, 1 broadcast, 1 WhatsApp)
- WhatsApp delivery rate: 94.2%, read rate: 80%, response rate: 50%
- Top campaign: "Onboarding Drip" at 70% open rate
- 4 automations active, 1 paused (Post-Demo Nurture)
- Contacts by status: 5 active, 2 pending, 1 inactive

Provide exactly 3 sharp, actionable insights numbered 1-3. Each insight: one bold title line, then 2 sentences of specific advice. Be direct, data-driven, and specific. No fluff.` }]
        })
      });
      const d = await res.json();
      setAiState({ loading:false, text: d.content?.filter(b=>b.type==='text').map(b=>b.text).join('')||'No response.', shown:true });
    } catch {
      setAiState({ loading:false, text:'Unable to connect to AI. Check your connection.', shown:true });
    }
  };

  const tt = { background:'#0d1525', border:`1px solid ${C.border}`, borderRadius:8, fontSize:12, color:C.text };

  const KPI = ({ label, value, sub, color, icon }) => (
    <div style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:'20px 22px', position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:-10, right:-10, width:70, height:70, background:color+'08', borderRadius:'50%' }} />
      <div style={{ fontSize:20, marginBottom:6 }}>{icon}</div>
      <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:30, fontWeight:500, color:C.text, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:12, color:C.sub, marginTop:6 }}>{label}</div>
      <div style={{ fontSize:11, color, marginTop:4 }}>{sub}</div>
    </div>
  );

  return (
    <div>
      <div style={{ display:'flex', gap:14, marginBottom:22 }}>
        <KPI label="Total Contacts"   value="8,821"  sub="↑ 23% this month"         color={C.blue}  icon="◎" />
        <KPI label="Email Open Rate"  value="47.9%"  sub="vs 21.5% industry avg"    color={C.green} icon="◈" />
        <KPI label="WA Delivery Rate" value="94.2%"  sub="890 messages this month"  color={C.amber} icon="◉" />
        <KPI label="Active Campaigns" value="3"      sub="2 email · 1 WhatsApp"     color={C.violet}icon="⚡"/>
      </div>

      <div style={{ display:'flex', gap:14, marginBottom:22 }}>
        <div style={{ flex:2, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:22 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
            <div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:14, color:C.text }}>Email Performance</div>
              <div style={{ fontSize:11, color:C.sub }}>Last 6 months</div>
            </div>
            <div style={{ display:'flex', gap:14, fontSize:11 }}>
              <span style={{ color:C.blue }}>● Sent</span>
              <span style={{ color:C.green }}>● Opens</span>
              <span style={{ color:C.amber }}>● Clicks</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={EMAIL_CHART} margin={{ top:0, right:0, left:-18, bottom:0 }}>
              <defs>
                <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.blue} stopOpacity={0.25}/><stop offset="95%" stopColor={C.blue} stopOpacity={0}/></linearGradient>
                <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={C.green} stopOpacity={0.25}/><stop offset="95%" stopColor={C.green} stopOpacity={0}/></linearGradient>
              </defs>
              <XAxis dataKey="m" tick={{ fill:C.sub, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:C.sub, fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt} />
              <Area type="monotone" dataKey="sent"   stroke={C.blue}  fill="url(#gb)" strokeWidth={2} />
              <Area type="monotone" dataKey="opens"  stroke={C.green} fill="url(#gg)" strokeWidth={2} />
              <Area type="monotone" dataKey="clicks" stroke={C.amber} fill="none"     strokeWidth={2} strokeDasharray="5 3" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:22 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:14, color:C.text, marginBottom:4 }}>Contact Growth</div>
          <div style={{ fontSize:11, color:C.sub, marginBottom:18 }}>Last 8 weeks</div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={GROWTH_CHART} margin={{ top:0, right:0, left:-18, bottom:0 }}>
              <XAxis dataKey="w" tick={{ fill:C.sub, fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:C.sub, fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tt} />
              <Bar dataKey="n" fill={C.blue} radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ display:'flex', gap:14 }}>
        <div style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:22 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:14, color:C.text }}>✦ AI Insights</div>
            <Btn small variant="violet" onClick={getInsights} disabled={aiState.loading}>
              {aiState.loading ? '⟳ Analyzing...' : '✦ Get Insights'}
            </Btn>
          </div>
          {!aiState.shown && (
            <div style={{ textAlign:'center', padding:'28px 0', color:C.sub, fontSize:13 }}>
              <div style={{ fontSize:36, marginBottom:12 }}>🧠</div>
              AI will analyze your CRM data and surface 3 actionable growth recommendations.
            </div>
          )}
          {aiState.shown && aiState.loading && (
            <div style={{ textAlign:'center', padding:'28px 0', color:C.sub, fontSize:13 }}>
              <div style={{ fontSize:24, marginBottom:8 }}>⟳</div>Analyzing your data...
            </div>
          )}
          {aiState.shown && !aiState.loading && (
            <div style={{ fontSize:13, color:C.text, lineHeight:1.85, whiteSpace:'pre-wrap', background:C.violetD, border:`1px solid ${C.violet}22`, borderRadius:10, padding:16 }}>
              {aiState.text}
            </div>
          )}
        </div>

        <div style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:22 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:14, color:C.text, marginBottom:16 }}>Recent Contacts</div>
          {contacts.slice(0,5).map((c,i) => (
            <div key={c.id} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 0', borderBottom:i<4?`1px solid ${C.border}`:'none' }}>
              <div style={{ width:32, height:32, borderRadius:'50%', background:C.blueD, border:`1px solid ${C.blueB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:C.blue, fontWeight:700, flexShrink:0 }}>{c.initials}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, color:C.text, fontWeight:500 }}>{c.name}</div>
                <div style={{ fontSize:11, color:C.sub }}>{c.company}</div>
              </div>
              <div style={{ fontSize:11, color:C.sub, minWidth:48, textAlign:'right' }}>{c.lastContact}</div>
              <ScoreBar score={c.score} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── CONTACTS ────────────────────────────────────────────────────────────────

const Contacts = ({ contacts, setContacts }) => {
  const [search, setSearch]       = useState('');
  const [filter, setFilter]       = useState('all');
  const [addModal, setAddModal]   = useState(false);
  const [detail, setDetail]       = useState(null);
  const [form, setForm]           = useState({ name:'', email:'', phone:'', company:'', status:'pending' });
  const [aiScore, setAiScore]     = useState({ loading:false, text:'', contact:null });

  const filtered = contacts.filter(c => {
    const q = search.toLowerCase();
    const matchQ = !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.company.toLowerCase().includes(q);
    const matchF = filter==='all' || c.status===filter;
    return matchQ && matchF;
  });

  const addContact = () => {
    if (!form.name || !form.email) return;
    const initials = form.name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
    setContacts(p => [{ ...form, id:Date.now(), initials, score:Math.floor(Math.random()*35)+25, tags:[], lastContact:'Just now', source:'Manual' }, ...p]);
    setAddModal(false);
    setForm({ name:'', email:'', phone:'', company:'', status:'pending' });
  };

  const explainScore = async (c) => {
    setAiScore({ loading:true, text:'', contact:c });
    setDetail(c);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514', max_tokens:300,
          messages:[{ role:'user', content:`Contact: ${c.name}, company: ${c.company}, source: ${c.source}, status: ${c.status}, tags: ${c.tags.join(', ')}, last contact: ${c.lastContact}. Their CRM score is ${c.score}/100. Explain this score in 2-3 short sentences and give 1 specific action to improve it. Be direct.` }]
        })
      });
      const d = await res.json();
      setAiScore({ loading:false, text:d.content?.filter(b=>b.type==='text').map(b=>b.text).join('')||'No response.', contact:c });
    } catch {
      setAiScore({ loading:false, text:'Error connecting to AI.', contact:c });
    }
  };

  const tabs = ['all','active','pending','inactive'];

  return (
    <div>
      <div style={{ display:'flex', gap:10, marginBottom:18, alignItems:'center', flexWrap:'wrap' }}>
        <div style={{ flex:1, minWidth:200, position:'relative' }}>
          <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:C.sub, fontSize:15 }}>⌕</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, email, company..." style={{ ...inp, paddingLeft:36 }} />
        </div>
        {tabs.map(t => {
          const count = t==='all'?contacts.length:contacts.filter(c=>c.status===t).length;
          return (
            <button key={t} onClick={()=>setFilter(t)} style={{ background:filter===t?C.blueD:'transparent', color:filter===t?C.blue:C.sub, border:`1px solid ${filter===t?C.blueB:C.border}`, borderRadius:8, padding:'8px 14px', cursor:'pointer', fontSize:13, fontFamily:"'DM Sans',sans-serif", fontWeight:filter===t?500:400, textTransform:'capitalize' }}>
              {t==='all'?`All (${count})`:t.charAt(0).toUpperCase()+t.slice(1)}{t!=='all'?` (${count})`:''}
            </button>
          );
        })}
        <Btn onClick={()=>setAddModal(true)}>+ Add Contact</Btn>
      </div>

      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ borderBottom:`1px solid ${C.border}` }}>
              {['Contact','Company','Phone','Score','Status','Tags','Last Contact',''].map(h=>(
                <th key={h} style={{ padding:'12px 16px', textAlign:'left', fontSize:10, color:C.sub, fontWeight:700, letterSpacing:0.8, textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c,i) => (
              <tr key={c.id} onClick={()=>setDetail(c)}
                style={{ borderBottom:i<filtered.length-1?`1px solid ${C.border}`:'none', cursor:'pointer', transition:'background 0.1s' }}
                onMouseEnter={e=>e.currentTarget.style.background=C.hover}
                onMouseLeave={e=>e.currentTarget.style.background='transparent'}
              >
                <td style={{ padding:'13px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:'50%', background:C.blueD, border:`1px solid ${C.blueB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:C.blue, fontWeight:700, flexShrink:0 }}>{c.initials}</div>
                    <div>
                      <div style={{ fontSize:13, color:C.text, fontWeight:500 }}>{c.name}</div>
                      <div style={{ fontSize:11, color:C.sub }}>{c.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding:'13px 16px', fontSize:13, color:C.sub }}>{c.company}</td>
                <td style={{ padding:'13px 16px', fontSize:11, color:C.sub, fontFamily:"'JetBrains Mono',monospace" }}>{c.phone}</td>
                <td style={{ padding:'13px 16px' }}><ScoreBar score={c.score} /></td>
                <td style={{ padding:'13px 16px' }}>
                  <div style={{ display:'flex', alignItems:'center' }}>
                    <Dot status={c.status} />
                    <span style={{ fontSize:12, color:C.sub, textTransform:'capitalize' }}>{c.status}</span>
                  </div>
                </td>
                <td style={{ padding:'13px 16px' }}>
                  <div style={{ display:'flex', gap:4, flexWrap:'wrap' }}>
                    {c.tags.slice(0,2).map(t=><Badge key={t} color={C.violet}>{t}</Badge>)}
                  </div>
                </td>
                <td style={{ padding:'13px 16px', fontSize:11, color:C.sub }}>{c.lastContact}</td>
                <td style={{ padding:'13px 16px' }}>
                  <div style={{ display:'flex', gap:4 }} onClick={e=>e.stopPropagation()}>
                    <Btn small variant="ghost" onClick={()=>setDetail(c)}>View</Btn>
                    <Btn small variant="danger" onClick={()=>setContacts(p=>p.filter(x=>x.id!==c.id))}>✕</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ padding:40, textAlign:'center', color:C.sub, fontSize:14 }}>No contacts found</div>}
      </div>
      <div style={{ fontSize:12, color:C.sub, marginTop:10, paddingLeft:4 }}>Showing {filtered.length} of {contacts.length} contacts</div>

      {addModal && (
        <Modal title="Add New Contact" onClose={()=>setAddModal(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[['Full Name *','name','Sarah Chen'],['Email *','email','sarah@company.com'],['Phone','phone','+1 555-0101'],['Company','company','Acme Corp']].map(([l,k,p])=>(
              <Field key={k} label={l}><input value={form[k]} onChange={e=>setForm(pv=>({...pv,[k]:e.target.value}))} placeholder={p} style={inp} /></Field>
            ))}
            <Field label="Status">
              <select value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))} style={sel}>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </Field>
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:4 }}>
              <Btn variant="ghost" onClick={()=>setAddModal(false)}>Cancel</Btn>
              <Btn onClick={addContact} disabled={!form.name||!form.email}>Add Contact</Btn>
            </div>
          </div>
        </Modal>
      )}

      {detail && (
        <Modal title="Contact Profile" onClose={()=>{ setDetail(null); setAiScore({loading:false,text:'',contact:null}); }}>
          <div style={{ display:'flex', gap:14, marginBottom:20 }}>
            <div style={{ width:52, height:52, borderRadius:'50%', background:C.blueD, border:`2px solid ${C.blueB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, color:C.blue, fontWeight:700, flexShrink:0 }}>{detail.initials}</div>
            <div>
              <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:18, color:C.text }}>{detail.name}</div>
              <div style={{ fontSize:13, color:C.sub }}>{detail.company} · {detail.source}</div>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
            {[['Email',detail.email],['Phone',detail.phone],['Status',detail.status],['Last Contact',detail.lastContact]].map(([l,v])=>(
              <div key={l} style={{ background:C.bg, borderRadius:8, padding:'10px 14px' }}>
                <div style={{ fontSize:10, color:C.sub, marginBottom:3, textTransform:'uppercase', letterSpacing:0.5 }}>{l}</div>
                <div style={{ fontSize:13, color:C.text }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ background:C.bg, borderRadius:8, padding:'12px 14px', marginBottom:16 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
              <div style={{ fontSize:10, color:C.sub, textTransform:'uppercase', letterSpacing:0.5 }}>Lead Score</div>
              <Btn small variant="violet" onClick={()=>explainScore(detail)} disabled={aiScore.loading}>
                {aiScore.loading?'⟳ Analyzing...':'✦ Explain Score'}
              </Btn>
            </div>
            <ScoreBar score={detail.score} />
            {aiScore.text && aiScore.contact?.id===detail.id && (
              <div style={{ marginTop:12, fontSize:12, color:C.text, lineHeight:1.75, background:C.violetD, borderRadius:8, padding:'10px 12px', border:`1px solid ${C.violet}22` }}>{aiScore.text}</div>
            )}
          </div>
          {detail.tags.length>0 && (
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:10, color:C.sub, marginBottom:8, textTransform:'uppercase', letterSpacing:0.5 }}>Tags</div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>{detail.tags.map(t=><Badge key={t} color={C.violet}>{t}</Badge>)}</div>
            </div>
          )}
          <div style={{ display:'flex', gap:8 }}>
            <Btn variant="success" small>✉ Email</Btn>
            <Btn variant="amber"   small>◉ WhatsApp</Btn>
            <Btn variant="ghost"   small onClick={()=>{ setDetail(null); setAiScore({loading:false,text:'',contact:null}); }}>Close</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── CAMPAIGNS ───────────────────────────────────────────────────────────────

const Campaigns = ({ campaigns, setCampaigns }) => {
  const [filter, setFilter] = useState('all');
  const [modal, setModal]   = useState(false);
  const [form, setForm]     = useState({ name:'', type:'email', subject:'', segment:'All Contacts' });
  const [aiGen, setAiGen]   = useState({ loading:false, text:'' });

  const filtered = campaigns.filter(c => filter==='all' || c.status===filter);
  const tabs = ['all','active','draft','completed'];

  const generateCopy = async () => {
    if (!form.name) return;
    setAiGen({ loading:true, text:'' });
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          model:'claude-sonnet-4-20250514', max_tokens:500,
          messages:[{ role:'user', content:`Generate marketing ${form.type==='email'?'email':'WhatsApp message'} copy for a campaign called "${form.name}". 

Format your response exactly like this:
SUBJECT: [60 char max subject line]
PREVIEW: [90 char max preview text]

BODY:
[3 short paragraphs, professional yet conversational, include a clear CTA]

Keep it crisp and high-converting.` }]
        })
      });
      const d = await res.json();
      const text = d.content?.filter(b=>b.type==='text').map(b=>b.text).join('')||'';
      setAiGen({ loading:false, text });
      const m = text.match(/SUBJECT:\s*(.+)/);
      if (m) setForm(p=>({...p, subject:m[1].trim()}));
    } catch {
      setAiGen({ loading:false, text:'Error generating copy.' });
    }
  };

  const createCampaign = () => {
    if (!form.name) return;
    setCampaigns(p => [{ id:Date.now(), name:form.name, status:'draft', subject:form.subject||'(no subject)', sent:0, opens:0, clicks:0, openRate:0, clickRate:0, date:'Today', type:form.type }, ...p]);
    setModal(false);
    setForm({ name:'', type:'email', subject:'', segment:'All Contacts' });
    setAiGen({ loading:false, text:'' });
  };

  const SC = { active:C.green, completed:C.blue, draft:C.sub, paused:C.amber };

  return (
    <div>
      <div style={{ display:'flex', gap:8, marginBottom:18, alignItems:'center' }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setFilter(t)} style={{ background:filter===t?C.blueD:'transparent', color:filter===t?C.blue:C.sub, border:`1px solid ${filter===t?C.blueB:C.border}`, borderRadius:8, padding:'8px 14px', cursor:'pointer', fontSize:13, fontFamily:"'DM Sans',sans-serif", fontWeight:filter===t?500:400, textTransform:'capitalize' }}>
            {t.charAt(0).toUpperCase()+t.slice(1)}
          </button>
        ))}
        <div style={{ flex:1 }} />
        <Btn onClick={()=>setModal(true)}>+ New Campaign</Btn>
      </div>

      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {filtered.map(c => (
          <div key={c.id} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:'18px 20px', display:'flex', alignItems:'center', gap:18 }}>
            <div style={{ width:40, height:40, borderRadius:10, flexShrink:0, background:c.type==='email'?C.blueD:C.greenD, border:`1px solid ${c.type==='email'?C.blueB:C.greenB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:17 }}>
              {c.type==='email'?'◈':'◉'}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                <span style={{ fontWeight:600, fontSize:14, color:C.text }}>{c.name}</span>
                <Dot status={c.status} />
                <span style={{ fontSize:12, color:SC[c.status], textTransform:'capitalize' }}>{c.status}</span>
              </div>
              <div style={{ fontSize:12, color:C.sub, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.subject}</div>
            </div>
            {c.sent>0?(
              <div style={{ display:'flex', gap:22 }}>
                {[['Sent',c.sent.toLocaleString(),C.sub],['Open Rate',c.openRate.toFixed(1)+'%',C.green],['Click Rate',c.clickRate.toFixed(1)+'%',C.blue]].map(([l,v,col])=>(
                  <div key={l} style={{ textAlign:'center' }}>
                    <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:15, color:col, fontWeight:500 }}>{v}</div>
                    <div style={{ fontSize:10, color:C.sub, marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>
            ):(
              <Badge color={C.sub}>Draft · not sent</Badge>
            )}
            <div style={{ fontSize:11, color:C.sub, minWidth:52, textAlign:'right' }}>{c.date}</div>
            <Btn small variant="ghost">Edit</Btn>
          </div>
        ))}
        {filtered.length===0 && <div style={{ textAlign:'center', padding:40, color:C.sub, fontSize:14 }}>No campaigns found</div>}
      </div>

      {modal && (
        <Modal title="Create Campaign" onClose={()=>setModal(false)} wide>
          <div style={{ display:'flex', gap:20 }}>
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="Campaign Name *">
                <input value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Q2 Product Announcement" style={inp} />
              </Field>
              <Field label="Channel">
                <div style={{ display:'flex', gap:8 }}>
                  {['email','whatsapp'].map(t=>(
                    <button key={t} onClick={()=>setForm(p=>({...p,type:t}))} style={{ flex:1, padding:'10px', borderRadius:8, cursor:'pointer', background:form.type===t?C.blueD:C.bg, color:form.type===t?C.blue:C.sub, border:`1px solid ${form.type===t?C.blueB:C.border}`, fontFamily:"'DM Sans',sans-serif", fontSize:13, fontWeight:form.type===t?500:400 }}>
                      {t==='email'?'◈ Email':'◉ WhatsApp'}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Subject / Message Headline">
                <input value={form.subject} onChange={e=>setForm(p=>({...p,subject:e.target.value}))} placeholder="Your compelling subject line..." style={inp} />
              </Field>
              <Field label="Target Segment">
                <select value={form.segment} onChange={e=>setForm(p=>({...p,segment:e.target.value}))} style={sel}>
                  <option>All Contacts</option>
                  <option>Active Only</option>
                  <option>High Score (≥80)</option>
                  <option>Enterprise Tag</option>
                  <option>Hot Leads</option>
                </select>
              </Field>
              <Btn variant="amber" onClick={generateCopy} disabled={aiGen.loading||!form.name}>
                {aiGen.loading?'⟳ Generating copy...':'✦ AI Generate Copy'}
              </Btn>
              <Divider />
              <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
                <Btn variant="ghost" onClick={()=>setModal(false)}>Cancel</Btn>
                <Btn variant="ghost" onClick={createCampaign} disabled={!form.name}>Save Draft</Btn>
                <Btn onClick={createCampaign} disabled={!form.name}>Create & Launch</Btn>
              </div>
            </div>
            <div style={{ flex:1, background:C.bg, border:`1px solid ${C.border}`, borderRadius:10, padding:16, minHeight:300 }}>
              <div style={{ fontSize:12, color:C.amber, marginBottom:12, fontWeight:600 }}>✦ AI Copy Preview</div>
              {aiGen.loading && <div style={{ color:C.sub, fontSize:13, textAlign:'center', paddingTop:40 }}>Generating with Claude...</div>}
              {!aiGen.loading && !aiGen.text && <div style={{ color:C.sub, fontSize:13, lineHeight:1.7 }}>Enter a campaign name and click <span style={{ color:C.amber }}>AI Generate Copy</span> to get a complete subject line and email body written by Claude.</div>}
              {!aiGen.loading && aiGen.text && <pre style={{ fontSize:12, color:C.text, lineHeight:1.8, whiteSpace:'pre-wrap', fontFamily:"'DM Sans',sans-serif", margin:0 }}>{aiGen.text}</pre>}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── WHATSAPP ────────────────────────────────────────────────────────────────

const WhatsApp = ({ connected, setConnected }) => {
  const [tab, setTab]             = useState('overview');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [sent, setSent]           = useState(false);

  const sendBroadcast = () => {
    if (!connected) { alert('Please connect WhatsApp first.'); return; }
    setSent(true);
    setTimeout(()=>setSent(false), 4000);
    setBroadcastMsg('');
  };

  const tabs = ['overview','templates','broadcast','config'];

  return (
    <div>
      <div style={{ background:C.card, border:`1px solid ${connected?C.greenB:C.amberB}`, borderRadius:12, padding:'18px 22px', marginBottom:20, display:'flex', alignItems:'center', gap:18 }}>
        <div style={{ width:46, height:46, borderRadius:12, background:connected?C.greenD:C.amberD, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>
          {connected?'✓':'◉'}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:600, color:C.text, fontSize:14 }}>{connected?'WhatsApp Connected':'WhatsApp Not Connected'}</div>
          <div style={{ fontSize:12, color:C.sub, marginTop:2 }}>{connected?'+1 555-0100 · Evolution API · multi-device mode active':'Connect your WhatsApp number to enable messaging and automation.'}</div>
        </div>
        <Btn variant={connected?'danger':'success'} onClick={()=>setConnected(p=>!p)}>
          {connected?'⏻ Disconnect':'⟳ Connect WhatsApp'}
        </Btn>
      </div>

      <div style={{ display:'flex', gap:4, marginBottom:20, background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:4, width:'fit-content' }}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{ padding:'8px 18px', borderRadius:7, cursor:'pointer', background:tab===t?C.bg:'transparent', color:tab===t?C.text:C.sub, border:`1px solid ${tab===t?C.border:'transparent'}`, fontFamily:"'DM Sans',sans-serif", fontSize:13, textTransform:'capitalize' }}>{t}</button>
        ))}
      </div>

      {tab==='overview' && (
        <div style={{ display:'flex', gap:14 }}>
          {[['Messages Sent','890','This month',C.blue],['Delivery Rate','94.2%','839 delivered',C.green],['Read Rate','80.0%','712 read',C.amber],['Response Rate','50.0%','445 replied',C.violet]].map(([l,v,s,col])=>(
            <div key={l} style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:'20px 22px' }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:28, color:col, fontWeight:500 }}>{v}</div>
              <div style={{ fontSize:13, color:C.text, marginTop:4 }}>{l}</div>
              <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{s}</div>
            </div>
          ))}
        </div>
      )}

      {tab==='templates' && (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {WA_TEMPLATES.map(t => (
            <div key={t.id} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                <span style={{ fontWeight:600, fontSize:14, color:C.text }}>{t.name}</span>
                <Badge color={t.status==='approved'?C.green:C.amber}>{t.status}</Badge>
                <Badge color={C.blue}>{t.cat}</Badge>
                <div style={{ flex:1 }} />
                <Btn small>Use Template</Btn>
              </div>
              <div style={{ fontSize:13, color:C.sub, background:C.bg, borderRadius:8, padding:'10px 14px', lineHeight:1.75 }}>
                {t.content}
              </div>
            </div>
          ))}
          <Btn variant="ghost">+ Create New Template</Btn>
        </div>
      )}

      {tab==='broadcast' && (
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
          <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:24 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:15, color:C.text, marginBottom:18 }}>Send Broadcast</div>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <Field label="Audience">
                <select style={sel}>
                  <option>All Active Contacts (5)</option>
                  <option>High Score ≥ 80 (3)</option>
                  <option>Enterprise Tag (2)</option>
                </select>
              </Field>
              <Field label="Template">
                <select style={sel}>
                  {WA_TEMPLATES.filter(t=>t.status==='approved').map(t=><option key={t.id}>{t.name}</option>)}
                </select>
              </Field>
              <Field label="Custom Message (optional)">
                <textarea value={broadcastMsg} onChange={e=>setBroadcastMsg(e.target.value)} placeholder="Or type a custom message..." rows={4}
                  style={{ ...inp, resize:'vertical' }} />
              </Field>
              {sent?(
                <div style={{ background:C.greenD, border:`1px solid ${C.greenB}`, borderRadius:8, padding:'12px 16px', fontSize:13, color:C.green }}>
                  ✓ Broadcast queued! Messages will send with rate-limiting (20/min).
                </div>
              ):(
                <Btn onClick={sendBroadcast}>◉ Send Broadcast</Btn>
              )}
            </div>
          </div>
          <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:24 }}>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:15, color:C.text, marginBottom:16 }}>📋 Best Practices</div>
            {[['Rate Limit','Max 20 messages/min to avoid account bans'],['Opt-Out','Always include STOP in every broadcast'],['Timing','Send 9am–6pm in the recipient\'s timezone'],['Content','Keep under 160 chars for best read rates'],['Frequency','Max 2–3 broadcasts per week per contact'],['Consent','Only message opted-in contacts']].map(([k,v])=>(
              <div key={k} style={{ display:'flex', gap:12, marginBottom:11, fontSize:13 }}>
                <span style={{ color:C.amber, minWidth:80, fontWeight:500, flexShrink:0 }}>{k}</span>
                <span style={{ color:C.sub, lineHeight:1.6 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab==='config' && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:28, maxWidth:560 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:16, color:C.text, marginBottom:18 }}>WhatsApp API Configuration</div>
          <div style={{ display:'flex', gap:10, marginBottom:18 }}>
            {[{id:'evolution',label:'Evolution API',sub:'Unofficial · Free · Unlimited'},{id:'meta',label:'Meta Business',sub:'Official · 1k free/month'}].map(p=>(
              <div key={p.id} style={{ flex:1, padding:'12px 16px', borderRadius:10, cursor:'pointer', background:C.bg, border:`1px solid ${C.border}` }}>
                <div style={{ fontSize:13, color:C.text, fontWeight:500 }}>{p.label}</div>
                <div style={{ fontSize:11, color:C.sub, marginTop:2 }}>{p.sub}</div>
              </div>
            ))}
          </div>
          {[['Evolution API URL','https://whatsapp.yourdomain.com'],['API Key','your-evolution-api-key']].map(([l,p])=>(
            <div key={l} style={{ marginBottom:14 }}>
              <Field label={l}><input placeholder={p} style={inp} /></Field>
            </div>
          ))}
          <div style={{ background:C.amberD, border:`1px solid ${C.amberB}`, borderRadius:8, padding:'12px 16px', fontSize:12, color:C.sub, lineHeight:1.75, marginBottom:16 }}>
            ⚠️ <strong style={{ color:C.amber }}>Risk Notice:</strong> Evolution API uses WhatsApp's unofficial protocol, violating ToS. Accounts can be banned for aggressive broadcasting. Use at your own risk.
          </div>
          <Btn>Save Configuration</Btn>
        </div>
      )}
    </div>
  );
};

// ─── AUTOMATION ──────────────────────────────────────────────────────────────

const Automation = ({ automations, setAutomations }) => {
  const [modal, setModal] = useState(false);
  const [newFlow, setNewFlow] = useState({ name:'', trigger:'Contact Created' });

  const toggle = id => setAutomations(p => p.map(a => a.id===id?{...a,status:a.status==='active'?'paused':'active'}:a));

  const createFlow = () => {
    if (!newFlow.name) return;
    setAutomations(p => [{ id:Date.now(), name:newFlow.name, trigger:newFlow.trigger, status:'active', runs:0, lastRun:'Never', steps:1 }, ...p]);
    setModal(false);
    setNewFlow({ name:'', trigger:'Contact Created' });
  };

  return (
    <div>
      <div style={{ display:'flex', gap:14, marginBottom:22 }}>
        {[
          ['Active Workflows', automations.filter(a=>a.status==='active').length, C.green],
          ['Paused',          automations.filter(a=>a.status==='paused').length,  C.amber],
          ['Total Runs',      automations.reduce((s,a)=>s+a.runs,0).toLocaleString(), C.blue],
        ].map(([l,v,col])=>(
          <div key={l} style={{ flex:1, background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:'20px 22px' }}>
            <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:28, color:col }}>{v}</div>
            <div style={{ fontSize:13, color:C.sub, marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
        <Btn onClick={()=>setModal(true)}>+ New Automation</Btn>
      </div>

      <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, overflow:'hidden' }}>
        {automations.map((a,i) => (
          <div key={a.id} style={{ display:'flex', alignItems:'center', gap:16, padding:'16px 20px', borderBottom:i<automations.length-1?`1px solid ${C.border}`:'none' }}>
            <div onClick={()=>toggle(a.id)} style={{ width:40, height:22, borderRadius:11, cursor:'pointer', background:a.status==='active'?C.green:C.muted, position:'relative', transition:'background 0.2s', flexShrink:0 }}>
              <div style={{ position:'absolute', top:3, left:a.status==='active'?21:3, width:16, height:16, borderRadius:'50%', background:'#fff', transition:'left 0.2s' }} />
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontWeight:500, fontSize:14, color:C.text }}>{a.name}</div>
              <div style={{ fontSize:12, color:C.sub, marginTop:2 }}>
                <span style={{ color:C.blue }}>Trigger:</span> {a.trigger} · {a.steps} step{a.steps!==1?'s':''}
              </div>
            </div>
            <div style={{ textAlign:'right', minWidth:110 }}>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:15, color:C.text }}>{a.runs.toLocaleString()}</div>
              <div style={{ fontSize:10, color:C.sub }}>total runs</div>
            </div>
            <div style={{ textAlign:'right', minWidth:110 }}>
              <div style={{ fontSize:11, color:C.sub }}>Last run</div>
              <div style={{ fontSize:11, color:a.status==='active'?C.green:C.sub }}>{a.lastRun}</div>
            </div>
            <Badge color={a.status==='active'?C.green:C.amber}>{a.status}</Badge>
            <Btn small variant="ghost">Edit</Btn>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title="New Automation" onClose={()=>setModal(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Field label="Workflow Name *">
              <input value={newFlow.name} onChange={e=>setNewFlow(p=>({...p,name:e.target.value}))} placeholder="e.g. VIP Lead Alert" style={inp} />
            </Field>
            <Field label="Trigger">
              <select value={newFlow.trigger} onChange={e=>setNewFlow(p=>({...p,trigger:e.target.value}))} style={sel}>
                {['Contact Created','Tag Added','Score Threshold Reached','Email Opened','Email Clicked','Form Submitted','WhatsApp Message Received','No Activity (X days)'].map(t=><option key={t}>{t}</option>)}
              </select>
            </Field>
            <div style={{ background:C.blueD, border:`1px solid ${C.blue}22`, borderRadius:8, padding:'12px 16px', fontSize:13, color:C.sub, lineHeight:1.75 }}>
              💡 After creating, add steps: send email, add tag, wait delay, send WhatsApp, update score, notify team.
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
              <Btn variant="ghost" onClick={()=>setModal(false)}>Cancel</Btn>
              <Btn onClick={createFlow} disabled={!newFlow.name}>Create Workflow</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── SETTINGS ────────────────────────────────────────────────────────────────

const Settings = () => {
  const [tab, setTab]   = useState('smtp');
  const [saved, setSaved] = useState(false);
  const [smtp, setSmtp] = useState({ host:'smtp-relay.brevo.com', port:'587', user:'', password:'', from:'' });

  const save = () => { setSaved(true); setTimeout(()=>setSaved(false), 2500); };

  return (
    <div style={{ maxWidth:600 }}>
      <div style={{ display:'flex', gap:4, marginBottom:24, background:C.card, border:`1px solid ${C.border}`, borderRadius:10, padding:4, width:'fit-content' }}>
        {[['smtp','SMTP / Email'],['general','General'],['team','Team & Access']].map(([id,l])=>(
          <button key={id} onClick={()=>setTab(id)} style={{ padding:'8px 18px', borderRadius:7, cursor:'pointer', background:tab===id?C.bg:'transparent', color:tab===id?C.text:C.sub, border:`1px solid ${tab===id?C.border:'transparent'}`, fontFamily:"'DM Sans',sans-serif", fontSize:13 }}>{l}</button>
        ))}
      </div>

      {tab==='smtp' && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:28 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:16, color:C.text, marginBottom:18 }}>Email / SMTP Configuration</div>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'flex', gap:12 }}>
              <div style={{ flex:2 }}><Field label="SMTP Host"><input value={smtp.host} onChange={e=>setSmtp(p=>({...p,host:e.target.value}))} style={inp} /></Field></div>
              <div style={{ flex:1 }}><Field label="Port"><input value={smtp.port} onChange={e=>setSmtp(p=>({...p,port:e.target.value}))} style={inp} /></Field></div>
            </div>
            <Field label="Username / Login Email"><input value={smtp.user} onChange={e=>setSmtp(p=>({...p,user:e.target.value}))} placeholder="you@email.com" style={inp} /></Field>
            <Field label="Password / SMTP Key"><input type="password" value={smtp.password} onChange={e=>setSmtp(p=>({...p,password:e.target.value}))} placeholder="••••••••••••" style={inp} /></Field>
            <Field label="From Email Address"><input value={smtp.from} onChange={e=>setSmtp(p=>({...p,from:e.target.value}))} placeholder="hello@yourdomain.com" style={inp} /></Field>
            <div style={{ display:'flex', gap:10, marginTop:4 }}>
              <Btn variant="ghost">⟳ Test Connection</Btn>
              <Btn onClick={save}>{saved?'✓ Saved!':'Save Settings'}</Btn>
            </div>
          </div>
          <Divider />
          <div style={{ background:C.blueD, border:`1px solid ${C.blue}22`, borderRadius:8, padding:'14px 16px', fontSize:12, color:C.sub, lineHeight:1.8, marginTop:12 }}>
            <strong style={{ color:C.text }}>Free SMTP options:</strong><br/>
            • <strong style={{ color:C.blue }}>Brevo</strong> — 300/day free, great deliverability<br/>
            • <strong style={{ color:C.blue }}>Mailjet</strong> — 200/day free<br/>
            • <strong style={{ color:C.blue }}>Resend</strong> — 3,000/month free<br/>
            • <strong style={{ color:C.blue }}>Amazon SES</strong> — 62,000/month free (from AWS)
          </div>
        </div>
      )}

      {tab==='general' && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:28 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:16, color:C.text, marginBottom:18 }}>General Settings</div>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[['Organization Name','Acme Corp'],['Website URL','https://acme.com'],['Default Timezone','UTC'],['Admin Email','admin@acme.com'],['CRM Domain','crm.acme.com']].map(([l,p])=>(
              <Field key={l} label={l}><input placeholder={p} style={inp} /></Field>
            ))}
            <div style={{ marginTop:4 }}><Btn onClick={save}>{saved?'✓ Saved!':'Save Settings'}</Btn></div>
          </div>
        </div>
      )}

      {tab==='team' && (
        <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:12, padding:28 }}>
          <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:16, color:C.text, marginBottom:18 }}>Team & Access</div>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {[{name:'Admin User',email:'admin@acme.com',role:'Owner',initials:'AU'}].map(u=>(
              <div key={u.email} style={{ display:'flex', alignItems:'center', gap:12, background:C.bg, borderRadius:8, padding:'12px 16px' }}>
                <div style={{ width:36, height:36, borderRadius:'50%', background:C.blueD, border:`1px solid ${C.blueB}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, color:C.blue, fontWeight:700 }}>{u.initials}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:C.text, fontWeight:500 }}>{u.name}</div>
                  <div style={{ fontSize:11, color:C.sub }}>{u.email}</div>
                </div>
                <Badge color={C.blue}>{u.role}</Badge>
              </div>
            ))}
            <Btn variant="ghost">+ Invite Team Member</Btn>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── ROOT APP ────────────────────────────────────────────────────────────────

export default function App() {
  const [view,        setView]       = useState('dashboard');
  const [contacts,    setContacts]   = useState(CONTACTS_SEED);
  const [campaigns,   setCampaigns]  = useState(CAMPAIGNS_SEED);
  const [automations, setAutomations]= useState(AUTOMATIONS_SEED);
  const [waConnected, setWaConnected]= useState(false);

  useEffect(()=>{
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&family=JetBrains+Mono:wght@400;500&display=swap';
    document.head.appendChild(link);
  },[]);

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:C.bg, color:C.text, minHeight:'100vh', display:'flex' }}>
      <style>{`
        * { box-sizing:border-box; margin:0; padding:0; }
        input::placeholder, textarea::placeholder { color:${C.sub}; }
        select option { background:${C.card}; color:${C.text}; }
        ::-webkit-scrollbar { width:6px; height:6px; }
        ::-webkit-scrollbar-track { background:${C.bg}; }
        ::-webkit-scrollbar-thumb { background:${C.border}; border-radius:3px; }
        ::-webkit-scrollbar-thumb:hover { background:${C.borderH}; }
      `}</style>

      <Sidebar view={view} setView={setView} waConnected={waConnected} />

      <main style={{ flex:1, overflow:'auto', display:'flex', flexDirection:'column', minWidth:0 }}>
        <TopBar view={view} />
        <div style={{ padding:'26px 32px', flex:1 }}>
          {view==='dashboard'  && <Dashboard  contacts={contacts} />}
          {view==='contacts'   && <Contacts   contacts={contacts}   setContacts={setContacts} />}
          {view==='campaigns'  && <Campaigns  campaigns={campaigns} setCampaigns={setCampaigns} />}
          {view==='whatsapp'   && <WhatsApp   connected={waConnected} setConnected={setWaConnected} />}
          {view==='automation' && <Automation automations={automations} setAutomations={setAutomations} />}
          {view==='settings'   && <Settings />}
        </div>
      </main>
    </div>
  );
}
