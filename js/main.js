// ============ THEME ============
const root = document.documentElement;
document.getElementById('themeToggle').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('cascade-theme', next); } catch(e) {}
});
try { const s = localStorage.getItem('cascade-theme'); if(s) root.setAttribute('data-theme',s); } catch(e) {}

// ============ MOBILE NAV ============
const sidebar = document.getElementById('sidebar');
const scrim   = document.getElementById('scrim');
document.getElementById('menuBtn').addEventListener('click', () => { sidebar.classList.add('open'); scrim.classList.add('show'); });
scrim.addEventListener('click', () => { sidebar.classList.remove('open'); scrim.classList.remove('show'); });

// ============ TOAST ============
function showToast(msg, type='info') {
  const icons = { success:'✓', error:'✕', info:'◆', warn:'!' };
  const c = document.getElementById('toastContainer');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icons[type]||'◆'}</span><span class="toast-msg">${msg}</span><button class="toast-x" onclick="this.closest('.toast').remove()">✕</button>`;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, 3500);
}

// ============ MODAL ============
function openModal(title, bodyHTML, footHTML='') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHTML;
  document.getElementById('modalFoot').innerHTML = footHTML;
  document.getElementById('modalOverlay').classList.add('show');
}
function closeModal() { document.getElementById('modalOverlay').classList.remove('show'); }
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalOverlay').addEventListener('click', e => { if(e.target.id==='modalOverlay') closeModal(); });

// ============ NOTIFICATIONS DATA ============
const notifs = [
  { text:'Production deploy <b>v4.21.0</b> shipped to all regions', time:'Just now', read:false },
  { text:'<b>Northwind Enterprise</b> upgraded to $2.4K plan', time:'12 min ago', read:false },
  { text:'API rate limit reached <b>82%</b> — peak window', time:'1 hr ago', read:false },
  { text:'<b>Marcus Chen</b> commented on Q3 retention experiment', time:'2 hr ago', read:true },
  { text:'Automation <b>"Onboarding nudge"</b> ran 1,284 times', time:'3 hr ago', read:true },
  { text:'New team member <b>Priya Tanaka</b> joined Research', time:'Yesterday', read:true },
];
function renderNotifs() {
  document.getElementById('notifList').innerHTML = notifs.map((n,i) => `
    <div class="notif-item ${n.read?'':'unread'}" onclick="notifs[${i}].read=true;renderNotifs();showToast('Notification marked as read','success')">
      <div class="notif-bullet ${n.read?'read':''}"></div>
      <div><div class="notif-text">${n.text}</div><div class="notif-time">${n.time}</div></div>
    </div>`).join('');
}
renderNotifs();
document.getElementById('markAllRead').addEventListener('click', () => { notifs.forEach(n=>n.read=true); renderNotifs(); showToast('All notifications marked as read','success'); });
document.getElementById('notifAll').addEventListener('click', () => { showToast('Loading all notifications...','info'); closeDropdowns(); });

// ============ DROPDOWNS ============
function closeDropdowns() {
  document.getElementById('notifPanel').classList.remove('show');
  document.getElementById('userDd').classList.remove('show');
}
document.querySelector('.icon-btn[aria-label="Notifications"]').addEventListener('click', e => {
  e.stopPropagation();
  const p = document.getElementById('notifPanel');
  const wasOpen = p.classList.contains('show');
  closeDropdowns();
  if(!wasOpen) p.classList.add('show');
});
document.querySelector('.avatar-btn').addEventListener('click', e => {
  e.stopPropagation();
  const d = document.getElementById('userDd');
  const wasOpen = d.classList.contains('show');
  closeDropdowns();
  if(!wasOpen) d.classList.add('show');
});
document.addEventListener('click', closeDropdowns);

// ============ REVEAL ============
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if(entry.isIntersecting) { setTimeout(() => entry.target.classList.add('visible'), i*60); obs.unobserve(entry.target); }
    });
  }, { threshold:0.1, rootMargin:'0px 0px -30px 0px' });
  document.querySelectorAll('.reveal').forEach(el => { el.classList.remove('visible'); obs.observe(el); });
}

// ============ SEARCH ============
document.querySelector('.search input').addEventListener('input', function() {
  const q = this.value.toLowerCase().trim();
  if(!q) { document.querySelectorAll('.kpi, .panel, .auto-item, .doc-card, .exp-card, .kb-card').forEach(el => el.style.opacity='1'); return; }
  document.querySelectorAll('.kpi, .panel, .auto-item, .doc-card, .exp-card, .kb-card').forEach(el => {
    el.style.opacity = el.textContent.toLowerCase().includes(q) ? '1' : '0.25';
  });
});
document.addEventListener('keydown', e => {
  if((e.metaKey||e.ctrlKey) && e.key==='k') { e.preventDefault(); document.querySelector('.search input').focus(); }
});

// ============ NAVIGATION ============
const pageNames = { overview:'Overview', analytics:'Analytics', automations:'Automations', conversations:'Conversations', documents:'Documents', pipelines:'Pipelines', forecasting:'Forecasting', experiments:'Experiments', help:'Help & Docs', settings:'Settings' };
let currentPage = 'overview';

function navigate(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page===page));
  document.getElementById('crumbCurrent').textContent = pageNames[page] || page;
  const content = document.querySelector('.content');
  content.innerHTML = '';
  content.style.opacity = '0';
  content.style.transform = 'translateY(12px)';
  const renders = { overview:renderOverview, analytics:renderAnalytics, automations:renderAutomations, conversations:renderConversations, documents:renderDocuments, pipelines:renderPipelines, forecasting:renderForecasting, experiments:renderExperiments, help:renderHelp, settings:renderSettings };
  (renders[page] || renderOverview)();
  requestAnimationFrame(() => {
    content.style.transition = 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.16,1,0.3,1)';
    content.style.opacity = '1';
    content.style.transform = 'translateY(0)';
  });
  setTimeout(initReveal, 100);
  if(window.innerWidth < 900) { sidebar.classList.remove('open'); scrim.classList.remove('show'); }
  content.scrollTop = 0;
}

document.querySelectorAll('.nav-item[data-page]').forEach(item => {
  item.addEventListener('click', () => navigate(item.dataset.page));
});

// ============ CHART DATA ============
const chartData = {
  '7D':  { pts:[[50,220],[168,205],[286,215],[404,190],[522,175],[640,160],[750,145]], label:'$68.4K · ↑5.2%', xLabels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] },
  '30D': { pts:[[50,215],[155,198],[260,205],[365,185],[470,168],[575,158],[680,150],[750,138]], label:'$248K · ↑9.8%', xLabels:['W1','W2','W3','W4'] },
  '12W': { pts:[[50,200],[120,180],[190,165],[260,155],[330,140],[400,120],[470,135],[540,100],[610,85],[680,70],[750,55]], label:'$284.6K · ↑12.4%', xLabels:['W1','W3','W5','W7','W9','W12'] },
  '1Y':  { pts:[[50,235],[118,222],[186,210],[254,198],[322,182],[390,165],[458,152],[526,135],[594,112],[662,88],[730,65],[750,55]], label:'$2.1M · ↑48%', xLabels:['Jan','Mar','May','Jul','Sep','Dec'] },
};
function smoothPath(pts) {
  return pts.map((p,i) => {
    if(i===0) return `M${p[0]},${p[1]}`;
    const prev = pts[i-1];
    const cx1 = prev[0]+(p[0]-prev[0])/2, cy1 = prev[1], cx2 = p[0]-(p[0]-prev[0])/2, cy2 = p[1];
    return `C${cx1},${cy1} ${cx2},${cy2} ${p[0]},${p[1]}`;
  }).join(' ');
}
function areaPath(pts, bottom=260) {
  const last = pts[pts.length-1];
  return smoothPath(pts) + ` L${last[0]},${bottom} L${pts[0][0]},${bottom} Z`;
}

// ============ OVERVIEW PAGE ============
function renderOverview() {
  const c = document.querySelector('.content');
  c.innerHTML = `
  <section class="hero">
    <div class="hero-headline reveal">
      <div class="eyebrow"><span class="pulse"></span>All systems operational</div>
      <h1 class="hero-title">Welcome back,<br>let's <em>compound the wins</em>.</h1>
      <p class="hero-sub">Cascade processed 1.2M signals overnight. Three opportunities surfaced worth your morning.</p>
      <div class="hero-actions">
        <button class="btn btn-primary" onclick="openModal('Today\'s Brief','<p style=\'color:var(--text-1);line-height:1.7\'>📈 <b>Revenue up 12.4%</b> — best week in Q3.<br>🎯 <b>Conversion +18.4%</b> after pricing change.<br>⚡ <b>3 automations</b> saved 14 hours of manual work.<br>👥 <b>2 new enterprise</b> leads in pipeline.</p>','<button class=\'btn btn-primary\' onclick=\'closeModal()\'>Got it</button>')">View today\'s brief</button>
        <button class="btn btn-ghost" onclick="navigate('experiments');showToast('Opening experiments...','info')">Run experiment</button>
      </div>
    </div>
    <div class="ai-insight reveal">
      <div class="ai-content">
        <div class="ai-head">
          <div class="ai-icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></div>
          <div class="ai-title">Cascade Intelligence</div>
          <div class="ai-tag">2 min ago</div>
        </div>
        <p class="ai-message">Conversion lifted <span class="hl">+18.4%</span> after Tuesday's pricing change — the cohort is converting <span class="hl">2.3× faster</span>.</p>
        <div class="ai-actions">
          <button class="ai-chip" onclick="navigate('analytics');showToast('Opening cohort analysis...','info')">See the cohort</button>
          <button class="ai-chip" onclick="navigate('experiments');showToast('Creating replication experiment...','success')">Replicate</button>
          <button class="ai-chip" onclick="this.closest('.ai-insight').style.opacity='0.4';this.closest('.ai-insight').style.pointerEvents='none';showToast('Insight dismissed','info')">Dismiss</button>
        </div>
      </div>
    </div>
  </section>

  <section class="kpi-grid">
    ${[
      {label:'MRR',value:'$284.6K',trend:'up',pct:'↑ 12.4%',color:'var(--accent)',sparkPts:[[0,30],[20,28],[40,25],[60,26],[80,20],[100,22],[120,15],[140,17],[160,10],[180,12],[200,5]],detail:'Monthly Recurring Revenue grew 12.4% this week driven by enterprise upgrades and new Pro subscribers.'},
      {label:'Active Users',value:'14,892',trend:'up',pct:'↑ 8.1%',color:'var(--accent-2)',sparkPts:[[0,25],[20,22],[40,28],[60,20],[80,18],[100,15],[120,18],[140,12],[160,14],[180,8],[200,10]],detail:'14,892 users active this month — up 8.1% from last month. Power users (daily active) grew 15%.'},
      {label:'Conversion',value:'4.82%',trend:'up',pct:'↑ 3.2%',color:'var(--accent-3)',sparkPts:[[0,28],[20,25],[40,22],[60,24],[80,18],[100,20],[120,14],[140,16],[160,11],[180,9],[200,7]],detail:'Trial-to-paid conversion at 4.82%. Post-pricing-update cohort converts at 5.7% — 2.3× faster than baseline.'},
      {label:'Churn',value:'2.1%',trend:'down',pct:'↓ 1.4%',color:'var(--success)',sparkPts:[[0,10],[20,14],[40,12],[60,18],[80,16],[100,22],[120,20],[140,26],[160,24],[180,30],[200,28]],detail:'Churn dropped to 2.1% — lowest in 8 months. Onboarding nudge automation reduced early churn by 40%.'},
    ].map(k => `
    <div class="kpi reveal" onclick="openModal('${k.label} Details','<p style=\'color:var(--text-1);line-height:1.7;font-size:14px\'>${k.detail}</p><div style=\'margin-top:16px;padding:14px;background:var(--bg-2);border-radius:10px;font-family:Geist Mono,monospace;font-size:12px;color:var(--text-2)\'><div>Current: <span style=\'color:var(--text-0);font-weight:600\'>${k.value}</span></div><div style=\'margin-top:6px\'>Trend: <span style=\'color:${k.trend==='up'?'var(--success)':'var(--danger)'}\'>${k.pct}</span></div></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Close</button>')">
      <div class="kpi-head"><div class="kpi-label">${k.label}</div><div class="kpi-trend ${k.trend}">${k.pct}</div></div>
      <div class="kpi-value">${k.value}</div>
      <svg class="spark" viewBox="0 0 200 40" preserveAspectRatio="none">
        <defs><linearGradient id="sg${k.label.replace(/\s/g,'')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${k.color}" stop-opacity="0.4"/><stop offset="100%" stop-color="${k.color}" stop-opacity="0"/></linearGradient></defs>
        <path d="${k.sparkPts.map((p,i)=>i===0?`M${p[0]},${p[1]}`:`L${p[0]},${p[1]}`).join(' ')} L200,40 L0,40 Z" fill="url(#sg${k.label.replace(/\s/g,'')})"/>
        <path d="${k.sparkPts.map((p,i)=>i===0?`M${p[0]},${p[1]}`:`L${p[0]},${p[1]}`).join(' ')}" stroke="${k.color}" stroke-width="1.5" fill="none"/>
      </svg>
    </div>`).join('')}
  </section>

  <section class="chart-row">
    <div class="panel reveal">
      <div class="panel-head">
        <div><div class="panel-title">Revenue & retention</div><div class="panel-sub">Cohort-weighted</div></div>
        <div class="tabs" id="chartTabs">
          <button class="tab" onclick="switchChart('7D',this)">7D</button>
          <button class="tab" onclick="switchChart('30D',this)">30D</button>
          <button class="tab active" onclick="switchChart('12W',this)">12W</button>
          <button class="tab" onclick="switchChart('1Y',this)">1Y</button>
        </div>
      </div>
      <div class="chart-legend">
        <div class="legend-item"><span class="legend-dot" style="background:var(--accent)"></span>Revenue</div>
        <div class="legend-item"><span class="legend-dot" style="background:var(--accent-2)"></span>Retention</div>
      </div>
      <div class="chart-wrap" id="chartWrap"></div>
    </div>
    <div class="panel reveal">
      <div class="panel-head"><div><div class="panel-title">Revenue mix</div><div class="panel-sub">By product line</div></div></div>
      <div class="donut-wrap">
        <div class="donut">
          <svg viewBox="0 0 100 100" style="width:100%;height:100%;transform:rotate(-90deg)">
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--bg-2)" stroke-width="12"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent)" stroke-width="12" stroke-dasharray="125.6 251.2" stroke-linecap="round" class="donut-seg"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-2)" stroke-width="12" stroke-dasharray="75.4 251.2" stroke-dashoffset="-125.6" stroke-linecap="round" class="donut-seg" style="animation-delay:.15s"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-3)" stroke-width="12" stroke-dasharray="37.7 251.2" stroke-dashoffset="-201" stroke-linecap="round" class="donut-seg" style="animation-delay:.3s"/>
          </svg>
          <div class="donut-center"><div class="donut-value">$284K</div><div class="donut-label">Total MRR</div></div>
        </div>
        <div class="donut-legend">
          ${[['var(--accent)','Core platform','50%'],['var(--accent-2)','AI add-ons','30%'],['var(--accent-3)','Integrations','20%']].map(([c,n,v])=>`
          <div class="donut-leg-item" onclick="showToast('${n}: ${v} of total MRR','info')">
            <span class="donut-leg-color" style="background:${c}"></span>
            <span class="donut-leg-name">${n}</span>
            <span class="donut-leg-val">${v}</span>
          </div>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="split-row">
    <div class="panel reveal">
      <div class="panel-head">
        <div><div class="panel-title">Activity</div><div class="panel-sub">Recent workspace events</div></div>
        <button class="ai-chip" onclick="showToast('Loading full activity log...','info')">View all</button>
      </div>
      <div class="timeline">
        ${[
          {cls:'accent',icon:'<polyline points="20 6 9 17 4 12"/>',title:'Production deploy <strong>v4.21.0</strong> shipped to all regions',meta:'just now'},
          {cls:'success',icon:'<path d="M12 2L2 7l10 5 10-5-10-5z"/>',title:'<strong>Northwind Enterprise</strong> upgraded to the $2.4K plan',meta:'12 min ago · revenue'},
          {cls:'',icon:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',title:'<strong>Marcus Chen</strong> commented on Q3 retention experiment',meta:'28 min ago'},
          {cls:'warn',icon:'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/>',title:'API rate limit at <strong>82%</strong> capacity',meta:'1 hr ago · system'},
          {cls:'',icon:'<circle cx="12" cy="12" r="3"/>',title:'Automation <strong>"Onboarding nudge"</strong> ran 1,284 times',meta:'2 hr ago · automations'},
        ].map(t=>`
        <div class="timeline-item" style="cursor:pointer" onclick="showToast('${t.meta}','info')">
          <div class="timeline-dot ${t.cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">${t.icon}</svg></div>
          <div class="timeline-body"><div class="timeline-title">${t.title}</div><div class="timeline-meta">${t.meta}</div></div>
        </div>`).join('')}
      </div>
    </div>
    <div class="panel reveal">
      <div class="panel-head">
        <div><div class="panel-title">Team</div><div class="panel-sub">12 active · 3 invited</div></div>
        <button class="btn btn-ghost btn-sm" onclick="openModal('Invite Team Member','<div class=\'form-group\'><label class=\'form-label\'>Email Address</label><input class=\'form-input\' placeholder=\'colleague@company.com\' type=\'email\'></div><div class=\'form-group\'><label class=\'form-label\'>Role</label><select class=\'form-input\'><option>Member</option><option>Admin</option><option>Viewer</option></select></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Cancel</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Invitation sent!\",\"success\")\'>Send Invite</button>')">+ Invite</button>
      </div>
      <div class="team-list">
        ${[
          {init:'AM',g:'#c0392b,#5c1a10',name:'Ayesha Malik',role:'Founder · Karachi',tag:'owner',status:'online',skills:'Leads product strategy and growth initiatives.'},
          {init:'MC',g:'#8b4513,#4a1c08',name:'Marcus Chen',role:'Engineering · SF',tag:'admin',status:'online',skills:'Full-stack engineer. Manages infrastructure and backend.'},
          {init:'SR',g:'#e85544,#8b1a0e',name:'Sofia Rinaldi',role:'Design · Milan',tag:'',status:'away',skills:'Lead designer. Owns design system and user research.'},
          {init:'JK',g:'#8b4513,#a0522d',name:'Jordan Kade',role:'Growth · NYC',tag:'',status:'online',skills:'Growth lead. Manages acquisition funnels and experiments.'},
          {init:'PT',g:'#c0392b,#8b0000',name:'Priya Tanaka',role:'Research · Tokyo',tag:'',status:'offline',skills:'Research lead. Runs user interviews and data analysis.'},
          {init:'DL',g:'#a0522d,#5c2a10',name:'Diego Luna',role:'Sales · Mexico City',tag:'',status:'away',skills:'Sales lead. Manages enterprise accounts and outbound.'},
        ].map(m=>`
        <div class="team-row" onclick="openModal('${m.name}','<div style=\'display:flex;align-items:center;gap:14px;margin-bottom:16px\'><div style=\'width:48px;height:48px;border-radius:50%;background:linear-gradient(135deg,${m.g});display:grid;place-items:center;color:white;font-weight:700;font-size:16px;flex-shrink:0\'>${m.init}</div><div><div style=\'font-size:16px;font-weight:600\'>${m.name}</div><div style=\'font-size:12px;color:var(--text-2);font-family:Geist Mono,monospace\'>${m.role}</div></div></div><p style=\'color:var(--text-1);font-size:14px;line-height:1.6\'>${m.skills}</p>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Close</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Message sent to ${m.name}\",\"success\")\'>Send Message</button>')">
          <div class="team-avatar" style="background:linear-gradient(135deg,${m.g})">${m.init}<span class="status ${m.status}"></span></div>
          <div><div class="team-name">${m.name}</div><div class="team-role">${m.role}</div></div>
          ${m.tag ? `<span class="team-tag ${m.tag==='owner'?'owner':'admin'}">${m.tag.charAt(0).toUpperCase()+m.tag.slice(1)}</span>` : '<span class="team-tag">Member</span>'}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-3)"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="pricing-section">
    <div class="section-head reveal">
      <div class="section-eyebrow">Pricing</div>
      <h2 class="section-title">Built to grow <em>with you</em>.</h2>
      <p class="section-sub">Start free. Upgrade when the numbers say so.</p>
    </div>
    <div class="pricing-grid">
      ${[
        {tier:'Starter',name:'For builders',desc:'Everything to ship your first signal. Forever free.',price:'0',per:'/mo',features:['Up to 5 team members','10K events / month','Core analytics & dashboards','Community support'],cta:'Get started',ctaClass:'btn-ghost',featured:false,action:"openModal('Get Started Free','<div class=\'form-group\'><label class=\'form-label\'>Work Email</label><input class=\'form-input\' placeholder=\'you@company.com\' type=\'email\'></div><div class=\'form-group\'><label class=\'form-label\'>Company Name</label><input class=\'form-input\' placeholder=\'Acme Inc.\'></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Cancel</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Account created! Check your email.\",\"success\")\'>Create Free Account</button>')"},
        {tier:'Pro',name:'For teams in motion',desc:'AI insights, unlimited automations, and deep analytics.',price:'49',per:'/seat/mo',features:['Unlimited team members','1M events / month','Cascade AI Intelligence','Custom dashboards & cohorts','Priority support · 4hr SLA'],cta:'Start 14-day trial',ctaClass:'btn-primary',featured:true,action:"openModal('Start Your 14-Day Trial','<div class=\'form-group\'><label class=\'form-label\'>Work Email</label><input class=\'form-input\' placeholder=\'you@company.com\' type=\'email\'></div><div class=\'form-group\'><label class=\'form-label\'>Team Size</label><select class=\'form-input\'><option>1-5</option><option>6-20</option><option>21-100</option><option>100+</option></select></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Cancel</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Trial started! Welcome to Pro.\",\"success\")\'>Start Free Trial</button>')"},
        {tier:'Enterprise',name:'For scale',desc:'Dedicated infrastructure, custom contracts, your own CSM.',price:'Talk',per:'',features:['Unlimited everything','Dedicated infrastructure','SSO, SAML, audit logs','SOC 2 + HIPAA + ISO 27001','Dedicated CSM · 1hr SLA'],cta:'Book a call',ctaClass:'btn-ghost',featured:false,action:"openModal('Book a Call','<div class=\'form-group\'><label class=\'form-label\'>Your Name</label><input class=\'form-input\' placeholder=\'Jane Smith\'></div><div class=\'form-group\'><label class=\'form-label\'>Company</label><input class=\'form-input\' placeholder=\'Enterprise Corp\'></div><div class=\'form-group\'><label class=\'form-label\'>Message</label><textarea class=\'form-input\' placeholder=\'Tell us about your needs...\'></textarea></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Cancel</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Request sent! We will reach out within 24 hours.\",\"success\")\'>Send Request</button>')"},
      ].map(p=>`
      <div class="price-card ${p.featured?'featured':''} reveal">
        <div class="price-tier">${p.tier}${p.featured?'<span class="price-pop">Most popular</span>':''}</div>
        <div class="price-name">${p.name}</div>
        <p class="price-desc">${p.desc}</p>
        <div class="price-amt">
          ${p.price==='Talk'?`<span class="num" style="font-size:36px">Let's talk</span>`:`<span class="cur">$</span><span class="num">${p.price}</span><span class="per">${p.per}</span>`}
        </div>
        <ul class="price-features">
          ${p.features.map(f=>`<li><span class="check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></span>${f}</li>`).join('')}
        </ul>
        <button class="btn ${p.ctaClass} btn-block" onclick="${p.action}">${p.cta}</button>
      </div>`).join('')}
    </div>
  </section>

  <div class="footer-strip reveal">
    <div><div class="footer-meta" style="margin-bottom:6px">Cascade · v4.21.0</div><div class="footer-text">Quietly shipping the future of teamwork.</div></div>
    <div style="display:flex;gap:20px;font-size:12.5px;color:var(--text-2)">
      ${['Changelog','Docs','Status','Security'].map(l=>`<span style="cursor:pointer;transition:color .2s" onmouseenter="this.style.color='var(--text-0)'" onmouseleave="this.style.color='var(--text-2)'" onclick="showToast('Opening ${l}...','info')">${l}</span>`).join('')}
    </div>
  </div>`;

  switchChart('12W', document.querySelector('#chartTabs .tab.active'));
}

function switchChart(period, btn) {
  if(btn) { btn.closest('.tabs').querySelectorAll('.tab').forEach(t=>t.classList.remove('active')); btn.classList.add('active'); }
  const d = chartData[period];
  if(!d) return;
  const wrap = document.getElementById('chartWrap');
  if(!wrap) return;
  const lastPt = d.pts[d.pts.length-1];
  const linePath = smoothPath(d.pts);
  const fillPath = areaPath(d.pts, 260);
  const retPts = d.pts.map(p => [p[0], p[1]+20]);
  const retLine = smoothPath(retPts);
  const retFill = areaPath(retPts, 260);
  wrap.innerHTML = `
    <svg viewBox="0 0 800 280" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible">
      <defs>
        <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>
        <linearGradient id="rtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent-2)" stop-opacity=".25"/><stop offset="100%" stop-color="var(--accent-2)" stop-opacity="0"/></linearGradient>
      </defs>
      <g stroke="var(--border)" stroke-width="1" stroke-dasharray="2 4">
        <line x1="0" y1="50" x2="800" y2="50"/><line x1="0" y1="110" x2="800" y2="110"/>
        <line x1="0" y1="170" x2="800" y2="170"/><line x1="0" y1="230" x2="800" y2="230"/>
      </g>
      <path d="${retFill}" fill="url(#rtg)" opacity="0.8"/>
      <path d="${retLine}" stroke="var(--accent-2)" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="${fillPath}" fill="url(#rg)"/>
      <path d="${linePath}" stroke="var(--accent)" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="5" fill="var(--bg-1)" stroke="var(--accent)" stroke-width="2.5"/>
      <circle cx="${lastPt[0]}" cy="${lastPt[1]}" r="12" fill="var(--accent)" opacity=".15"/>
      <rect x="${lastPt[0]-65}" y="${lastPt[1]-42}" width="130" height="32" rx="8" fill="var(--bg-2)" stroke="var(--border-strong)"/>
      <text x="${lastPt[0]-53}" y="${lastPt[1]-27}" fill="var(--text-3)" font-family="Geist Mono,monospace" font-size="9">${period}</text>
      <text x="${lastPt[0]-53}" y="${lastPt[1]-15}" fill="var(--text-0)" font-family="Geist,sans-serif" font-size="11" font-weight="600">${d.label}</text>
      <g fill="var(--text-3)" font-family="Geist Mono,monospace" font-size="10" text-anchor="middle">
        ${d.xLabels.map((l,i,arr)=>{const x=50+((750-50)/(arr.length-1))*i; return `<text x="${x}" y="275">${l}</text>`;}).join('')}
      </g>
    </svg>`;
}

// ============ ANALYTICS PAGE ============
let analyticsRange = '30D';

const aStats = [
  {k:'Total Revenue',v:'$2.1M',d:'↑ 48% YoY',rows:[['Q1','$480K'],['Q2','$512K'],['Q3','$498K'],['Q4 est','$620K']],detail:'Revenue grew from $1.42M to $2.1M this year. Enterprise accounts drove 60% of growth.'},
  {k:'New Users',v:'4,281',d:'↑ 22% MoM',rows:[['Organic','1,755'],['Direct','856'],['Referral','641'],['Paid','1,029']],detail:'4,281 new users this month. Organic search brought 41% of signups.'},
  {k:'Avg Session',v:'8m 42s',d:'↑ 14%',rows:[['Dashboard','14m 02s'],['Analytics','9m 18s'],['Docs','6m 44s'],['Mobile','5m 20s']],detail:'Average session duration up 14%. Dashboard users are the most engaged.'},
  {k:'NPS Score',v:'72',d:'↑ 8 pts',rows:[['Promoters','78%'],['Passives','16%'],['Detractors','6%'],['Responses','1,204']],detail:'NPS of 72 is world-class. Top praise: speed and AI insights.'},
];
const aSources = [
  {s:'Organic Search',v:'6,842',c:'312',r:'$48,200',cvr:'4.6%',trend:'↑ 12%',tc:'g'},
  {s:'Direct',v:'4,129',c:'198',r:'$29,100',cvr:'4.8%',trend:'↑ 6%',tc:'g'},
  {s:'Referral',v:'2,841',c:'152',r:'$22,800',cvr:'5.4%',trend:'↑ 18%',tc:'g'},
  {s:'Email',v:'1,923',c:'141',r:'$21,200',cvr:'7.3%',trend:'↑ 31%',tc:'g'},
  {s:'Paid Social',v:'1,456',c:'58',r:'$8,900',cvr:'4.0%',trend:'↓ 3%',tc:'r'},
  {s:'Affiliate',v:'892',c:'42',r:'$6,300',cvr:'4.7%',trend:'↑ 9%',tc:'g'},
];
const aPages = [
  {p:'/dashboard',s:'3,241',t:'14m 02s',b:'24%'},
  {p:'/pricing',s:'2,891',t:'3m 18s',b:'38%'},
  {p:'/features',s:'1,943',t:'5m 44s',b:'31%'},
  {p:'/blog/growth',s:'1,122',t:'7m 12s',b:'52%'},
  {p:'/docs',s:'887',t:'9m 30s',b:'18%'},
  {p:'/changelog',s:'543',t:'4m 05s',b:'44%'},
];
const aDevices = [
  {d:'Desktop',p:'62%',c:'var(--accent)',sub:'6.4% CVR · 10m 12s avg'},
  {d:'Mobile',p:'31%',c:'var(--accent-2)',sub:'2.1% CVR · 5m 20s avg'},
  {d:'Tablet',p:'7%',c:'var(--accent-3)',sub:'3.8% CVR · 7m 44s avg'},
];
const aFunnel = [
  {step:'Visitors',n:'17,241',pct:'100%',c:'var(--accent)',desc:'All traffic landing on any page.',drop:''},
  {step:'Trial Signup',n:'4,281',pct:'24.8%',c:'var(--accent)',desc:'Users who started a free trial.',drop:'75.2% dropped off from visitors'},
  {step:'Active Users',n:'2,060',pct:'12.0%',c:'var(--accent-2)',desc:'Trial users who completed onboarding.',drop:'51.9% dropped off from trial'},
  {step:'Paid Users',n:'831',pct:'4.82%',c:'var(--accent-3)',desc:'Users who upgraded to a paid plan.',drop:'59.7% dropped off from active'},
  {step:'Retained 90d',n:'698',pct:'4.05%',c:'var(--success)',desc:'Paid users still active after 90 days.',drop:'16.0% dropped off from paid'},
];
const aCohorts = [
  {m:'May 2026',sz:'1,284',wk:['71%','58%','49%','44%','38%','34%']},
  {m:'Apr 2026',sz:'1,102',wk:['68%','54%','46%','41%','35%','31%']},
  {m:'Mar 2026',sz:'984',wk:['65%','51%','43%','38%','33%','28%']},
  {m:'Feb 2026',sz:'876',wk:['62%','49%','41%','36%','30%','26%']},
];
const aCountries = [
  {flag:'🇵🇰',c:'Pakistan',r:'$48,200',p:'22.9%',u:'2,841'},
  {flag:'🇺🇸',c:'United States',r:'$41,800',p:'19.9%',u:'3,102'},
  {flag:'🇬🇧',c:'United Kingdom',r:'$28,400',p:'13.5%',u:'1,842'},
  {flag:'🇩🇪',c:'Germany',r:'$22,100',p:'10.5%',u:'1,204'},
  {flag:'🇨🇦',c:'Canada',r:'$18,600',p:'8.9%',u:'982'},
  {flag:'🇦🇺',c:'Australia',r:'$14,200',p:'6.8%',u:'741'},
];

function aRow(label,val){return '<div style="display:flex;justify-content:space-between;padding:10px;background:var(--bg-2);border-radius:8px;font-size:13px;font-family:Geist Mono,monospace"><span style="color:var(--text-2)">'+label+'</span><span style="font-weight:600">'+val+'</span></div>';}
function aBtn(txt,action){return '<button class="btn btn-ghost" onclick="'+action+'">'+txt+'</button>';}
function aBtnP(txt,action){return '<button class="btn btn-primary" onclick="'+action+'">'+txt+'</button>';}

function showAStat(i){
  var s=aStats[i];
  var body='<p style="color:var(--text-1);font-size:13.5px;line-height:1.6;margin-bottom:16px">'+s.detail+'</p><div style="display:flex;flex-direction:column;gap:8px">'+s.rows.map(function(r){return aRow(r[0],r[1]);}).join('')+'</div>';
  openModal(s.k+' Details',body,aBtn('Close','closeModal()')+aBtnP('Export','closeModal();showToast("'+s.k+' exported!","success")'));
}
function showASource(i){
  var s=aSources[i];
  var body='<div style="display:flex;flex-direction:column;gap:8px">'+aRow('Visitors',s.v)+aRow('Conversions',s.c)+aRow('Revenue',s.r)+aRow('Conv. Rate',s.cvr)+aRow('Trend',s.trend)+'</div>';
  openModal(s.s+' Channel',body,aBtn('Close','closeModal()')+aBtnP('Export Channel','closeModal();showToast("'+s.s+' exported!","success")'));
}
function showAPage(i){
  var pg=aPages[i];
  var ex=Math.round(parseInt(pg.b)*0.8)+'%';
  var body='<div style="display:flex;flex-direction:column;gap:8px">'+aRow('Sessions',pg.s)+aRow('Avg Time on Page',pg.t)+aRow('Bounce Rate',pg.b)+aRow('Exit Rate',ex)+'</div>';
  openModal('Page: '+pg.p,body,aBtn('Close','closeModal()')+aBtnP('View Heatmap','closeModal();showToast("Heatmap loaded!","success")'));
}
function showADevice(i){
  var d=aDevices[i];
  var body='<div style="padding:16px;background:var(--bg-2);border-radius:10px;margin-bottom:14px"><div style="font-size:28px;font-weight:700;font-family:Geist Mono,monospace">'+d.p+'</div><div style="font-size:12px;color:var(--text-2);margin-top:3px">of all sessions</div></div><p style="color:var(--text-1);font-size:13.5px;line-height:1.6">'+d.sub+'</p>';
  openModal(d.d+' Sessions',body,aBtn('Close','closeModal()')+aBtnP('Download Report','closeModal();showToast("'+d.d+' report downloaded!","success")'));
}
function showAFunnel(i){
  var f=aFunnel[i];
  var drop=f.drop?'<div style="padding:10px;background:rgba(248,113,113,0.1);border:1px solid rgba(248,113,113,0.2);border-radius:8px;font-size:13px;color:var(--danger);margin:10px 0">Drop-off: '+f.drop+'</div>':'';
  var body='<div style="padding:14px;background:var(--bg-2);border-radius:10px;margin-bottom:12px"><div style="font-size:28px;font-weight:700;font-family:Geist Mono,monospace">'+f.n+'</div><div style="font-size:12px;color:var(--text-2);margin-top:4px">'+f.pct+' of total visitors</div></div>'+drop+'<p style="color:var(--text-1);font-size:13.5px;line-height:1.6">'+f.desc+'</p>';
  openModal(f.step+' Stage',body,aBtn('Close','closeModal()')+aBtnP('Optimize','closeModal();showToast("Optimizing '+f.step+'...","success")'));
}
function showACohort(m,w,pct){
  openModal(m+' Cohort',aRow('Week',w)+aRow('Retention',pct)+aRow('Status',parseInt(pct)>=60?'Healthy':parseInt(pct)>=40?'At Risk':'Needs Action'),aBtn('Close','closeModal()'));
}
function showACountry(i){
  var co=aCountries[i];
  var body='<div style="display:flex;flex-direction:column;gap:8px">'+aRow('Revenue',co.r)+aRow('% of Total',co.p)+aRow('Users',co.u)+'</div>';
  openModal(co.flag+' '+co.c,body,aBtn('Close','closeModal()')+aBtnP('Target Campaign','closeModal();showToast("'+co.c+' campaign launched!","success")'));
}
function showAFilter(){
  openModal('Filter Traffic',
    '<div class="form-group"><label class="form-label">Date Range</label><select class="form-input"><option>Last 7 days</option><option selected>Last 30 days</option><option>Last 90 days</option></select></div><div class="form-group"><label class="form-label">Source Type</label><select class="form-input"><option>All Sources</option><option>Paid Only</option><option>Organic Only</option></select></div>',
    aBtn('Cancel','closeModal()')+aBtnP('Apply','closeModal();showToast("Filter applied!","success")')
  );
}
function showAExport(){
  openModal('Export Report',
    '<div class="form-group"><label class="form-label">Format</label><select class="form-input"><option>PDF Report</option><option>CSV Data</option><option>Excel Spreadsheet</option></select></div><div class="form-group"><label class="form-label">Date Range</label><select class="form-input"><option>Last 30 days</option><option>Last 90 days</option><option>This year</option></select></div>',
    aBtn('Cancel','closeModal()')+aBtnP('Export Now','closeModal();showToast("Report exported!","success")')
  );
}
function showASchedule(){
  openModal('Schedule Report',
    '<div class="form-group"><label class="form-label">Frequency</label><select class="form-input"><option>Weekly — every Monday</option><option>Monthly — 1st of month</option><option>Daily — every morning</option></select></div><div class="form-group"><label class="form-label">Send To</label><input class="form-input" value="ayesha@northwindlabs.com" type="email"></div>',
    aBtn('Cancel','closeModal()')+aBtnP('Schedule','closeModal();showToast("Report scheduled!","success")')
  );
}
function showAFunnelInsight(){
  openModal('Funnel Analysis',
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6">The biggest drop-off is at the <b>Trial Signup to Active User</b> step (52% drop). Cascade AI recommends improving onboarding with an interactive checklist to recover ~800 users/month.</p>',
    aBtn('Close','closeModal()')+aBtnP('Run Experiment','closeModal();navigate("experiments");showToast("Experiment created!","success")')
  );
}
function showADeviceInsight(){
  openModal('Device Insight',
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6">Mobile usage grew 18% this month. Mobile conversion is 2.1% vs desktop 6.4%. Consider optimizing mobile onboarding flow.</p>',
    aBtn('Close','closeModal()')+aBtnP('Fix with Experiment','closeModal();navigate("experiments");showToast("Mobile experiment created!","success")')
  );
}
function showACohortInsight(){
  openModal('Cohort Insights',
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6">Week 1 retention improved from 62% to 71% after the onboarding nudge automation launched. Users who complete the setup checklist retain at 84% in Week 1.</p>',
    aBtn('Close','closeModal()')
  );
}

function renderAnalytics() {
  document.querySelector('.content').innerHTML = `
  <div class="page-hdr reveal"><div><div class="ttl">Analytics</div><div class="sub">Deep metrics across all your signals</div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <div class="tabs" id="rangeTabs">
        ${[['7D','7 Days'],['30D','30 Days'],['90D','90 Days'],['1Y','1 Year']].map(([k,l])=>`<button class="tab ${analyticsRange===k?'active':''}" onclick="analyticsRange='${k}';navigate('analytics')">${l}</button>`).join('')}
      </div>
      <button class="btn btn-ghost btn-sm" onclick="showAExport()">Export</button>
      <button class="btn btn-primary btn-sm" onclick="showASchedule()">Schedule Report</button>
    </div>
  </div>

  <div class="stat-row reveal">
    ${aStats.map((s,i)=>`
    <div class="stat-box" onclick="showAStat(${i})">
      <div class="stat-val">${s.v}</div>
      <div class="stat-key">${s.k}</div>
      <div style="font-size:11.5px;color:var(--success);margin-top:6px;font-family:Geist Mono,monospace">${s.d}</div>
    </div>`).join('')}
  </div>

  <div class="panel reveal">
    <div class="panel-head">
      <div><div class="panel-title">Traffic Sources</div><div class="panel-sub">Where your users come from</div></div>
      <div style="display:flex;gap:8px">
        <button class="ai-chip" onclick="showAFilter()">Last 30 days</button>
        <button class="ai-chip" onclick="showToast('Switching to chart view','info')">Chart View</button>
      </div>
    </div>
    <table class="tbl">
      <thead><tr><th>Source</th><th>Visitors</th><th>Conversions</th><th>Revenue</th><th>CVR</th><th>Trend</th></tr></thead>
      <tbody>
        ${aSources.map((s,i)=>`
        <tr onclick="showASource(${i})" style="cursor:pointer">
          <td style="font-weight:500">${s.s}</td>
          <td style="font-family:Geist Mono,monospace">${s.v}</td>
          <td style="font-family:Geist Mono,monospace">${s.c}</td>
          <td style="font-family:Geist Mono,monospace;color:var(--success)">${s.r}</td>
          <td><span class="badge badge-g">${s.cvr}</span></td>
          <td><span class="badge badge-${s.tc}">${s.trend}</span></td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>

  <div class="panel reveal">
    <div class="panel-head">
      <div><div class="panel-title">Conversion Funnel</div><div class="panel-sub">Visitor to Paid user journey</div></div>
      <button class="ai-chip" onclick="showAFunnelInsight()">AI Insight</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;margin-top:4px">
      ${aFunnel.map((f,i)=>`
      <div style="cursor:pointer;padding:4px 0" onclick="showAFunnel(${i})">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-size:13px">
          <span style="font-weight:500">${f.step}</span>
          <span style="font-family:Geist Mono,monospace;color:var(--text-2)">${f.n} &nbsp;<span style="color:${f.c}">${f.pct}</span></span>
        </div>
        <div style="height:10px;background:var(--bg-2);border-radius:5px;overflow:hidden">
          <div style="height:100%;width:${f.pct};background:${f.c};border-radius:5px;transition:width 1.2s cubic-bezier(.16,1,.3,1)"></div>
        </div>
      </div>`).join('')}
    </div>
  </div>

  <div class="split-row">
    <div class="panel reveal">
      <div class="panel-head">
        <div><div class="panel-title">Top Pages</div><div class="panel-sub">By sessions this month</div></div>
        <button class="ai-chip" onclick="showToast('Loading all pages...','info')">View all</button>
      </div>
      <table class="tbl">
        <thead><tr><th>Page</th><th>Sessions</th><th>Avg Time</th><th>Bounce</th></tr></thead>
        <tbody>
          ${aPages.map((pg,i)=>`
          <tr onclick="showAPage(${i})" style="cursor:pointer">
            <td style="font-family:Geist Mono,monospace;font-size:12px">${pg.p}</td>
            <td style="font-family:Geist Mono,monospace">${pg.s}</td>
            <td style="font-family:Geist Mono,monospace;color:var(--text-2)">${pg.t}</td>
            <td><span class="badge ${parseInt(pg.b)>45?'badge-r':parseInt(pg.b)>30?'badge-y':'badge-g'}">${pg.b}</span></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div class="panel reveal">
      <div class="panel-head">
        <div><div class="panel-title">Devices &amp; Browsers</div><div class="panel-sub">Session breakdown</div></div>
        <button class="ai-chip" onclick="showADeviceInsight()">AI Tip</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:14px;margin-top:4px">
        ${aDevices.map((dv,i)=>`
        <div style="cursor:pointer" onclick="showADevice(${i})">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
            <span style="font-weight:500">${dv.d}</span>
            <span style="font-family:Geist Mono,monospace;color:var(--text-2)">${dv.p}</span>
          </div>
          <div style="height:8px;background:var(--bg-2);border-radius:4px;overflow:hidden;margin-bottom:4px">
            <div style="height:100%;width:${dv.p};background:${dv.c};border-radius:4px;transition:width 1s cubic-bezier(.16,1,.3,1)"></div>
          </div>
          <div style="font-size:11.5px;color:var(--text-3);font-family:Geist Mono,monospace">${dv.sub}</div>
        </div>`).join('')}
      </div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border)">
        <div style="font-size:11px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace;margin-bottom:10px">Top Browsers</div>
        ${[['Chrome','58%'],['Safari','24%'],['Firefox','11%'],['Edge','7%']].map(([b,p])=>`
        <div style="display:flex;justify-content:space-between;font-size:13px;padding:7px 0;border-bottom:1px solid var(--border);cursor:pointer" onclick="showToast('${b}: ${p} of all sessions','info')">
          <span>${b}</span><span style="font-family:Geist Mono,monospace;color:var(--text-2)">${p}</span>
        </div>`).join('')}
      </div>
    </div>
  </div>

  <div class="panel reveal">
    <div class="panel-head">
      <div><div class="panel-title">Cohort Retention</div><div class="panel-sub">% of users active each week after signup</div></div>
      <button class="ai-chip" onclick="showACohortInsight()">View Insights</button>
    </div>
    <div style="overflow-x:auto">
      <table class="tbl" style="min-width:580px">
        <thead><tr><th>Cohort</th><th>Size</th><th>Wk 1</th><th>Wk 2</th><th>Wk 3</th><th>Wk 4</th><th>Wk 6</th><th>Wk 8</th></tr></thead>
        <tbody id="cohortBody"></tbody>
      </table>
    </div>
  </div>

  <div class="panel reveal">
    <div class="panel-head">
      <div><div class="panel-title">Top Countries</div><div class="panel-sub">Revenue by geography</div></div>
      <button class="ai-chip" onclick="showToast('Opening map view...','info')">Map View</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
      ${aCountries.map((co,i)=>`
      <div style="display:flex;align-items:center;gap:12px;padding:10px;border-radius:10px;cursor:pointer;transition:background .15s" onmouseenter="this.style.background='var(--surface-hover)'" onmouseleave="this.style.background=''" onclick="showACountry(${i})">
        <span style="font-size:20px">${co.flag}</span>
        <span style="font-size:13.5px;font-weight:500;flex:1">${co.c}</span>
        <div style="width:110px;height:6px;background:var(--bg-2);border-radius:3px;overflow:hidden"><div style="height:100%;width:${co.p};background:var(--accent);border-radius:3px"></div></div>
        <span style="font-family:Geist Mono,monospace;font-size:12.5px;color:var(--success);min-width:60px;text-align:right">${co.r}</span>
        <span style="font-size:11px;color:var(--text-3);font-family:Geist Mono,monospace;min-width:40px;text-align:right">${co.p}</span>
      </div>`).join('')}
    </div>
  </div>`;

  // Cohort table — built in JS to avoid inline string issues
  var tbody = document.getElementById('cohortBody');
  if(tbody) {
    tbody.innerHTML = aCohorts.map(function(co){
      var wkLabels = ['Wk 1','Wk 2','Wk 3','Wk 4','Wk 6','Wk 8'];
      var cells = co.wk.map(function(w,wi){
        var pct=parseInt(w);
        var bg=pct>=60?'rgba(74,222,128,0.15)':pct>=40?'rgba(251,191,36,0.12)':'rgba(248,113,113,0.1)';
        var col=pct>=60?'var(--success)':pct>=40?'var(--warn)':'var(--danger)';
        return '<td style="cursor:pointer" data-m="'+co.m+'" data-w="'+wkLabels[wi]+'" data-p="'+w+'"><span style="display:inline-block;padding:3px 10px;border-radius:6px;background:'+bg+';color:'+col+';font-family:Geist Mono,monospace;font-size:12px;font-weight:600">'+w+'</span></td>';
      }).join('');
      return '<tr><td style="font-weight:500">'+co.m+'</td><td style="font-family:Geist Mono,monospace;color:var(--text-2)">'+co.sz+'</td>'+cells+'</tr>';
    }).join('');
    tbody.querySelectorAll('td[data-m]').forEach(function(td){
      td.onclick=function(){showACohort(td.dataset.m,td.dataset.w,td.dataset.p);};
    });
  }
}

// ============ AUTOMATIONS PAGE ============
const automationData = [
  {icon:'🔔',name:'Onboarding Nudge',desc:'Sends email sequence to new free users on days 1, 3, and 7',runs:1284,active:true,trigger:'User signup',action:'Send Email',lastRun:'2 min ago',nextRun:'On next signup'},
  {icon:'💰',name:'Upsell Trigger',desc:'Fires when user hits 80% of their event quota',runs:342,active:true,trigger:'Event threshold',action:'Send Email',lastRun:'14 min ago',nextRun:'When threshold hit'},
  {icon:'📊',name:'Weekly Digest',desc:'Sends performance summary every Monday at 9am',runs:48,active:true,trigger:'Schedule',action:'Send Email',lastRun:'Mon 9:00am',nextRun:'Mon 9:00am'},
  {icon:'🚨',name:'Churn Alert',desc:'Notifies team when a user is inactive for 14+ days',runs:89,active:false,trigger:'Inactivity',action:'Send Slack',lastRun:'3 days ago',nextRun:'Paused'},
  {icon:'🎉',name:'Revenue Milestone',desc:'Posts to Slack when an MRR milestone is reached',runs:12,active:true,trigger:'Revenue event',action:'Send Slack',lastRun:'Last week',nextRun:'On milestone'},
  {icon:'🔄',name:'Data Sync',desc:'Syncs CRM data with analytics every 6 hours',runs:2840,active:true,trigger:'Schedule',action:'Webhook',lastRun:'1 hr ago',nextRun:'In 5 hrs'},
  {icon:'📧',name:'Win-back Campaign',desc:'Targets churned users after 30 days of inactivity',runs:156,active:false,trigger:'Churn event',action:'Send Email',lastRun:'2 weeks ago',nextRun:'Paused'},
  {icon:'📝',name:'NPS Survey',desc:'Sends satisfaction survey after 30 days of being active',runs:623,active:true,trigger:'User milestone',action:'Send Email',lastRun:'Yesterday',nextRun:'On milestone'},
];
let autoFilter = 'all';

function openAutoDetail(i) {
  var a = automationData[i];
  var statusBadge = a.active
    ? '<span class="badge badge-g">Active</span>'
    : '<span class="badge badge-r">Paused</span>';
  var body = '<div style="display:flex;flex-direction:column;gap:10px">'
    + '<div style="display:flex;align-items:center;gap:12px;padding:14px;background:var(--bg-2);border-radius:12px">'
    + '<span style="font-size:32px">' + a.icon + '</span>'
    + '<div><div style="font-size:15px;font-weight:600">' + a.name + '</div>'
    + '<div style="font-size:12.5px;color:var(--text-2);margin-top:3px">' + a.desc + '</div></div>'
    + statusBadge + '</div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Trigger</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + a.trigger + '</div></div>'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Action</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + a.action + '</div></div>'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Total Runs</div><div style="font-size:18px;font-weight:700;font-family:Geist Mono,monospace;margin-top:4px">' + a.runs.toLocaleString() + '</div></div>'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Next Run</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + a.nextRun + '</div></div>'
    + '</div>'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px"><div style="font-size:11px;color:var(--text-3);font-family:Geist Mono,monospace">Last run: ' + a.lastRun + '</div></div>'
    + '</div>';
  var toggleLabel = a.active ? 'Pause' : 'Enable';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Close</button>'
    + '<button class="btn btn-ghost" onclick="closeModal();openAutoEdit(' + i + ')">Edit</button>'
    + '<button class="btn btn-primary" onclick="closeModal();automationData[' + i + '].runs++;showToast(\'Running ' + a.name + '...\',\'success\')">Run Now</button>';
  openModal(a.name, body, foot);
}

function openAutoEdit(i) {
  var a = automationData[i];
  var body = '<div class="form-group"><label class="form-label">Name</label><input class="form-input" id="editAutoName" value="' + a.name + '"></div>'
    + '<div class="form-group"><label class="form-label">Description</label><textarea class="form-input" id="editAutoDesc" rows="3">' + a.desc + '</textarea></div>'
    + '<div class="form-group"><label class="form-label">Trigger</label><select class="form-input" id="editAutoTrigger"><option' + (a.trigger==='User signup'?' selected':'') + '>User signup</option><option' + (a.trigger==='Event threshold'?' selected':'') + '>Event threshold</option><option' + (a.trigger==='Schedule'?' selected':'') + '>Schedule</option><option' + (a.trigger==='Inactivity'?' selected':'') + '>Inactivity</option><option' + (a.trigger==='Revenue event'?' selected':'') + '>Revenue event</option><option' + (a.trigger==='Churn event'?' selected':'') + '>Churn event</option><option' + (a.trigger==='User milestone'?' selected':'') + '>User milestone</option></select></div>'
    + '<div class="form-group"><label class="form-label">Action</label><select class="form-input" id="editAutoAction"><option' + (a.action==='Send Email'?' selected':'') + '>Send Email</option><option' + (a.action==='Send Slack'?' selected':'') + '>Send Slack</option><option' + (a.action==='Webhook'?' selected':'') + '>Webhook</option><option' + (a.action==='Create Task'?' selected':'') + '>Create Task</option></select></div>';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="'
    + 'automationData[' + i + '].name=document.getElementById(\'editAutoName\').value;'
    + 'automationData[' + i + '].desc=document.getElementById(\'editAutoDesc\').value;'
    + 'automationData[' + i + '].trigger=document.getElementById(\'editAutoTrigger\').value;'
    + 'automationData[' + i + '].action=document.getElementById(\'editAutoAction\').value;'
    + 'closeModal();renderAutomations();showToast(\'Changes saved!\',\'success\')">Save Changes</button>';
  openModal('Edit Automation', body, foot);
}

function deleteAuto(i) {
  var name = automationData[i].name;
  if (confirm('Delete "' + name + '"? This cannot be undone.')) {
    automationData.splice(i, 1);
    renderAutomations();
    showToast(name + ' deleted', 'error');
  }
}

function newAutomation() {
  var body = '<div class="form-group"><label class="form-label">Name</label><input class="form-input" id="newAutoName" placeholder="My Automation"></div>'
    + '<div class="form-group"><label class="form-label">Description</label><textarea class="form-input" id="newAutoDesc" placeholder="What does this automation do?"></textarea></div>'
    + '<div class="form-group"><label class="form-label">Trigger</label><select class="form-input" id="newAutoTrigger"><option>User signup</option><option>Event threshold</option><option>Schedule</option><option>Inactivity</option><option>Revenue event</option><option>Churn event</option><option>User milestone</option></select></div>'
    + '<div class="form-group"><label class="form-label">Action</label><select class="form-input" id="newAutoAction"><option>Send Email</option><option>Send Slack</option><option>Webhook</option><option>Create Task</option></select></div>';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="'
    + 'var nm=document.getElementById(\'newAutoName\').value.trim();'
    + 'if(!nm){showToast(\'Enter a name\',\'warn\');return;}'
    + 'automationData.push({icon:\'⚡\',name:nm,desc:document.getElementById(\'newAutoDesc\').value||\'New automation\',runs:0,active:true,trigger:document.getElementById(\'newAutoTrigger\').value,action:document.getElementById(\'newAutoAction\').value,lastRun:\'Never\',nextRun:\'On trigger\'});'
    + 'closeModal();renderAutomations();showToast(nm+\' created!\',\'success\')">Create Automation</button>';
  openModal('New Automation', body, foot);
}

function renderAutomations() {
  var active = automationData.filter(function(a){return a.active;}).length;
  var filtered = autoFilter==='active' ? automationData.filter(function(a){return a.active;})
    : autoFilter==='paused' ? automationData.filter(function(a){return !a.active;})
    : automationData;

  var html = '<div class="page-hdr reveal"><div><div class="ttl">Automations</div><div class="sub">'
    + active + ' active · ' + (automationData.length-active) + ' paused</div></div>'
    + '<button class="btn btn-primary" onclick="newAutomation()">+ New Automation</button></div>'
    + '<div style="display:flex;gap:8px;margin-bottom:4px" class="reveal">'
    + '<button class="auto-btn' + (autoFilter==='all'?' active-filter':'') + '" onclick="autoFilter=\'all\';renderAutomations()" style="' + (autoFilter==='all'?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'') + '">All (' + automationData.length + ')</button>'
    + '<button class="auto-btn' + (autoFilter==='active'?' active-filter':'') + '" onclick="autoFilter=\'active\';renderAutomations()" style="' + (autoFilter==='active'?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'') + '">Active (' + active + ')</button>'
    + '<button class="auto-btn' + (autoFilter==='paused'?' active-filter':'') + '" onclick="autoFilter=\'paused\';renderAutomations()" style="' + (autoFilter==='paused'?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'') + '">Paused (' + (automationData.length-active) + ')</button>'
    + '</div>'
    + '<div class="auto-list reveal" id="autoList"></div>';

  document.querySelector('.content').innerHTML = html;

  var list = document.getElementById('autoList');
  if (!list) return;

  filtered.forEach(function(a, fi) {
    var i = automationData.indexOf(a);
    var item = document.createElement('div');
    item.className = 'auto-item';
    item.style.cursor = 'pointer';
    item.innerHTML = '<div class="auto-icon" style="background:var(--bg-2);border:1px solid var(--border)">' + a.icon + '</div>'
      + '<div class="auto-info"><div class="auto-name">' + a.name + '</div><div class="auto-desc">' + a.desc + '</div></div>'
      + '<div style="font-size:11px;color:var(--text-3);font-family:Geist Mono,monospace;flex-shrink:0;text-align:center">' + a.trigger + '<br><span style="color:var(--text-3);font-size:10px">' + a.lastRun + '</span></div>'
      + '<div class="auto-runs"><span class="auto-runs-val">' + a.runs.toLocaleString() + '</span><span class="auto-runs-lbl">runs</span></div>'
      + '<label class="sw" id="sw_' + i + '"><input type="checkbox" ' + (a.active?'checked':'') + '><span class="sw-track"></span></label>'
      + '<div class="auto-actions">'
      + '<button class="auto-btn" data-edit="' + i + '">Edit</button>'
      + '<button class="auto-btn" data-del="' + i + '" style="color:var(--danger)">Del</button>'
      + '</div>';

    // click on item → detail modal (not on switch/buttons)
    item.addEventListener('click', function(e) {
      if (e.target.closest('.sw') || e.target.closest('.auto-actions')) return;
      openAutoDetail(i);
    });

    // toggle switch
    var sw = item.querySelector('input[type=checkbox]');
    sw.addEventListener('change', function(e) {
      e.stopPropagation();
      automationData[i].active = this.checked;
      showToast(a.name + ' ' + (this.checked ? 'enabled' : 'paused'), this.checked ? 'success' : 'warn');
      // update header count
      var sub = document.querySelector('.page-hdr .sub');
      if (sub) {
        var ac = automationData.filter(function(x){return x.active;}).length;
        sub.textContent = ac + ' active · ' + (automationData.length-ac) + ' paused';
      }
    });

    // edit button
    item.querySelector('[data-edit]').addEventListener('click', function(e) {
      e.stopPropagation();
      openAutoEdit(parseInt(this.dataset.edit));
    });

    // delete button
    item.querySelector('[data-del]').addEventListener('click', function(e) {
      e.stopPropagation();
      deleteAuto(parseInt(this.dataset.del));
    });

    list.appendChild(item);
  });

  if (filtered.length === 0) {
    list.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-3)">No automations found.</div>';
  }
}

// ============ CONVERSATIONS PAGE ============
const convos = [
  {name:'Ayesha Malik',time:'2m ago',prev:'Sounds great, let me check...',unread:2,msgs:[{me:false,text:'Hey, any update on the Q3 report?',t:'10:42'},{me:true,text:'Working on it now, should be ready by EOD.',t:'10:44'},{me:false,text:'Sounds great, let me check the numbers.',t:'10:46'}]},
  {name:'Marcus Chen',time:'18m ago',prev:'The deploy went smooth ✓',unread:0,msgs:[{me:false,text:'Deploy complete. v4.21 is live.',t:'10:20'},{me:true,text:'Nice work! Any issues?',t:'10:22'},{me:false,text:'The deploy went smooth ✓',t:'10:24'}]},
  {name:'Sofia Rinaldi',time:'1h ago',prev:'I will update the design system',unread:1,msgs:[{me:false,text:'The new dashboard mockups are done.',t:'09:30'},{me:true,text:'Looks amazing! Can we update the tokens?',t:'09:35'},{me:false,text:'I will update the design system by Thursday.',t:'09:40'}]},
  {name:'Jordan Kade',time:'2h ago',prev:'Conversion jumped after the test',unread:0,msgs:[{me:false,text:'The A/B test results are in.',t:'08:15'},{me:true,text:'What did we get?',t:'08:17'},{me:false,text:'Conversion jumped 18% after the test!',t:'08:20'}]},
  {name:'Support — Northwind',time:'3h ago',prev:'Thank you, escalating now...',unread:3,msgs:[{me:false,text:'We are seeing issues with the API.',t:'07:45'},{me:true,text:'I am looking into it now.',t:'07:50'},{me:false,text:'Thank you, escalating now to our team.',t:'07:52'}]},
  {name:'Diego Luna',time:'Yesterday',prev:'Deal closed at $2.4K/mo!',unread:0,msgs:[{me:false,text:'Northwind Enterprise signed!',t:'Tue'},{me:true,text:'Amazing! Great work Diego!',t:'Tue'},{me:false,text:'Deal closed at $2.4K/mo!',t:'Tue'}]},
];
let activeConvo = 0;
function renderConversations() {
  document.querySelector('.content').innerHTML = `
  <div class="page-hdr reveal"><div><div class="ttl">Conversations</div><div class="sub">6 active threads</div></div>
    <button class="btn btn-primary" onclick="openModal('New Conversation','<div class=\'form-group\'><label class=\'form-label\'>To</label><input class=\'form-input\' placeholder=\'Name or email\'></div><div class=\'form-group\'><label class=\'form-label\'>Message</label><textarea class=\'form-input\' placeholder=\'Type your message...\'></textarea></div>','<button class=\'btn btn-ghost\' onclick=\'closeModal()\'>Cancel</button><button class=\'btn btn-primary\' onclick=\'closeModal();showToast(\"Message sent!\",\"success\")\'>Send</button>')">+ New Message</button>
  </div>
  <div class="reveal" style="border:1px solid var(--border);border-radius:16px;overflow:hidden">
    <div class="convo-wrap" id="convoWrap"></div>
  </div>`;
  renderConvoUI();
}
function renderConvoUI() {
  const w = document.getElementById('convoWrap');
  if(!w) return;
  w.innerHTML = `
    <div class="convo-list">
      ${convos.map((c,i)=>`
      <div class="convo-row ${i===activeConvo?'active':''}" onclick="activeConvo=${i};renderConvoUI()">
        <div class="convo-row-top"><span class="convo-row-name">${c.name}</span><span class="convo-row-time">${c.time}</span></div>
        <div class="convo-row-prev"><span>${c.prev}</span>${c.unread?`<span class="unread-dot">${c.unread}</span>`:''}</div>
      </div>`).join('')}
    </div>
    <div class="chat-panel">
      <div class="chat-top">
        <div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));display:grid;place-items:center;color:white;font-weight:700;font-size:12px;flex-shrink:0">${convos[activeConvo].name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
        <div style="font-weight:600;font-size:14px">${convos[activeConvo].name}</div>
        <button class="btn btn-ghost btn-sm" style="margin-left:auto" onclick="showToast('Opening profile...','info')">Profile</button>
      </div>
      <div class="chat-msgs">
        ${convos[activeConvo].msgs.map(m=>`
        <div class="bubble-wrap ${m.me?'me':''}">
          <div class="bubble ${m.me?'me':'them'}">${m.text}</div>
          <div class="bubble-time">${m.t}</div>
        </div>`).join('')}
      </div>
      <div class="chat-input-row">
        <input class="chat-in" id="chatInput" placeholder="Type a message..." onkeydown="if(event.key==='Enter'&&this.value.trim()){sendMsg(this.value);this.value=''}">
        <button class="chat-send-btn" onclick="const i=document.getElementById('chatInput');if(i.value.trim()){sendMsg(i.value);i.value=''}">Send</button>
      </div>
    </div>`;
}
function sendMsg(text) {
  convos[activeConvo].msgs.push({me:true,text,t:'Now'});
  convos[activeConvo].prev = text;
  renderConvoUI();
  const msgs = document.querySelector('.chat-msgs');
  if(msgs) msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => {
    const replies = ['Got it, thanks!','On it 👍','Will check and get back to you.','Sounds good!','Let me look into that.'];
    convos[activeConvo].msgs.push({me:false,text:replies[Math.floor(Math.random()*replies.length)],t:'Now'});
    renderConvoUI();
    const msgs2 = document.querySelector('.chat-msgs'); if(msgs2) msgs2.scrollTop=msgs2.scrollHeight;
  }, 1200);
}

// ============ DOCUMENTS PAGE ============
const docs = [
  {icon:'📋',name:'Q3 Growth Report',type:'PDF',size:'2.4 MB',date:'Today',owner:'Ayesha Malik',shared:3,starred:true},
  {icon:'📊',name:'Revenue Dashboard',type:'Sheet',size:'1.1 MB',date:'Yesterday',owner:'Marcus Chen',shared:5,starred:false},
  {icon:'📝',name:'Product Roadmap',type:'Doc',size:'840 KB',date:'2 days ago',owner:'Ayesha Malik',shared:8,starred:true},
  {icon:'🎨',name:'Design System v3',type:'Figma',size:'12 MB',date:'3 days ago',owner:'Sofia Rinaldi',shared:4,starred:false},
  {icon:'📈',name:'Investor Deck Q3',type:'PPT',size:'6.2 MB',date:'Last week',owner:'Ayesha Malik',shared:2,starred:true},
  {icon:'⚙️',name:'API Documentation',type:'Doc',size:'3.1 MB',date:'Last week',owner:'Marcus Chen',shared:6,starred:false},
  {icon:'📧',name:'Email Templates',type:'Doc',size:'520 KB',date:'2 weeks ago',owner:'Jordan Kade',shared:3,starred:false},
  {icon:'🔒',name:'Security Audit',type:'PDF',size:'1.8 MB',date:'Last month',owner:'Priya Tanaka',shared:2,starred:false},
];
let docView = 'grid';
let docQuery = '';

function openDocDetail(i) {
  var d = docs[i];
  var body = '<div style="display:flex;align-items:center;gap:16px;padding:16px;background:var(--bg-2);border-radius:12px;margin-bottom:14px">'
    + '<span style="font-size:42px">' + d.icon + '</span>'
    + '<div><div style="font-size:16px;font-weight:600">' + d.name + '</div>'
    + '<div style="font-size:12px;color:var(--text-2);font-family:Geist Mono,monospace;margin-top:4px">' + d.type + ' &nbsp;·&nbsp; ' + d.size + '</div></div></div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px">'
    + '<div style="padding:11px;background:var(--bg-2);border-radius:9px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Owner</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + d.owner + '</div></div>'
    + '<div style="padding:11px;background:var(--bg-2);border-radius:9px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Modified</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + d.date + '</div></div>'
    + '<div style="padding:11px;background:var(--bg-2);border-radius:9px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">File Size</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + d.size + '</div></div>'
    + '<div style="padding:11px;background:var(--bg-2);border-radius:9px"><div style="font-size:10px;color:var(--text-3);text-transform:uppercase;letter-spacing:.08em;font-family:Geist Mono,monospace">Shared with</div><div style="font-size:13px;font-weight:500;margin-top:4px">' + d.shared + ' people</div></div>'
    + '</div>';

  // Build footer buttons via DOM so no string escaping issues
  var overlay = document.getElementById('modalOverlay');
  document.getElementById('modalTitle').textContent = d.name;
  document.getElementById('modalBody').innerHTML = body;
  var foot = document.getElementById('modalFoot');
  foot.innerHTML = '';

  var btnClose = document.createElement('button');
  btnClose.className = 'btn btn-ghost';
  btnClose.textContent = 'Close';
  btnClose.onclick = closeModal;

  var btnStar = document.createElement('button');
  btnStar.className = 'btn btn-ghost';
  btnStar.textContent = d.starred ? '★ Starred' : '☆ Star';
  btnStar.onclick = function() {
    docs[i].starred = !docs[i].starred;
    showToast(docs[i].starred ? 'Starred!' : 'Unstarred', 'info');
    closeModal();
    reDrawDocs();
  };

  var btnShare = document.createElement('button');
  btnShare.className = 'btn btn-ghost';
  btnShare.textContent = 'Share';
  btnShare.onclick = function() { closeModal(); openDocShare(i); };

  var btnDl = document.createElement('button');
  btnDl.className = 'btn btn-primary';
  btnDl.textContent = 'Download';
  btnDl.onclick = function() { closeModal(); showToast('Downloading ' + d.name + '...', 'success'); };

  foot.appendChild(btnClose);
  foot.appendChild(btnStar);
  foot.appendChild(btnShare);
  foot.appendChild(btnDl);
  overlay.classList.add('show');
}

function openDocShare(i) {
  var d = docs[i];
  var body = '<div class="form-group"><label class="form-label">Share with (email)</label><input class="form-input" placeholder="colleague@company.com" type="email"></div>'
    + '<div class="form-group"><label class="form-label">Permission</label><select class="form-input"><option>Can view</option><option>Can comment</option><option>Can edit</option></select></div>'
    + '<div style="padding:12px;background:var(--bg-2);border-radius:10px;font-size:13px;color:var(--text-2)">Currently shared with <b style="color:var(--text-0)">' + d.shared + ' people</b></div>';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="docs[' + i + '].shared++;closeModal();showToast(\'Invite sent!\',\'success\')">Send Invite</button>';
  openModal('Share: ' + d.name, body, foot);
}

function openDocRename(i) {
  var d = docs[i];
  var body = '<div class="form-group"><label class="form-label">File Name</label><input class="form-input" id="renameInput" value="' + d.name + '"></div>';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="var v=document.getElementById(\'renameInput\').value.trim();if(v){docs[' + i + '].name=v;closeModal();renderDocuments();showToast(\'Renamed!\',\'success\')}">Rename</button>';
  openModal('Rename File', body, foot);
}

function deleteDoc(i) {
  if (confirm('Delete "' + docs[i].name + '"? This cannot be undone.')) {
    var name = docs[i].name;
    docs.splice(i, 1);
    renderDocuments();
    showToast(name + ' deleted', 'error');
  }
}

function uploadDoc() {
  var body = '<div class="form-group"><label class="form-label">File Name</label><input class="form-input" id="uploadName" placeholder="My Document"></div>'
    + '<div class="form-group"><label class="form-label">Type</label><select class="form-input" id="uploadType"><option>PDF</option><option>Doc</option><option>Sheet</option><option>PPT</option><option>Figma</option></select></div>'
    + '<div style="border:2px dashed var(--border);border-radius:12px;padding:28px;text-align:center;color:var(--text-2);cursor:pointer;transition:border-color .2s" onmouseenter="this.style.borderColor=\'var(--accent)\'" onmouseleave="this.style.borderColor=\'var(--border)\'">'
    + '<div style="font-size:28px;margin-bottom:8px">📁</div>'
    + '<div style="font-size:13.5px;font-weight:500">Click to browse or drag &amp; drop</div>'
    + '<div style="font-size:12px;color:var(--text-3);margin-top:4px">PDF, Doc, Sheet, PPT, Figma — max 50 MB</div></div>';
  var foot = '<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>'
    + '<button class="btn btn-primary" onclick="'
    + 'var nm=document.getElementById(\'uploadName\').value.trim();'
    + 'var tp=document.getElementById(\'uploadType\').value;'
    + 'if(!nm){showToast(\'Enter a file name\',\'warn\');return;}'
    + 'var icons={PDF:\'📋\',Doc:\'📝\',Sheet:\'📊\',PPT:\'📈\',Figma:\'🎨\'};'
    + 'docs.unshift({icon:icons[tp]||\'📄\',name:nm,type:tp,size:\'—\',date:\'Just now\',owner:\'Ayesha Malik\',shared:0,starred:false});'
    + 'closeModal();renderDocuments();showToast(nm+\' uploaded!\',\'success\')">Upload</button>';
  openModal('Upload Document', body, foot);
}

function renderDocuments() {
  var filtered = docs.filter(function(d) {
    return !docQuery || d.name.toLowerCase().includes(docQuery.toLowerCase()) || d.type.toLowerCase().includes(docQuery.toLowerCase());
  });
  var starred = docs.filter(function(d){return d.starred;}).length;

  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Documents</div><div class="sub">' + docs.length + ' files · ' + starred + ' starred</div></div>'
    + '<div style="display:flex;gap:8px">'
    + '<button class="auto-btn" onclick="docView=\'grid\';renderDocuments()" style="' + (docView==='grid'?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'') + '" title="Grid view">▦</button>'
    + '<button class="auto-btn" onclick="docView=\'list\';renderDocuments()" style="' + (docView==='list'?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'') + '" title="List view">☰</button>'
    + '<button class="btn btn-primary" onclick="uploadDoc()">+ Upload</button>'
    + '</div></div>'
    + '<div class="panel reveal">'
    + '<div style="display:flex;gap:10px;margin-bottom:16px">'
    + '<input class="form-input" placeholder="Search documents..." value="' + docQuery + '" oninput="docQuery=this.value;renderDocuments()" style="flex:1">'
    + '<button class="auto-btn" onclick="docQuery=\'\';renderDocuments()">Clear</button>'
    + '</div>'
    + '<div id="docContainer"></div>'
    + '</div>';

  var container = document.getElementById('docContainer');
  if (!container) return;

  if (filtered.length === 0) {
    container.innerHTML = '<div style="padding:40px;text-align:center;color:var(--text-3)">No documents found.</div>';
    return;
  }

  if (docView === 'grid') {
    container.className = 'doc-grid';
    filtered.forEach(function(d) {
      var i = docs.indexOf(d);
      var card = document.createElement('div');
      card.className = 'doc-card';
      card.style.position = 'relative';
      card.innerHTML = (d.starred ? '<div style="position:absolute;top:10px;right:10px;font-size:14px;color:var(--warn)">★</div>' : '')
        + '<div class="doc-icon">' + d.icon + '</div>'
        + '<div class="doc-name">' + d.name + '</div>'
        + '<div class="doc-meta">' + d.type + ' · ' + d.size + '</div>'
        + '<div class="doc-meta" style="margin-top:2px;color:var(--text-3)">' + d.date + '</div>'
        + '<div style="display:flex;gap:6px;margin-top:10px;justify-content:center">'
        + '<button class="auto-btn" data-action="download" style="font-size:11px">↓ Download</button>'
        + '<button class="auto-btn" data-action="share" style="font-size:11px">Share</button>'
        + '<button class="auto-btn" data-action="more" style="font-size:11px">•••</button>'
        + '</div>';
      card.querySelector('[data-action=download]').onclick = function(e) { e.stopPropagation(); showToast('Downloading ' + d.name + '...', 'success'); };
      card.querySelector('[data-action=share]').onclick = function(e) { e.stopPropagation(); openDocShare(i); };
      card.querySelector('[data-action=more]').onclick = function(e) {
        e.stopPropagation();
        openModal('Options: ' + d.name,
          '<div style="display:flex;flex-direction:column;gap:8px">'
          + '<button class="btn btn-ghost btn-block" onclick="closeModal();openDocRename(' + i + ')">Rename</button>'
          + '<button class="btn btn-ghost btn-block" onclick="docs[' + i + '].starred=!docs[' + i + '].starred;closeModal();renderDocuments();showToast(docs[' + i + '].starred?\'Starred!\':\'Unstarred\',\'info\')">' + (d.starred?'Remove Star':'Add Star') + '</button>'
          + '<button class="btn btn-ghost btn-block" onclick="closeModal();showToast(\'Link copied!\',\'success\')">Copy Link</button>'
          + '<button class="btn btn-ghost btn-block" style="color:var(--danger)" onclick="closeModal();deleteDoc(' + i + ')">Delete</button>'
          + '</div>',
          '<button class="btn btn-ghost" onclick="closeModal()">Close</button>'
        );
      };
      card.addEventListener('click', function() { openDocDetail(i); });
      container.appendChild(card);
    });
  } else {
    // list view
    container.innerHTML = '';
    var table = document.createElement('table');
    table.className = 'tbl';
    table.innerHTML = '<thead><tr><th>Name</th><th>Type</th><th>Size</th><th>Owner</th><th>Modified</th><th>Actions</th></tr></thead><tbody id="docListBody"></tbody>';
    container.appendChild(table);
    var tbody = document.getElementById('docListBody');
    filtered.forEach(function(d) {
      var i = docs.indexOf(d);
      var tr = document.createElement('tr');
      tr.style.cursor = 'pointer';
      tr.innerHTML = '<td><span style="margin-right:8px">' + d.icon + '</span>' + (d.starred?'<span style="color:var(--warn);margin-right:6px">★</span>':'') + '<span style="font-weight:500">' + d.name + '</span></td>'
        + '<td><span class="badge badge-a">' + d.type + '</span></td>'
        + '<td style="font-family:Geist Mono,monospace;color:var(--text-2)">' + d.size + '</td>'
        + '<td style="font-size:13px">' + d.owner + '</td>'
        + '<td style="font-family:Geist Mono,monospace;font-size:12px;color:var(--text-2)">' + d.date + '</td>'
        + '<td><div style="display:flex;gap:6px">'
        + '<button class="auto-btn" data-dl style="font-size:11px">Download</button>'
        + '<button class="auto-btn" data-sh style="font-size:11px">Share</button>'
        + '<button class="auto-btn" data-rm style="font-size:11px;color:var(--danger)">Delete</button>'
        + '</div></td>';
      tr.querySelector('[data-dl]').onclick = function(e){e.stopPropagation();showToast('Downloading '+d.name+'...','success');};
      tr.querySelector('[data-sh]').onclick = function(e){e.stopPropagation();openDocShare(i);};
      tr.querySelector('[data-rm]').onclick = function(e){e.stopPropagation();deleteDoc(i);};
      tr.onclick = function(){openDocDetail(i);};
      tbody.appendChild(tr);
    });
  }
  setTimeout(initReveal, 50);
}

function reDrawDocs() { renderDocuments(); }

// ============ PIPELINES PAGE ============
let pipeline = [
  { col:'Backlog', color:'var(--text-3)', cards:[
    {title:'API v2 rate limiting improvements',tags:['backend','Q4'],priority:'Medium',assignee:'Ravi Kumar',desc:'Improve rate limiting logic for v2 API endpoints to handle burst traffic better.'},
    {title:'Mobile responsive fixes for dashboard',tags:['frontend'],priority:'Low',assignee:'Nadia Shah',desc:'Fix layout issues on mobile screens below 768px width.'},
    {title:'Integrate Stripe billing webhooks',tags:['billing','backend'],priority:'High',assignee:'James Okon',desc:'Handle Stripe webhook events for subscription updates, failures, and cancellations.'},
  ]},
  { col:'In Progress', color:'var(--accent)', cards:[
    {title:'AI insights panel redesign',tags:['design','AI'],priority:'High',assignee:'Ayesha Malik',desc:'Redesign the AI insights panel to show more actionable data with better visualizations.'},
    {title:'Onboarding flow A/B test setup',tags:['growth'],priority:'High',assignee:'Carlos Mejia',desc:'Configure A/B test infrastructure for the new 3-step onboarding flow.'},
    {title:'Performance monitoring dashboard',tags:['infra'],priority:'Medium',assignee:'Priya Nair',desc:'Build internal dashboard tracking p95/p99 latencies, error rates, and uptime.'},
  ]},
  { col:'Review', color:'var(--warn)', cards:[
    {title:'v4.21 release — deploy pipeline',tags:['devops'],priority:'High',assignee:'Luca Ferrari',desc:'Finalize CI/CD pipeline for v4.21 release with automated rollback support.'},
    {title:'Pricing page copy update',tags:['marketing'],priority:'Low',assignee:'Emma Chen',desc:'Update pricing page copy to reflect new Pro tier benefits and annual discount.'},
  ]},
  { col:'Done', color:'var(--success)', cards:[
    {title:'Dark mode design system update',tags:['design'],priority:'Medium',assignee:'Ayesha Malik',desc:'Updated all design tokens and components to support dark mode across the product.'},
    {title:'Q3 investor report generation',tags:['finance'],priority:'High',assignee:'Ravi Kumar',desc:'Automated quarterly report generation for investor updates via Cascade AI.'},
    {title:'SSO SAML enterprise integration',tags:['enterprise'],priority:'High',assignee:'James Okon',desc:'Implemented SAML 2.0 SSO integration for enterprise customers.'},
  ]},
];
const tagColors = {backend:'rgba(192,57,43,.2)',frontend:'rgba(139,69,19,.2)',design:'rgba(232,85,68,.2)',AI:'rgba(192,57,43,.15)',growth:'rgba(74,222,128,.1)',billing:'rgba(251,191,36,.12)',infra:'rgba(139,69,19,.15)',devops:'rgba(192,57,43,.12)',marketing:'rgba(232,85,68,.12)',finance:'rgba(74,222,128,.08)',enterprise:'rgba(192,57,43,.12)'};

function pReDraw() { renderPipelines(); }

function openCardDetail(ci, ki) {
  var col = pipeline[ci], card = col.cards[ki];
  var priBadge = card.priority==='High'?'badge-r':card.priority==='Medium'?'badge-y':'badge-a';
  var body = '<div style="margin-bottom:14px;display:flex;gap:8px;align-items:center">'
    + '<span class="badge '+priBadge+'">'+card.priority+' Priority</span>'
    + '<span class="badge" style="background:var(--bg-2);color:var(--text-2)">'+col.col+'</span>'
    + '</div>'
    + '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6;margin-bottom:12px">'+(card.desc||card.title)+'</p>'
    + '<div style="font-size:12px;color:var(--text-2);margin-bottom:12px">👤 '+card.assignee+'</div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap">'
    + card.tags.map(function(t){return '<span style="padding:3px 8px;border-radius:5px;font-size:11px;font-family:Geist Mono,monospace;background:'+(tagColors[t]||'var(--bg-2)')+';border:1px solid var(--border)">'+t+'</span>';}).join('')
    + '</div>';
  document.getElementById('modalTitle').textContent = card.title;
  document.getElementById('modalBody').innerHTML = body;
  var foot = document.getElementById('modalFoot');
  foot.innerHTML = '';

  var btnClose = document.createElement('button');
  btnClose.className='btn btn-ghost'; btnClose.textContent='Close'; btnClose.onclick=closeModal;

  var btnEdit = document.createElement('button');
  btnEdit.className='btn btn-ghost'; btnEdit.textContent='Edit';
  btnEdit.onclick=function(){closeModal();openCardEdit(ci,ki);};

  var btnMove = document.createElement('button');
  btnMove.className='btn btn-ghost'; btnMove.textContent='Move';
  btnMove.onclick=function(){closeModal();openCardMove(ci,ki);};

  var btnDel = document.createElement('button');
  btnDel.className='btn btn-ghost'; btnDel.textContent='Delete'; btnDel.style.color='var(--danger)';
  btnDel.onclick=function(){
    if(confirm('Delete "'+card.title+'"?')){
      pipeline[ci].cards.splice(ki,1);
      closeModal(); pReDraw(); showToast('Task deleted','info');
    }
  };

  foot.appendChild(btnClose); foot.appendChild(btnEdit);
  foot.appendChild(btnMove); foot.appendChild(btnDel);
  document.getElementById('modalOverlay').classList.add('show');
}

function openCardEdit(ci, ki) {
  var card = pipeline[ci].cards[ki];
  var body = '<div class="form-group"><label class="form-label">Title</label><input class="form-input" id="ceTitle" value="'+card.title+'"></div>'
    + '<div class="form-group"><label class="form-label">Priority</label><select class="form-input" id="cePri">'
    + ['Low','Medium','High'].map(function(p){return '<option'+(card.priority===p?' selected':'')+'>'+p+'</option>';}).join('')
    + '</select></div>'
    + '<div class="form-group"><label class="form-label">Assignee</label><input class="form-input" id="ceAssignee" value="'+card.assignee+'"></div>'
    + '<div class="form-group"><label class="form-label">Description</label><textarea class="form-input" id="ceDesc" rows="3">'+card.desc+'</textarea></div>';
  var foot = document.getElementById('modalFoot');
  document.getElementById('modalTitle').textContent = 'Edit Task';
  document.getElementById('modalBody').innerHTML = body;
  foot.innerHTML = '';

  var btnCancel = document.createElement('button');
  btnCancel.className='btn btn-ghost'; btnCancel.textContent='Cancel'; btnCancel.onclick=closeModal;

  var btnSave = document.createElement('button');
  btnSave.className='btn btn-primary'; btnSave.textContent='Save';
  btnSave.onclick=function(){
    var t=document.getElementById('ceTitle').value.trim();
    if(!t){showToast('Title required','warn');return;}
    pipeline[ci].cards[ki].title=t;
    pipeline[ci].cards[ki].priority=document.getElementById('cePri').value;
    pipeline[ci].cards[ki].assignee=document.getElementById('ceAssignee').value;
    pipeline[ci].cards[ki].desc=document.getElementById('ceDesc').value;
    closeModal(); pReDraw(); showToast('Task updated!','success');
  };
  foot.appendChild(btnCancel); foot.appendChild(btnSave);
  document.getElementById('modalOverlay').classList.add('show');
}

function openCardMove(ci, ki) {
  var card = pipeline[ci].cards[ki];
  var body = '<div class="form-group"><label class="form-label">Move "'+card.title+'" to</label>'
    + '<select class="form-input" id="moveTgt">'
    + pipeline.map(function(col,idx){return '<option value="'+idx+'"'+(idx===ci?' disabled selected':'')+'>'+col.col+(idx===ci?' (current)':'')+'</option>';}).join('')
    + '</select></div>';
  document.getElementById('modalTitle').textContent = 'Move Task';
  document.getElementById('modalBody').innerHTML = body;
  var foot = document.getElementById('modalFoot');
  foot.innerHTML = '';

  var btnCancel = document.createElement('button');
  btnCancel.className='btn btn-ghost'; btnCancel.textContent='Cancel'; btnCancel.onclick=closeModal;

  var btnMove = document.createElement('button');
  btnMove.className='btn btn-primary'; btnMove.textContent='Move';
  btnMove.onclick=function(){
    var ti=parseInt(document.getElementById('moveTgt').value);
    if(isNaN(ti)||ti===ci){showToast('Select a different column','warn');return;}
    var c=pipeline[ci].cards.splice(ki,1)[0];
    pipeline[ti].cards.push(c);
    closeModal(); pReDraw(); showToast('Moved to '+pipeline[ti].col+'!','success');
  };
  foot.appendChild(btnCancel); foot.appendChild(btnMove);
  document.getElementById('modalOverlay').classList.add('show');
}

function addPipelineTask(ci) {
  var col = pipeline[ci];
  document.getElementById('modalTitle').textContent = 'New Task in '+col.col;
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Title</label><input class="form-input" id="ntTitle" placeholder="Task title"></div>'
    + '<div class="form-group"><label class="form-label">Priority</label><select class="form-input" id="ntPri"><option>Low</option><option selected>Medium</option><option>High</option></select></div>'
    + '<div class="form-group"><label class="form-label">Assignee</label><input class="form-input" id="ntAssignee" placeholder="Assignee name"></div>';
  var foot = document.getElementById('modalFoot');
  foot.innerHTML = '';

  var btnCancel = document.createElement('button');
  btnCancel.className='btn btn-ghost'; btnCancel.textContent='Cancel'; btnCancel.onclick=closeModal;

  var btnAdd = document.createElement('button');
  btnAdd.className='btn btn-primary'; btnAdd.textContent='Add Task';
  btnAdd.onclick=function(){
    var t=document.getElementById('ntTitle').value.trim();
    if(!t){showToast('Title required','warn');return;}
    pipeline[ci].cards.push({title:t,tags:[],priority:document.getElementById('ntPri').value,assignee:document.getElementById('ntAssignee').value||'Unassigned',desc:''});
    closeModal(); pReDraw(); showToast('Task added to '+col.col+'!','success');
  };
  foot.appendChild(btnCancel); foot.appendChild(btnAdd);
  document.getElementById('modalOverlay').classList.add('show');
}

function newPipelineTask() {
  var colOpts = pipeline.map(function(col,idx){return '<option value="'+idx+'">'+col.col+'</option>';}).join('');
  document.getElementById('modalTitle').textContent = 'New Task';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Title</label><input class="form-input" id="ntTitle" placeholder="Task title"></div>'
    + '<div class="form-group"><label class="form-label">Column</label><select class="form-input" id="ntCol">'+colOpts+'</select></div>'
    + '<div class="form-group"><label class="form-label">Priority</label><select class="form-input" id="ntPri"><option>Low</option><option selected>Medium</option><option>High</option></select></div>'
    + '<div class="form-group"><label class="form-label">Assignee</label><input class="form-input" id="ntAssignee" placeholder="Assignee name"></div>';
  var foot = document.getElementById('modalFoot');
  foot.innerHTML = '';

  var btnCancel = document.createElement('button');
  btnCancel.className='btn btn-ghost'; btnCancel.textContent='Cancel'; btnCancel.onclick=closeModal;

  var btnAdd = document.createElement('button');
  btnAdd.className='btn btn-primary'; btnAdd.textContent='Add Task';
  btnAdd.onclick=function(){
    var t=document.getElementById('ntTitle').value.trim();
    if(!t){showToast('Title required','warn');return;}
    var ci=parseInt(document.getElementById('ntCol').value);
    pipeline[ci].cards.push({title:t,tags:[],priority:document.getElementById('ntPri').value,assignee:document.getElementById('ntAssignee').value||'Unassigned',desc:''});
    closeModal(); pReDraw(); showToast('Task added!','success');
  };
  foot.appendChild(btnCancel); foot.appendChild(btnAdd);
  document.getElementById('modalOverlay').classList.add('show');
}

function renderPipelines() {
  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Pipelines</div><div class="sub">Sprint 24 · 3 weeks left</div></div>'
    + '<button class="btn btn-primary" id="pNewBtn">+ New Task</button></div>'
    + '<div class="kanban reveal" id="kanbanBoard"></div>';

  document.getElementById('pNewBtn').onclick = newPipelineTask;

  var board = document.getElementById('kanbanBoard');
  pipeline.forEach(function(col, ci) {
    var colDiv = document.createElement('div');
    colDiv.className = 'kb-col';
    colDiv.innerHTML = '<div class="kb-head"><span class="kb-col-name" style="color:'+col.color+'">'+col.col+'</span><span class="kb-cnt">'+col.cards.length+'</span></div>';

    col.cards.forEach(function(card, ki) {
      var cardDiv = document.createElement('div');
      cardDiv.className = 'kb-card';
      cardDiv.innerHTML = '<div class="kb-card-title">'+card.title+'</div>'
        + '<div class="kb-tags">'+card.tags.map(function(t){return '<span class="kb-tag" style="background:'+(tagColors[t]||'var(--bg-2)')+';border:1px solid var(--border)">'+t+'</span>';}).join('')+'</div>'
        + '<div style="font-size:11px;font-family:Geist Mono,monospace;color:var(--text-3)">'+card.priority+' · '+card.assignee+'</div>';
      cardDiv.addEventListener('click', (function(c,k){return function(){openCardDetail(c,k);};})(ci,ki));
      colDiv.appendChild(cardDiv);
    });

    var addBtn = document.createElement('button');
    addBtn.className = 'kb-add'; addBtn.textContent = '+ Add task';
    addBtn.addEventListener('click', (function(c){return function(){addPipelineTask(c);};})(ci));
    colDiv.appendChild(addBtn);
    board.appendChild(colDiv);
  });
  setTimeout(initReveal, 50);
}

// ============ FORECASTING PAGE ============
const fcMetrics = [
  {label:'MRR Forecast',val:'$342K',delta:'↑ 20.2% from today',
   rows:[['Current MRR','$284K'],['30-Day Target','$310K'],['60-Day Target','$326K'],['90-Day Target','$342K'],['Confidence','87%']],
   detail:'Revenue is growing steadily driven by expansion MRR from existing accounts and new Pro conversions. The 90-day forecast assumes continued 6.7% MoM growth.'},
  {label:'New Users',val:'18,400',delta:'↑ 23.6% growth',
   rows:[['Current Monthly','14,873'],['30-Day','15,900'],['60-Day','17,100'],['90-Day','18,400'],['Confidence','82%']],
   detail:'User acquisition is accelerating driven by improved SEO rankings and referral program launch. Organic traffic accounts for 61% of new signups.'},
  {label:'Conversion Rate',val:'5.8%',delta:'↑ 0.98pp improvement',
   rows:[['Current Rate','4.82%'],['30-Day','5.2%'],['60-Day','5.5%'],['90-Day','5.8%'],['Confidence','74%']],
   detail:'Conversion improvements driven by the new onboarding A/B test (showing +18% lift) and in-app activation nudges added last month.'},
  {label:'Churn Rate',val:'1.6%',delta:'↓ 0.5pp improvement',
   rows:[['Current Rate','2.1%'],['30-Day','1.95%'],['60-Day','1.75%'],['90-Day','1.6%'],['Confidence','79%']],
   detail:'Churn reduction driven by automated health scoring and proactive CS outreach for at-risk accounts. Enterprise segment shows near-zero churn.'},
  {label:'Annual Run Rate',val:'$4.1M',delta:'↑ 95% YoY',
   rows:[['Current ARR','$3.41M'],['30-Day ARR','$3.72M'],['60-Day ARR','$3.91M'],['90-Day ARR','$4.1M'],['YoY Growth','95%']],
   detail:'ARR growth reflects strong net revenue retention (118%) combined with accelerating new business acquisition. On track for $5M ARR by Q2 next year.'},
  {label:'Net Revenue Retention',val:'118%',delta:'↑ 6pp from current',
   rows:[['Current NRR','112%'],['30-Day NRR','114%'],['60-Day NRR','116%'],['90-Day NRR','118%'],['Expansion MRR','$38K/mo']],
   detail:'NRR improvement driven by strong upsell to Pro and Enterprise tiers. Seat expansion in existing accounts contributes $38K monthly expansion MRR.'},
];
const fcScenarios = [
  {name:'Bear Case',color:'var(--danger)',prob:'15%',mrr:'$298K',users:'15,200',arr:'$3.58M',
   desc:'Growth slows to 2% MoM due to increased competition and market saturation in SMB segment. Churn rises to 3.1%. Assumes no new major partnerships.'},
  {name:'Base Case',color:'var(--warn)',prob:'65%',mrr:'$342K',users:'18,400',arr:'$4.1M',
   desc:'Current growth trajectory continues. Conversion and churn improvements materialize as planned. Referral program drives steady acquisition through Q4.'},
  {name:'Bull Case',color:'var(--success)',prob:'20%',mrr:'$401K',users:'23,100',arr:'$4.81M',
   desc:'Enterprise deals close in Q4, viral referral loop kicks in, and conversion rate exceeds 7%. Two major partnerships sign, driving step-change in acquisition.'},
];
const fcRisks = [
  {icon:'⚠️',label:'Competitive pressure',severity:'Medium',detail:'Two well-funded competitors launched similar products last quarter. Monitor win/loss rates weekly and accelerate differentiating features.'},
  {icon:'📉',label:'Seasonality dip',severity:'Low',detail:'Historical data shows 8–12% slowdown in July-August. Forecast accounts for this with a summer adjustment factor already baked in.'},
  {icon:'🔄',label:'Enterprise renewal risk',severity:'High',detail:'3 enterprise accounts (combined $42K ARR) are up for renewal in 60 days. CSM outreach is in progress — health scores all below 70.'},
  {icon:'💳',label:'Payment failure rate',severity:'Low',detail:'Current failed payment rate is 2.3%. Dunning automation recovers ~60% within 7 days. Smart retry logic added last sprint should improve this further.'},
];

function showFcMetric(i) {
  var m = fcMetrics[i];
  var rows = m.rows.map(function(r){
    return '<div style="display:flex;justify-content:space-between;padding:9px 12px;background:var(--bg-2);border-radius:7px">'
      +'<span style="color:var(--text-2);font-size:13px">'+r[0]+'</span>'
      +'<span style="font-family:Geist Mono,monospace;font-size:13px;font-weight:600">'+r[1]+'</span>'
      +'</div>';
  }).join('');
  document.getElementById('modalTitle').textContent = m.label+' — 90-Day Forecast';
  document.getElementById('modalBody').innerHTML =
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6;margin-bottom:14px">'+m.detail+'</p>'
    +'<div style="display:flex;flex-direction:column;gap:7px">'+rows+'</div>';
  var foot = document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnE=document.createElement('button'); btnE.className='btn btn-primary'; btnE.textContent='Export Data';
  btnE.onclick=function(){closeModal();showToast('Exporting '+m.label+' forecast...','success');};
  foot.appendChild(btnC); foot.appendChild(btnE);
  document.getElementById('modalOverlay').classList.add('show');
}

function showFcScenario(i) {
  var s = fcScenarios[i];
  var keys=['Probability','MRR (Day 90)','New Users (Day 90)','Annual Run Rate'];
  var vals=[s.prob,s.mrr,s.users,s.arr];
  var rows=keys.map(function(k,idx){
    return '<div style="display:flex;justify-content:space-between;padding:9px 12px;background:var(--bg-2);border-radius:7px">'
      +'<span style="color:var(--text-2);font-size:13px">'+k+'</span>'
      +'<span style="font-family:Geist Mono,monospace;font-size:13px;font-weight:600;color:'+s.color+'">'+vals[idx]+'</span>'
      +'</div>';
  }).join('');
  document.getElementById('modalTitle').textContent = s.name;
  document.getElementById('modalBody').innerHTML =
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6;margin-bottom:14px">'+s.desc+'</p>'
    +'<div style="display:flex;flex-direction:column;gap:7px">'+rows+'</div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnS=document.createElement('button'); btnS.className='btn btn-primary'; btnS.textContent='Set as Active Scenario';
  btnS.onclick=function(){closeModal();showToast(s.name+' set as active scenario','success');};
  foot.appendChild(btnC); foot.appendChild(btnS);
  document.getElementById('modalOverlay').classList.add('show');
}

function showFcRisk(i) {
  var r = fcRisks[i];
  var sc=r.severity==='High'?'var(--danger)':r.severity==='Medium'?'var(--warn)':'var(--success)';
  document.getElementById('modalTitle').textContent = r.label;
  document.getElementById('modalBody').innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">'
    +'<span style="font-size:28px">'+r.icon+'</span>'
    +'<span class="badge" style="background:'+sc+'22;color:'+sc+';border:1px solid '+sc+'44">'+r.severity+' Risk</span>'
    +'</div>'
    +'<p style="color:var(--text-1);font-size:13.5px;line-height:1.6">'+r.detail+'</p>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnL=document.createElement('button'); btnL.className='btn btn-primary'; btnL.textContent='Log Mitigation';
  btnL.onclick=function(){closeModal();showToast('Mitigation logged: '+r.label,'success');};
  foot.appendChild(btnC); foot.appendChild(btnL);
  document.getElementById('modalOverlay').classList.add('show');
}

function renderForecasting() {
  var metricCards = fcMetrics.map(function(m,i){
    return '<div class="fc-card" id="fcm'+i+'" style="cursor:pointer">'
      +'<div class="fc-label">'+m.label+'</div><div class="fc-val">'+m.val+'</div>'
      +'<div class="fc-delta up">'+m.delta+'</div></div>';
  }).join('');

  var scenarioCards = fcScenarios.map(function(s,i){
    return '<div class="fc-card" id="fcs'+i+'" style="cursor:pointer;border-top:3px solid '+s.color+'">'
      +'<div class="fc-label" style="display:flex;justify-content:space-between"><span>'+s.name+'</span>'
      +'<span style="font-family:Geist Mono,monospace;color:'+s.color+'">'+s.prob+'</span></div>'
      +'<div class="fc-val" style="font-size:20px">'+s.mrr+'</div>'
      +'<div class="fc-delta up" style="color:'+s.color+'">MRR · '+s.arr+' ARR</div></div>';
  }).join('');

  var riskRows = fcRisks.map(function(r,i){
    var sc=r.severity==='High'?'var(--danger)':r.severity==='Medium'?'var(--warn)':'var(--success)';
    return '<div id="fcr'+i+'" style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:10px;background:var(--bg-2);cursor:pointer;transition:background .15s">'
      +'<span style="font-size:20px">'+r.icon+'</span>'
      +'<span style="flex:1;font-size:13.5px;font-weight:500">'+r.label+'</span>'
      +'<span class="badge" style="background:'+sc+'22;color:'+sc+';border:1px solid '+sc+'44;font-size:11px">'+r.severity+'</span></div>';
  }).join('');

  var chartDots = [
    [50,'Day 1','$250K','var(--accent)'],[200,'Day 30','$265K','var(--accent)'],
    [330,'Day 60','$274K','var(--accent)'],[500,'Today','$284K','var(--accent)'],
    [580,'Day 60 Fcst','$310K','var(--success)'],[660,'Day 75 Fcst','$326K','var(--success)'],
    [750,'Day 90 Fcst','$342K','var(--success)']
  ];
  var chartPts = chartDots.map(function(pt,idx){
    return '<circle id="fcpt'+idx+'" cx="'+pt[0]+'" cy="'+(idx<4?[200,185,168,105][idx]:[88,72,55][idx-4])+'" r="6" fill="'+pt[3]+'" stroke="var(--bg-1)" stroke-width="2" style="cursor:pointer"/>'
      +'<text x="'+pt[0]+'" y="'+(idx<4?[188,173,156,93][idx]:[76,60,43][idx-4])+'" fill="var(--text-2)" font-family="Geist Mono,monospace" font-size="9" text-anchor="middle">'+pt[2]+'</text>';
  }).join('');

  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Forecasting</div><div class="sub">90-day AI-powered projections</div></div>'
    +'<div style="display:flex;gap:8px">'
    +'<button class="btn btn-ghost" id="fcExportBtn">Export</button>'
    +'<button class="btn btn-primary" id="fcRefreshBtn">Refresh Forecast</button>'
    +'</div></div>'
    +'<div class="fc-grid reveal" id="fcMetricGrid">'+metricCards+'</div>'
    +'<div class="panel reveal">'
    +'<div class="panel-head"><div><div class="panel-title">90-Day Revenue Projection</div>'
    +'<div class="panel-sub">Click any data point for details</div></div></div>'
    +'<div class="chart-wrap">'
    +'<svg viewBox="0 0 800 280" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible">'
    +'<defs>'
    +'<linearGradient id="fcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient>'
    +'<linearGradient id="fcg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--success)" stop-opacity=".2"/><stop offset="100%" stop-color="var(--success)" stop-opacity="0"/></linearGradient>'
    +'</defs>'
    +'<g stroke="var(--border)" stroke-width="1" stroke-dasharray="2 4">'
    +'<line x1="0" y1="50" x2="800" y2="50"/><line x1="0" y1="110" x2="800" y2="110"/>'
    +'<line x1="0" y1="170" x2="800" y2="170"/><line x1="0" y1="230" x2="800" y2="230"/>'
    +'</g>'
    +'<line x1="500" y1="0" x2="500" y2="260" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="4 4"/>'
    +'<text x="508" y="16" fill="var(--text-3)" font-family="Geist Mono,monospace" font-size="10">Forecast →</text>'
    +'<path d="'+smoothPath([[50,200],[120,185],[190,168],[260,152],[330,138],[400,122],[500,105]])+' L500,260 L50,260 Z" fill="url(#fcg)"/>'
    +'<path d="'+smoothPath([[50,200],[120,185],[190,168],[260,152],[330,138],[400,122],[500,105]])+'" stroke="var(--accent)" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    +'<path d="'+smoothPath([[500,105],[580,88],[660,72],[750,55]])+' L750,260 L500,260 Z" fill="url(#fcg2)"/>'
    +'<path d="'+smoothPath([[500,105],[580,88],[660,72],[750,55]])+'" stroke="var(--success)" stroke-width="2" fill="none" stroke-dasharray="6 3" stroke-linecap="round"/>'
    +chartPts
    +'<g fill="var(--text-3)" font-family="Geist Mono,monospace" font-size="10" text-anchor="middle">'
    +'<text x="50" y="275">Day 1</text><text x="200" y="275">Day 30</text>'
    +'<text x="400" y="275">Today</text><text x="600" y="275">Day 60</text><text x="750" y="275">Day 90</text>'
    +'</g></svg></div></div>'
    +'<div class="panel reveal">'
    +'<div class="panel-head"><div><div class="panel-title">Scenario Planning</div>'
    +'<div class="panel-sub">Click a scenario to view details and set as active</div></div></div>'
    +'<div class="fc-grid" id="fcScenarioGrid">'+scenarioCards+'</div></div>'
    +'<div class="panel reveal">'
    +'<div class="panel-head"><div><div class="panel-title">Risk Factors</div>'
    +'<div class="panel-sub">Click any risk to log mitigation</div></div></div>'
    +'<div style="display:flex;flex-direction:column;gap:8px">'+riskRows+'</div></div>';

  document.getElementById('fcRefreshBtn').onclick=function(){showToast('Regenerating forecast with latest data...','info');};
  document.getElementById('fcExportBtn').onclick=function(){showToast('Exporting forecast report as PDF...','success');};

  fcMetrics.forEach(function(m,i){
    var el=document.getElementById('fcm'+i); if(el) el.onclick=function(){showFcMetric(i);};
  });
  fcScenarios.forEach(function(s,i){
    var el=document.getElementById('fcs'+i); if(el) el.onclick=function(){showFcScenario(i);};
  });
  fcRisks.forEach(function(r,i){
    var el=document.getElementById('fcr'+i);
    if(el){
      el.onmouseenter=function(){el.style.background='var(--bg-3)';};
      el.onmouseleave=function(){el.style.background='var(--bg-2)';};
      el.onclick=function(){showFcRisk(i);};
    }
  });
  chartDots.forEach(function(pt,idx){
    var el=document.getElementById('fcpt'+idx);
    if(el) el.onclick=function(){showToast(pt[1]+': '+pt[2],'info');};
  });
  setTimeout(initReveal, 50);
}

// ============ EXPERIMENTS PAGE ============
let experiments = [
  {name:'Pricing Page Redesign',desc:'Testing 3-column vs 4-column pricing layout on conversion',hypothesis:'We believe a 3-column layout reduces decision fatigue and increases plan selection rate.',status:'run',metric:'Conversion Rate',split:'50/50',a:62,b:48,n:'4,281 users',started:'5 days ago'},
  {name:'Onboarding Flow v2',desc:'Shorter onboarding (3 steps vs 7 steps) on activation rate',hypothesis:'We believe reducing onboarding steps from 7 to 3 will increase 7-day activation by 15%.',status:'run',metric:'7-Day Activation',split:'50/50',a:71,b:52,n:'2,918 users',started:'8 days ago'},
  {name:'Email Subject Lines',desc:'Personalized subject lines vs generic on open rate',hypothesis:'We believe personalized subject lines will increase email open rate by at least 10pp.',status:'done',metric:'Email Open Rate',split:'80/20',a:44,b:31,n:'12,400 emails',started:'Completed'},
  {name:'CTA Button Color',desc:'Red vs dark CTA button on hero section click-through',hypothesis:'We believe red CTA buttons draw more visual attention and improve click-through.',status:'pause',metric:'Click-Through Rate',split:'50/50',a:38,b:35,n:'1,204 users',started:'Paused'},
  {name:'Trial Length Test',desc:'14-day vs 21-day trial on conversion to paid',hypothesis:'We believe a 21-day trial gives users enough time to experience the full product value.',status:'run',metric:'Trial Conversion',split:'50/50',a:58,b:49,n:'892 users',started:'2 days ago'},
  {name:'Dashboard Onboarding',desc:'Interactive tour vs video tutorial on feature adoption',hypothesis:'We believe interactive tours lead to higher feature adoption than passive video walkthroughs.',status:'done',metric:'Feature Adoption',split:'50/50',a:82,b:61,n:'3,102 users',started:'Completed'},
];
let expFilter = 'all';

function expReDraw() { renderExperiments(); }

function openExpDetail(i) {
  var e = experiments[i];
  var sLabel = e.status==='run'?'Running':e.status==='pause'?'Paused':'Complete';
  var sBadge = e.status==='run'?'badge-g':e.status==='pause'?'badge-y':'badge-a';
  var lift = e.a - e.b;
  var winner = e.a >= e.b ? 'A' : 'B';

  var body =
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'
    +'<span class="badge '+sBadge+'">'+sLabel+'</span>'
    +'<span class="badge" style="background:var(--bg-2);color:var(--text-2)">'+e.metric+'</span>'
    +'<span class="badge" style="background:var(--bg-2);color:var(--text-2)">Split: '+e.split+'</span>'
    +'</div>'
    +'<p style="color:var(--text-2);font-size:12.5px;line-height:1.6;margin-bottom:14px;font-style:italic">'+e.hypothesis+'</p>'
    +'<div style="display:flex;flex-direction:column;gap:7px">'
    +[['Variant A (Test)',e.a+'%','var(--success)'],['Variant B (Control)',e.b+'%','var(--text-2)'],
      ['Sample Size',e.n,'var(--text-0)'],['Lift (A vs B)','+'+lift+'pp → Winner: '+winner,'var(--success)']
     ].map(function(r){
       return '<div style="display:flex;justify-content:space-between;padding:10px 12px;background:var(--bg-2);border-radius:8px">'
         +'<span style="color:var(--text-2);font-size:13px">'+r[0]+'</span>'
         +'<span style="font-family:Geist Mono,monospace;font-weight:600;color:'+r[2]+'">'+r[1]+'</span>'
         +'</div>';
     }).join('')
    +'</div>';

  document.getElementById('modalTitle').textContent = e.name;
  document.getElementById('modalBody').innerHTML = body;
  var foot = document.getElementById('modalFoot'); foot.innerHTML = '';

  var btnC = document.createElement('button');
  btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  foot.appendChild(btnC);

  if(e.status === 'run') {
    var btnP = document.createElement('button');
    btnP.className='btn btn-ghost'; btnP.textContent='Pause';
    btnP.onclick=function(){experiments[i].status='pause';closeModal();expReDraw();showToast(e.name+' paused','warn');};

    var btnA = document.createElement('button');
    btnA.className='btn btn-primary'; btnA.textContent='Apply Winner ('+winner+')';
    btnA.onclick=function(){experiments[i].status='done';closeModal();expReDraw();showToast('Variant '+winner+' applied as winner!','success');};

    foot.appendChild(btnP); foot.appendChild(btnA);
  } else if(e.status === 'pause') {
    var btnR = document.createElement('button');
    btnR.className='btn btn-ghost'; btnR.textContent='Resume';
    btnR.onclick=function(){experiments[i].status='run';closeModal();expReDraw();showToast(e.name+' resumed','success');};

    var btnS = document.createElement('button');
    btnS.className='btn btn-ghost'; btnS.textContent='Stop'; btnS.style.color='var(--danger)';
    btnS.onclick=function(){
      if(confirm('Stop and remove "'+e.name+'"?')){
        experiments.splice(i,1);closeModal();expReDraw();showToast('Experiment stopped','info');
      }
    };
    foot.appendChild(btnR); foot.appendChild(btnS);
  } else {
    var btnAr = document.createElement('button');
    btnAr.className='btn btn-ghost'; btnAr.textContent='Archive';
    btnAr.onclick=function(){experiments.splice(i,1);closeModal();expReDraw();showToast('Experiment archived','info');};
    foot.appendChild(btnAr);
  }
  document.getElementById('modalOverlay').classList.add('show');
}

function newExp() {
  document.getElementById('modalTitle').textContent = 'New Experiment';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Name</label><input class="form-input" id="exName" placeholder="Experiment name"></div>'
    +'<div class="form-group"><label class="form-label">Description</label><input class="form-input" id="exDesc" placeholder="What are you testing?"></div>'
    +'<div class="form-group"><label class="form-label">Hypothesis</label><textarea class="form-input" id="exHypo" placeholder="We believe that..." rows="2"></textarea></div>'
    +'<div class="form-group"><label class="form-label">Primary Metric</label><select class="form-input" id="exMetric"><option>Conversion Rate</option><option>Click-Through Rate</option><option>7-Day Activation</option><option>Email Open Rate</option><option>Trial Conversion</option><option>Feature Adoption</option></select></div>'
    +'<div class="form-group"><label class="form-label">Traffic Split</label><select class="form-input" id="exSplit"><option>50/50</option><option>80/20</option><option>90/10</option></select></div>';
  var foot = document.getElementById('modalFoot'); foot.innerHTML='';

  var btnC = document.createElement('button');
  btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;

  var btnL = document.createElement('button');
  btnL.className='btn btn-primary'; btnL.textContent='Launch';
  btnL.onclick=function(){
    var nm=document.getElementById('exName').value.trim();
    if(!nm){showToast('Name required','warn');return;}
    experiments.unshift({
      name:nm, desc:document.getElementById('exDesc').value||nm,
      hypothesis:document.getElementById('exHypo').value||'Hypothesis not set.',
      status:'run', metric:document.getElementById('exMetric').value,
      split:document.getElementById('exSplit').value,
      a:0,b:0,n:'0 users',started:'Just now'
    });
    closeModal();expReDraw();showToast(nm+' launched!','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnL);
  document.getElementById('modalOverlay').classList.add('show');
}

function renderExperiments() {
  var running=experiments.filter(function(e){return e.status==='run';}).length;
  var done=experiments.filter(function(e){return e.status==='done';}).length;
  var paused=experiments.filter(function(e){return e.status==='pause';}).length;
  var filtered=expFilter==='all'?experiments:experiments.filter(function(e){return e.status===expFilter;});

  var tabs=[['all','All'],['run','Running'],['pause','Paused'],['done','Completed']].map(function(t){
    var active=expFilter===t[0];
    return '<button class="auto-btn" id="ef'+t[0]+'" style="'+(active?'background:var(--surface-strong);color:var(--text-0);border-color:var(--border-strong)':'')+'">'+t[1]+'</button>';
  }).join('');

  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Experiments</div><div class="sub">'+running+' running · '+done+' completed · '+paused+' paused</div></div>'
    +'<button class="btn btn-primary" id="expNewBtn">+ New Experiment</button></div>'
    +'<div class="panel reveal">'
    +'<div style="display:flex;gap:8px;margin-bottom:16px">'+tabs+'</div>'
    +'<div class="exp-grid" id="expGrid"></div>'
    +'</div>';

  document.getElementById('expNewBtn').onclick = newExp;
  [['all'],['run'],['pause'],['done']].forEach(function(t){
    var btn=document.getElementById('ef'+t[0]);
    if(btn) btn.onclick=function(){expFilter=t[0];expReDraw();};
  });

  var grid = document.getElementById('expGrid');
  if(!filtered.length){
    grid.innerHTML='<div style="padding:40px;text-align:center;color:var(--text-3)">No experiments found.</div>';
  } else {
    filtered.forEach(function(e){
      var i=experiments.indexOf(e);
      var sClass=e.status==='run'?'run':e.status==='pause'?'pause':'done';
      var sLabel=e.status==='run'?'Running':e.status==='pause'?'Paused':'Complete';
      var card=document.createElement('div');
      card.className='exp-card'; card.style.cursor='pointer';
      card.innerHTML=
        '<div class="exp-top"><div class="exp-name">'+e.name+'</div><span class="exp-status '+sClass+'">'+sLabel+'</span></div>'
        +'<div class="exp-desc">'+e.desc+'</div>'
        +'<div class="exp-bar-lbl"><span>Variant A</span><span style="color:var(--success)">'+e.a+'%</span></div>'
        +'<div class="exp-bar"><div class="exp-fill a" style="width:'+e.a+'%"></div></div>'
        +'<div class="exp-bar-lbl"><span>Control B</span><span>'+e.b+'%</span></div>'
        +'<div class="exp-bar"><div class="exp-fill b" style="width:'+e.b+'%"></div></div>'
        +'<div class="exp-foot">'+e.n+' · '+e.started+'</div>';
      card.addEventListener('click',(function(idx){return function(){openExpDetail(idx);};})(i));
      grid.appendChild(card);
    });
  }
  setTimeout(initReveal, 50);
}

// ============ HELP PAGE ============
const faqs = [
  {q:'How do I connect a data source?',a:'Go to Settings → Integrations and click "+ Add Integration". We support 40+ sources including Stripe, Mixpanel, Segment, HubSpot, and custom webhooks.'},
  {q:'Can I export my data?',a:'Yes! Click Export on any chart or table. You can export as CSV, PDF, or share a live link. Bulk exports are available on Pro and Enterprise plans.'},
  {q:'How does Cascade AI Intelligence work?',a:'Our AI analyzes patterns across your signals in real-time using a combination of statistical models and LLMs. It surfaces anomalies, opportunities, and risks without you having to ask.'},
  {q:'What are Automations?',a:'Automations are trigger-based workflows that run in response to events in your data. For example: send an email when a user hits their event quota, or alert Slack when churn risk increases.'},
  {q:'How do I invite team members?',a:'Click "+ Invite" on the Team panel or go to Settings → Team. Enter their email and choose a role. They will receive an invitation email with setup instructions.'},
  {q:'Is my data secure?',a:'Yes. Cascade is SOC 2 Type II certified, GDPR compliant, and supports SSO/SAML. Data is encrypted in transit and at rest. Enterprise plans include dedicated infrastructure.'},
  {q:'What is the difference between plans?',a:'Starter is free and includes core analytics for small teams. Pro adds AI Intelligence, unlimited automations, and priority support. Enterprise adds dedicated infra, compliance, and a CSM.'},
];
const helpDocs = [
  {icon:'🚀',title:'Getting Started',desc:'Set up your workspace in 5 min',pages:['Quick Setup Guide','Connecting your first data source','Inviting your team','Dashboard walkthrough']},
  {icon:'📊',title:'Analytics Guide',desc:'Charts, metrics, and reports',pages:['Understanding your metrics','Custom date ranges','Creating reports','Exporting data']},
  {icon:'⚡',title:'Automations',desc:'Build trigger-based workflows',pages:['Creating your first automation','Trigger types and conditions','Action library overview','Testing automations']},
  {icon:'🔌',title:'API Reference',desc:'REST API and authentication',pages:['Authentication & API keys','Endpoints overview','Rate limits','Webhooks setup']},
  {icon:'🧪',title:'Experiments',desc:'Run and analyze A/B tests',pages:['Setting up an experiment','Choosing your metrics','Statistical significance','Applying winners']},
  {icon:'🔒',title:'Security & Compliance',desc:'SSO, SAML, SOC 2, GDPR',pages:['SSO/SAML setup','Data encryption','GDPR compliance','SOC 2 report download']},
];
const helpChangelog = [
  {version:'v4.21',date:'May 2026',badge:'badge-g',items:['AI insights panel redesign — 3x faster load','New Automations action library (12 new types)','Forecasting scenario planner added','Dark mode design system refresh']},
  {version:'v4.20',date:'Apr 2026',badge:'badge-a',items:['A/B experiment winner auto-apply','CSV bulk import for Documents','API rate limit increased to 1000 req/min','Bug fix: analytics date range blank page']},
  {version:'v4.19',date:'Mar 2026',badge:'badge-a',items:['SSO/SAML enterprise integration','NPS tracking in Analytics','Cohort analysis table','Mobile responsive improvements']},
];
const helpStatus = [
  {name:'API',status:'Operational',ok:true},
  {name:'Dashboard',status:'Operational',ok:true},
  {name:'Automations',status:'Operational',ok:true},
  {name:'Data Ingestion',status:'Degraded Performance',ok:false},
  {name:'Webhooks',status:'Operational',ok:true},
  {name:'AI Intelligence',status:'Operational',ok:true},
];

function openHelpDoc(i) {
  var d = helpDocs[i];
  var body = '<p style="color:var(--text-2);font-size:13px;margin-bottom:14px">'+d.desc+'</p>'
    +'<div style="display:flex;flex-direction:column;gap:7px">'
    +d.pages.map(function(p){
      return '<div style="display:flex;align-items:center;gap:10px;padding:11px 14px;background:var(--bg-2);border-radius:8px;cursor:pointer;transition:background .15s" '
        +'onmouseenter="this.style.background=\'var(--bg-3)\'" onmouseleave="this.style.background=\'var(--bg-2)\'" '
        +'onclick="closeModal();showToast(\'Opening: '+p.replace(/'/g,'')+'...\',\'info\')">'
        +'<span style="font-size:14px">📄</span>'
        +'<span style="font-size:13.5px;font-weight:500;flex:1">'+p+'</span>'
        +'<span style="color:var(--text-3);font-size:12px">→</span>'
        +'</div>';
    }).join('')
    +'</div>';
  document.getElementById('modalTitle').textContent = d.icon+' '+d.title;
  document.getElementById('modalBody').innerHTML = body;
  var foot = document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnA=document.createElement('button'); btnA.className='btn btn-primary'; btnA.textContent='View All Articles';
  btnA.onclick=function(){closeModal();showToast('Opening '+d.title+' docs...','info');};
  foot.appendChild(btnC); foot.appendChild(btnA);
  document.getElementById('modalOverlay').classList.add('show');
}

function openHelpContact() {
  document.getElementById('modalTitle').textContent = 'Contact Support';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Category</label>'
    +'<select class="form-input" id="supCat"><option>General Question</option><option>Bug Report</option><option>Billing Issue</option><option>Feature Request</option><option>Account Access</option></select></div>'
    +'<div class="form-group"><label class="form-label">Subject</label><input class="form-input" id="supSubj" placeholder="How can we help?"></div>'
    +'<div class="form-group"><label class="form-label">Message</label><textarea class="form-input" id="supMsg" placeholder="Describe your issue in detail..." rows="4"></textarea></div>'
    +'<div class="form-group"><label class="form-label">Priority</label>'
    +'<select class="form-input" id="supPri"><option>Normal</option><option>High</option><option>Urgent</option></select></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnS=document.createElement('button'); btnS.className='btn btn-primary'; btnS.textContent='Send Message';
  btnS.onclick=function(){
    var s=document.getElementById('supSubj').value.trim();
    var m=document.getElementById('supMsg').value.trim();
    if(!s||!m){showToast('Please fill in subject and message','warn');return;}
    closeModal();showToast('Support ticket created! We\'ll reply within 4 hours.','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnS);
  document.getElementById('modalOverlay').classList.add('show');
}

function openHelpChangelog() {
  var body = helpChangelog.map(function(r){
    return '<div style="margin-bottom:18px;padding-bottom:18px;border-bottom:1px solid var(--border)">'
      +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">'
      +'<span style="font-family:Geist Mono,monospace;font-weight:700;font-size:14px">'+r.version+'</span>'
      +'<span class="badge '+r.badge+'">'+r.date+'</span>'
      +'</div>'
      +'<ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px">'
      +r.items.map(function(it){return '<li style="font-size:13px;color:var(--text-1);line-height:1.5">'+it+'</li>';}).join('')
      +'</ul></div>';
  }).join('');
  document.getElementById('modalTitle').textContent = 'Changelog';
  document.getElementById('modalBody').innerHTML = body;
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnF=document.createElement('button'); btnF.className='btn btn-primary'; btnF.textContent='Full Changelog';
  btnF.onclick=function(){closeModal();showToast('Opening full changelog...','info');};
  foot.appendChild(btnC); foot.appendChild(btnF);
  document.getElementById('modalOverlay').classList.add('show');
}

function openHelpFeatureRequest() {
  document.getElementById('modalTitle').textContent = 'Request a Feature';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Feature Title</label><input class="form-input" id="frTitle" placeholder="What would you like?"></div>'
    +'<div class="form-group"><label class="form-label">Use Case</label><textarea class="form-input" id="frUse" placeholder="Describe how you would use this feature..." rows="3"></textarea></div>'
    +'<div class="form-group"><label class="form-label">Priority for you</label>'
    +'<select class="form-input" id="frPri"><option>Nice to have</option><option>Important</option><option>Critical to my workflow</option></select></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnS=document.createElement('button'); btnS.className='btn btn-primary'; btnS.textContent='Submit Request';
  btnS.onclick=function(){
    var t=document.getElementById('frTitle').value.trim();
    if(!t){showToast('Please enter a feature title','warn');return;}
    closeModal();showToast('Feature request submitted! Thank you for your feedback.','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnS);
  document.getElementById('modalOverlay').classList.add('show');
}

function openHelpStatus() {
  var body = '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px">'
    +helpStatus.map(function(s){
      var col=s.ok?'var(--success)':'var(--warn)';
      var dot=s.ok?'●':'●';
      return '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--bg-2);border-radius:8px">'
        +'<span style="font-size:13.5px;font-weight:500">'+s.name+'</span>'
        +'<span style="font-size:12px;font-family:Geist Mono,monospace;color:'+col+'">'+dot+' '+s.status+'</span>'
        +'</div>';
    }).join('')
    +'</div>'
    +'<p style="font-size:12px;color:var(--text-3);text-align:center">Last checked: just now · Updated every 60 seconds</p>';
  document.getElementById('modalTitle').textContent = 'System Status';
  document.getElementById('modalBody').innerHTML = body;
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  var btnSub=document.createElement('button'); btnSub.className='btn btn-primary'; btnSub.textContent='Subscribe to Alerts';
  btnSub.onclick=function(){closeModal();showToast('Subscribed to status alerts!','success');};
  foot.appendChild(btnC); foot.appendChild(btnSub);
  document.getElementById('modalOverlay').classList.add('show');
}

function renderHelp() {
  var faqHtml = faqs.map(function(f,i){
    return '<div class="faq-item" id="faq'+i+'">'
      +'<div class="faq-q" onclick="toggleFaq('+i+')">'
      +'<span>'+f.q+'</span>'
      +'<svg class="faq-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>'
      +'</div>'
      +'<div class="faq-a">'+f.a+'</div>'
      +'</div>';
  }).join('');

  var docCards = helpDocs.map(function(d,i){
    return '<div id="hd'+i+'" style="padding:18px;background:var(--bg-2);border-radius:12px;cursor:pointer;border:1px solid var(--border);transition:border-color .15s" '
      +'onmouseenter="this.style.borderColor=\'var(--accent)\'" onmouseleave="this.style.borderColor=\'var(--border)\'">'
      +'<div style="font-size:22px;margin-bottom:8px">'+d.icon+'</div>'
      +'<div style="font-weight:600;font-size:14px;margin-bottom:4px">'+d.title+'</div>'
      +'<div style="font-size:12px;color:var(--text-2);margin-bottom:10px">'+d.desc+'</div>'
      +'<div style="font-size:11px;color:var(--text-3)">'+d.pages.length+' articles →</div>'
      +'</div>';
  }).join('');

  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Help & Docs</div><div class="sub">Answers, guides, and resources</div></div>'
    +'<button class="btn btn-primary" id="hlFullBtn">Full Docs</button></div>'
    +'<div class="panel reveal" style="margin-bottom:0">'
    +'<input class="form-input" id="faqSearch" placeholder="Search frequently asked questions..." style="margin-bottom:20px">'
    +'<div class="faq" id="faqList">'+faqHtml+'</div>'
    +'</div>'
    +'<div class="panel reveal">'
    +'<div class="panel-head"><div><div class="panel-title">Documentation</div><div class="panel-sub">Click any section to browse articles</div></div></div>'
    +'<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px" id="hdGrid">'+docCards+'</div>'
    +'</div>'
    +'<div class="split-row">'
    +'<div class="panel reveal" style="text-align:center;padding:28px">'
    +'<div style="font-size:34px;margin-bottom:10px">💬</div>'
    +'<div style="font-size:15px;font-weight:600;margin-bottom:6px">Live Support</div>'
    +'<div style="font-size:12px;color:var(--text-2);margin-bottom:14px">Avg. response under 4 hours</div>'
    +'<button class="btn btn-primary btn-block" id="hlContactBtn">Contact Support</button>'
    +'</div>'
    +'<div class="panel reveal" style="text-align:center;padding:28px">'
    +'<div style="font-size:34px;margin-bottom:10px">💡</div>'
    +'<div style="font-size:15px;font-weight:600;margin-bottom:6px">Feature Requests</div>'
    +'<div style="font-size:12px;color:var(--text-2);margin-bottom:14px">Share ideas and upvote others</div>'
    +'<button class="btn btn-ghost btn-block" id="hlFeatBtn">Request a Feature</button>'
    +'</div>'
    +'<div class="panel reveal" style="text-align:center;padding:28px">'
    +'<div style="font-size:34px;margin-bottom:10px">📋</div>'
    +'<div style="font-size:15px;font-weight:600;margin-bottom:6px">Changelog</div>'
    +'<div style="font-size:12px;color:var(--text-2);margin-bottom:14px">Latest updates and releases</div>'
    +'<button class="btn btn-ghost btn-block" id="hlLogBtn">View Changelog</button>'
    +'</div>'
    +'<div class="panel reveal" style="text-align:center;padding:28px">'
    +'<div style="font-size:34px;margin-bottom:10px">🟢</div>'
    +'<div style="font-size:15px;font-weight:600;margin-bottom:6px">System Status</div>'
    +'<div style="font-size:12px;color:var(--text-2);margin-bottom:14px">All systems operational</div>'
    +'<button class="btn btn-ghost btn-block" id="hlStatusBtn">Check Status</button>'
    +'</div>'
    +'</div>';

  document.getElementById('hlFullBtn').onclick=function(){showToast('Opening docs.cascade.app...','info');};
  document.getElementById('hlContactBtn').onclick=openHelpContact;
  document.getElementById('hlFeatBtn').onclick=openHelpFeatureRequest;
  document.getElementById('hlLogBtn').onclick=openHelpChangelog;
  document.getElementById('hlStatusBtn').onclick=openHelpStatus;
  document.getElementById('faqSearch').oninput=function(){filterFaq(this.value);};

  helpDocs.forEach(function(d,i){
    var el=document.getElementById('hd'+i); if(el) el.onclick=function(){openHelpDoc(i);};
  });
  setTimeout(initReveal, 50);
}
function toggleFaq(i) {
  var el=document.getElementById('faq'+i); if(el) el.classList.toggle('open');
}
function filterFaq(q) {
  document.querySelectorAll('.faq-item').forEach(function(el){
    el.style.display=el.textContent.toLowerCase().includes(q.toLowerCase())?'':'none';
  });
}

// ============ SETTINGS PAGE ============
let activeSett = 'profile';
var settTeam = [
  {n:'Ayesha Malik',r:'Owner',s:'Active'},
  {n:'Marcus Chen',r:'Admin',s:'Active'},
  {n:'Sofia Rinaldi',r:'Member',s:'Active'},
  {n:'Jordan Kade',r:'Member',s:'Active'},
  {n:'Priya Tanaka',r:'Member',s:'Offline'},
  {n:'Diego Luna',r:'Member',s:'Away'},
];

function settInvite() {
  document.getElementById('modalTitle').textContent = 'Invite Team Member';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Email Address</label><input class="form-input" id="invEmail" placeholder="email@company.com" type="email"></div>'
    +'<div class="form-group"><label class="form-label">Role</label><select class="form-input" id="invRole"><option>Member</option><option>Admin</option><option>Viewer</option></select></div>'
    +'<div class="form-group"><label class="form-label">Personal note (optional)</label><textarea class="form-input" id="invNote" placeholder="Looking forward to having you on the team!" rows="2"></textarea></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnS=document.createElement('button'); btnS.className='btn btn-primary'; btnS.textContent='Send Invite';
  btnS.onclick=function(){
    var em=document.getElementById('invEmail').value.trim();
    if(!em||!em.includes('@')){showToast('Enter a valid email address','warn');return;}
    var role=document.getElementById('invRole').value;
    closeModal();showToast('Invite sent to '+em+' as '+role+'!','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnS);
  document.getElementById('modalOverlay').classList.add('show');
}

function settManageMember(i) {
  var m=settTeam[i];
  var isOwner=m.r==='Owner';
  document.getElementById('modalTitle').textContent = 'Manage: '+m.n;
  document.getElementById('modalBody').innerHTML =
    '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;padding:12px;background:var(--bg-2);border-radius:10px">'
    +'<div style="width:36px;height:36px;border-radius:50%;background:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px">'+m.n[0]+'</div>'
    +'<div><div style="font-weight:600">'+m.n+'</div><div style="font-size:12px;color:var(--text-2)">'+m.s+'</div></div>'
    +'</div>'
    +(isOwner
      ? '<p style="color:var(--text-2);font-size:13px">Owner account cannot be modified.</p>'
      : '<div class="form-group"><label class="form-label">Role</label><select class="form-input" id="mmRole">'
        +['Member','Admin','Viewer'].map(function(ro){return '<option'+(ro===m.r?' selected':'')+'>'+ro+'</option>';}).join('')
        +'</select></div>');
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  foot.appendChild(btnC);
  if(!isOwner){
    var btnS=document.createElement('button'); btnS.className='btn btn-primary'; btnS.textContent='Save Role';
    btnS.onclick=function(){
      var nr=document.getElementById('mmRole').value;
      settTeam[i].r=nr; closeModal(); renderSettPanel();
      showToast(m.n+'\'s role updated to '+nr,'success');
    };
    var btnR=document.createElement('button'); btnR.className='btn btn-ghost'; btnR.style.color='var(--danger)'; btnR.textContent='Remove';
    btnR.onclick=function(){
      if(confirm('Remove '+m.n+' from the team?')){
        settTeam.splice(i,1); closeModal(); renderSettPanel();
        showToast(m.n+' removed from team','info');
      }
    };
    foot.appendChild(btnS); foot.appendChild(btnR);
  }
  document.getElementById('modalOverlay').classList.add('show');
}

function settUpgrade() {
  document.getElementById('modalTitle').textContent = 'Upgrade to Enterprise';
  document.getElementById('modalBody').innerHTML =
    '<p style="color:var(--text-1);font-size:13.5px;line-height:1.6;margin-bottom:14px">Get dedicated infrastructure, unlimited seats, SSO/SAML, SLA guarantees, and a dedicated Customer Success Manager.</p>'
    +'<div style="display:flex;flex-direction:column;gap:6px;margin-bottom:16px">'
    +['Unlimited seats','Dedicated infrastructure','SSO / SAML login','99.99% uptime SLA','Dedicated CSM','Custom data retention'].map(function(f){
      return '<div style="display:flex;align-items:center;gap:8px;font-size:13px"><span style="color:var(--success)">✓</span>'+f+'</div>';
    }).join('')
    +'</div>'
    +'<div class="form-group"><label class="form-label">Company Size</label><select class="form-input" id="upSize"><option>1–50</option><option>50–200</option><option>200–1,000</option><option>1,000+</option></select></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnR=document.createElement('button'); btnR.className='btn btn-primary'; btnR.textContent='Request Upgrade';
  btnR.onclick=function(){closeModal();showToast('Our sales team will contact you within 24 hours!','success');};
  foot.appendChild(btnC); foot.appendChild(btnR);
  document.getElementById('modalOverlay').classList.add('show');
}

function settAddWebhook() {
  document.getElementById('modalTitle').textContent = 'Add Webhook';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Endpoint URL</label><input class="form-input" id="whUrl" placeholder="https://your-server.com/webhook" type="url"></div>'
    +'<div class="form-group"><label class="form-label">Subscribe to events</label><div style="display:flex;flex-direction:column;gap:7px;margin-top:6px">'
    +['user.signup','revenue.milestone','churn.alert','deploy.complete','experiment.winner'].map(function(ev){
      return '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" style="accent-color:var(--accent)"> '+ev+'</label>';
    }).join('')+'</div></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnA=document.createElement('button'); btnA.className='btn btn-primary'; btnA.textContent='Add Webhook';
  btnA.onclick=function(){
    var url=document.getElementById('whUrl').value.trim();
    if(!url||!url.startsWith('http')){showToast('Enter a valid URL starting with http','warn');return;}
    closeModal();showToast('Webhook added successfully!','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnA);
  document.getElementById('modalOverlay').classList.add('show');
}

function settCreateKey() {
  document.getElementById('modalTitle').textContent = 'Create API Key';
  document.getElementById('modalBody').innerHTML =
    '<div class="form-group"><label class="form-label">Key Name</label><input class="form-input" id="keyName" placeholder="e.g. Production Analytics"></div>'
    +'<div class="form-group"><label class="form-label">Environment</label><select class="form-input" id="keyEnv"><option>Live</option><option>Test</option></select></div>'
    +'<div class="form-group"><label class="form-label">Permissions</label><div style="display:flex;flex-direction:column;gap:7px;margin-top:6px">'
    +['Read analytics','Write automations','Manage users','Access billing'].map(function(p){
      return '<label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer"><input type="checkbox" checked style="accent-color:var(--accent)"> '+p+'</label>';
    }).join('')+'</div></div>';
  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Cancel'; btnC.onclick=closeModal;
  var btnA=document.createElement('button'); btnA.className='btn btn-primary'; btnA.textContent='Create Key';
  btnA.onclick=function(){
    var nm=document.getElementById('keyName').value.trim();
    if(!nm){showToast('Enter a name for the key','warn');return;}
    closeModal();showToast('API key "'+nm+'" created!','success');
  };
  foot.appendChild(btnC); foot.appendChild(btnA);
  document.getElementById('modalOverlay').classList.add('show');
}

function settCopyKey(key) {
  if(navigator.clipboard){navigator.clipboard.writeText(key).then(function(){showToast('Key copied to clipboard!','success');});}
  else{showToast('Key copied!','success');}
}

function settUpdatePassword() {
  var cur=document.getElementById('sCurPwd').value;
  var nw=document.getElementById('sNewPwd').value;
  var cf=document.getElementById('sCfPwd').value;
  if(!cur){showToast('Enter your current password','warn');return;}
  if(nw.length<8){showToast('New password must be at least 8 characters','warn');return;}
  if(nw!==cf){showToast('New passwords do not match','warn');return;}
  document.getElementById('sCurPwd').value='';
  document.getElementById('sNewPwd').value='';
  document.getElementById('sCfPwd').value='';
  showToast('Password updated successfully!','success');
}

function renderSettings() {
  document.querySelector('.content').innerHTML =
    '<div class="page-hdr reveal"><div><div class="ttl">Settings</div><div class="sub">Manage your workspace and account</div></div></div>'
    +'<div class="sett-wrap reveal">'
    +'<div class="sett-nav" id="settNav">'
    +[['profile','Profile'],['team','Team'],['billing','Billing'],['notifications','Notifications'],['security','Security'],['api','API']].map(function(t){
      return '<div class="sett-nav-item'+(activeSett===t[0]?' active':'')+'" id="sn'+t[0]+'">'+t[1]+'</div>';
    }).join('')
    +'</div>'
    +'<div id="settPanel"></div>'
    +'</div>';
  [['profile'],['team'],['billing'],['notifications'],['security'],['api']].forEach(function(t){
    var el=document.getElementById('sn'+t[0]);
    if(el) el.onclick=function(){activeSett=t[0];renderSettPanel();};
  });
  renderSettPanel();
  setTimeout(initReveal,50);
}

function renderSettPanel() {
  document.querySelectorAll('.sett-nav-item').forEach(function(el,i){
    el.className='sett-nav-item'+(['profile','team','billing','notifications','security','api'][i]===activeSett?' active':'');
  });

  var notifItems=[
    ['Weekly digest summary','Get a weekly performance summary every Monday',true],
    ['Revenue milestones','Alert when MRR milestones are hit',true],
    ['Churn alerts','Notify when churn rate increases significantly',true],
    ['Team activity','Updates on what your team is doing',false],
    ['System alerts','Critical system notifications',true],
    ['Product updates','New features and changelog',false],
  ];

  var panels = {
    profile:
      '<div class="sett-panel">'
      +'<div class="sett-sect">'
      +'<div class="sett-sect-ttl">Profile Information</div>'
      +'<div class="sett-sect-sub">Update your personal details</div>'
      +'<div style="display:flex;gap:14px;margin-bottom:14px">'
      +'<div class="form-group" style="flex:1"><label class="form-label">First Name</label><input class="form-input" value="Ayesha"></div>'
      +'<div class="form-group" style="flex:1"><label class="form-label">Last Name</label><input class="form-input" value="Malik"></div>'
      +'</div>'
      +'<div class="form-group" style="margin-bottom:14px"><label class="form-label">Email</label><input class="form-input" value="ayesha@northwindlabs.com" type="email"></div>'
      +'<div class="form-group" style="margin-bottom:16px"><label class="form-label">Role / Title</label><input class="form-input" value="Founder & CEO"></div>'
      +'<button class="btn btn-primary" onclick="showToast(\'Profile saved!\',\'success\')">Save Changes</button>'
      +'</div>'
      +'<div class="sett-sect">'
      +'<div class="sett-sect-ttl">Timezone & Language</div>'
      +'<div class="sett-sect-sub">Affects how data and times are displayed</div>'
      +'<div style="display:flex;gap:14px">'
      +'<div class="form-group" style="flex:1"><label class="form-label">Timezone</label><select class="form-input"><option>Asia/Karachi (PKT)</option><option>UTC</option><option>America/New_York</option><option>Europe/London</option></select></div>'
      +'<div class="form-group" style="flex:1"><label class="form-label">Language</label><select class="form-input"><option>English</option><option>Spanish</option><option>French</option></select></div>'
      +'</div>'
      +'<button class="btn btn-ghost" style="margin-top:14px" onclick="showToast(\'Preferences updated!\',\'success\')">Save Preferences</button>'
      +'</div></div>',

    team:
      '<div class="sett-panel"><div class="sett-sect">'
      +'<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">'
      +'<div><div class="sett-sect-ttl" style="margin-bottom:0">Team Members</div>'
      +'<div class="sett-sect-sub" style="margin-bottom:0">'+settTeam.length+' members</div></div>'
      +'<button class="btn btn-primary btn-sm" id="sInvBtn">+ Invite</button>'
      +'</div>'
      +'<table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>'
      +'<tbody>'
      +settTeam.map(function(m,i){
        var rb=m.r==='Owner'?'badge-r':m.r==='Admin'?'badge-a':'badge-g';
        return '<tr>'
          +'<td style="font-weight:500">'+m.n+'</td>'
          +'<td><span class="badge '+rb+'">'+m.r+'</span></td>'
          +'<td><span style="font-size:12px;color:var(--text-2)">'+m.s+'</span></td>'
          +'<td><button class="auto-btn" id="smb'+i+'">Manage</button></td>'
          +'</tr>';
      }).join('')
      +'</tbody></table></div></div>',

    billing:
      '<div class="sett-panel"><div class="sett-sect">'
      +'<div class="sett-sect-ttl">Current Plan</div>'
      +'<div style="padding:20px;background:linear-gradient(135deg,var(--surface-strong),var(--surface));border:1px solid var(--accent);border-radius:14px;margin-bottom:16px">'
      +'<div style="display:flex;align-items:center;justify-content:space-between">'
      +'<div><div style="font-size:16px;font-weight:600">Pro Plan</div><div style="font-size:13px;color:var(--text-2);margin-top:4px">24 seats · $49/seat/mo</div></div>'
      +'<div style="font-family:Instrument Serif,serif;font-size:28px">$1,176<span style="font-size:14px;color:var(--text-2)">/mo</span></div>'
      +'</div>'
      +'<div style="margin-top:14px;font-size:12.5px;color:var(--text-2)">Next billing: June 1, 2026 · Auto-renew enabled</div>'
      +'</div>'
      +'<div style="display:flex;gap:10px">'
      +'<button class="btn btn-ghost" id="sUpgradeBtn">Upgrade Plan</button>'
      +'<button class="btn btn-ghost" id="sBillingBtn">Manage Billing</button>'
      +'</div></div>'
      +'<div class="sett-sect"><div class="sett-sect-ttl">Payment Method</div>'
      +'<div style="display:flex;align-items:center;gap:12px;padding:14px;background:var(--bg-2);border:1px solid var(--border);border-radius:10px;margin-bottom:12px">'
      +'<div style="font-size:24px">💳</div>'
      +'<div><div style="font-size:14px;font-weight:500">Visa ending in 4242</div><div style="font-size:12px;color:var(--text-2)">Expires 08/27</div></div>'
      +'<button class="btn btn-ghost btn-sm" style="margin-left:auto" id="sUpdateCardBtn">Update</button>'
      +'</div>'
      +'</div>'
      +'<div class="sett-sect"><div class="sett-sect-ttl">Invoice History</div>'
      +'<div style="display:flex;flex-direction:column;gap:7px">'
      +[['May 2026','$1,176','Paid'],['Apr 2026','$1,176','Paid'],['Mar 2026','$1,078','Paid']].map(function(inv){
        return '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--bg-2);border-radius:8px">'
          +'<span style="font-size:13px">'+inv[0]+'</span>'
          +'<span style="font-family:Geist Mono,monospace;font-size:13px">'+inv[1]+'</span>'
          +'<span class="badge badge-g" style="font-size:11px">'+inv[2]+'</span>'
          +'<button class="auto-btn" style="font-size:11px" onclick="showToast(\'Downloading invoice...\',\'success\')">PDF</button>'
          +'</div>';
      }).join('')
      +'</div></div></div>',

    notifications:
      '<div class="sett-panel"><div class="sett-sect">'
      +'<div class="sett-sect-ttl">Email Notifications</div>'
      +'<div class="sett-sect-sub">Choose what you get notified about</div>'
      +notifItems.map(function(item){
        return '<div class="sett-row">'
          +'<div><div class="sett-row-ttl">'+item[0]+'</div><div class="sett-row-sub">'+item[1]+'</div></div>'
          +'<label class="sw"><input type="checkbox"'+(item[2]?' checked':'')+' onchange="showToast(\''+item[0]+' \'+(this.checked?\'enabled\':\'disabled\'),this.checked?\'success\':\'warn\')"><span class="sw-track"></span></label>'
          +'</div>';
      }).join('')
      +'</div></div>',

    security:
      '<div class="sett-panel"><div class="sett-sect">'
      +'<div class="sett-sect-ttl">Change Password</div>'
      +'<div class="sett-sect-sub">Use a strong password with 8+ characters</div>'
      +'<div class="form-group" style="margin-bottom:12px"><label class="form-label">Current Password</label><input class="form-input" type="password" id="sCurPwd" placeholder="••••••••"></div>'
      +'<div class="form-group" style="margin-bottom:12px"><label class="form-label">New Password</label><input class="form-input" type="password" id="sNewPwd" placeholder="8+ characters"></div>'
      +'<div class="form-group" style="margin-bottom:16px"><label class="form-label">Confirm New Password</label><input class="form-input" type="password" id="sCfPwd" placeholder="Repeat new password"></div>'
      +'<button class="btn btn-primary" id="sUpdPwdBtn">Update Password</button>'
      +'</div>'
      +'<div class="sett-sect"><div class="sett-sect-ttl">Two-Factor Authentication</div>'
      +'<div class="sett-sect-sub">Add an extra layer of security</div>'
      +'<div class="sett-row"><div><div class="sett-row-ttl">Authenticator App</div><div class="sett-row-sub">Google Authenticator or Authy</div></div>'
      +'<label class="sw"><input type="checkbox" checked onchange="showToast(\'2FA \'+(this.checked?\'enabled\':\'disabled\'),this.checked?\'success\':\'warn\')"><span class="sw-track"></span></label></div>'
      +'<div class="sett-row"><div><div class="sett-row-ttl">SMS Backup</div><div class="sett-row-sub">Fallback via text message</div></div>'
      +'<label class="sw"><input type="checkbox" onchange="showToast(\'SMS 2FA \'+(this.checked?\'enabled\':\'disabled\'),this.checked?\'success\':\'warn\')"><span class="sw-track"></span></label></div>'
      +'</div>'
      +'<div class="sett-sect"><div class="sett-sect-ttl">Active Sessions</div>'
      +'<div style="display:flex;flex-direction:column;gap:7px">'
      +[['Chrome · Windows','Karachi, PK','Current session'],['Safari · iPhone','Lahore, PK','2 hours ago'],['Firefox · MacOS','London, UK','3 days ago']].map(function(sess){
        var isCurrent=sess[2]==='Current session';
        return '<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 12px;background:var(--bg-2);border-radius:8px">'
          +'<div><div style="font-size:13px;font-weight:500">'+sess[0]+'</div><div style="font-size:11px;color:var(--text-3)">'+sess[1]+' · '+sess[2]+'</div></div>'
          +(isCurrent?'<span class="badge badge-g" style="font-size:11px">This device</span>'
            :'<button class="auto-btn" style="font-size:11px;color:var(--danger)" onclick="showToast(\'Session revoked\',\'info\')">Revoke</button>')
          +'</div>';
      }).join('')
      +'</div></div></div>',

    api:
      '<div class="sett-panel"><div class="sett-sect">'
      +'<div class="sett-sect-ttl">API Keys</div>'
      +'<div class="sett-sect-sub">Use these keys to access the Cascade API</div>'
      +'<div style="padding:14px;background:var(--bg-2);border:1px solid var(--border);border-radius:10px;margin-bottom:10px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'
      +'<span style="font-size:13px;font-weight:500">Production Key</span><span class="badge badge-g">Live</span></div>'
      +'<div style="display:flex;align-items:center;gap:8px">'
      +'<code style="font-family:Geist Mono,monospace;font-size:12px;flex:1;color:var(--text-2)">sk_live_••••••••••••3f2a</code>'
      +'<button class="auto-btn" id="sCopyKey0">Copy</button>'
      +'<button class="auto-btn" style="color:var(--danger)" onclick="if(confirm(\'Regenerate? Old key stops working immediately.\')){showToast(\'New production key generated!\',\'success\')}">Regen</button>'
      +'</div></div>'
      +'<div style="padding:14px;background:var(--bg-2);border:1px solid var(--border);border-radius:10px;margin-bottom:12px">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">'
      +'<span style="font-size:13px;font-weight:500">Development Key</span><span class="badge badge-y">Test</span></div>'
      +'<div style="display:flex;align-items:center;gap:8px">'
      +'<code style="font-family:Geist Mono,monospace;font-size:12px;flex:1;color:var(--text-2)">sk_test_••••••••••••8b1c</code>'
      +'<button class="auto-btn" id="sCopyKey1">Copy</button>'
      +'<button class="auto-btn" style="color:var(--danger)" onclick="if(confirm(\'Regenerate? Old key stops working immediately.\')){showToast(\'New test key generated!\',\'success\')}">Regen</button>'
      +'</div></div>'
      +'<button class="btn btn-primary" id="sCreateKeyBtn">+ Create New Key</button>'
      +'</div>'
      +'<div class="sett-sect"><div class="sett-sect-ttl">Webhooks</div>'
      +'<div class="sett-sect-sub">Send real-time events to your endpoints</div>'
      +'<div style="display:flex;align-items:center;gap:8px;padding:14px;background:var(--bg-2);border:1px solid var(--border);border-radius:10px;margin-bottom:10px">'
      +'<code style="font-family:Geist Mono,monospace;font-size:12px;flex:1;color:var(--text-2)">https://hooks.northwindlabs.com/cascade</code>'
      +'<button class="auto-btn" id="sTestWh">Test</button>'
      +'<button class="auto-btn" style="color:var(--danger)" onclick="if(confirm(\'Remove this webhook?\')){showToast(\'Webhook removed\',\'info\')}">Remove</button>'
      +'</div>'
      +'<button class="btn btn-ghost" id="sAddWhBtn">+ Add Webhook</button>'
      +'</div></div>',
  };

  var el=document.getElementById('settPanel');
  if(el) el.innerHTML = panels[activeSett]||panels.profile;

  // attach events per active tab
  if(activeSett==='team'){
    var ib=document.getElementById('sInvBtn'); if(ib) ib.onclick=settInvite;
    settTeam.forEach(function(m,i){
      var btn=document.getElementById('smb'+i);
      if(btn) btn.onclick=(function(idx){return function(){settManageMember(idx);};})(i);
    });
  }
  if(activeSett==='billing'){
    var ub=document.getElementById('sUpgradeBtn'); if(ub) ub.onclick=settUpgrade;
    var bb=document.getElementById('sBillingBtn'); if(bb) bb.onclick=function(){showToast('Opening billing portal...','info');};
    var cb=document.getElementById('sUpdateCardBtn'); if(cb) cb.onclick=function(){showToast('Opening card update form...','info');};
  }
  if(activeSett==='security'){
    var pb=document.getElementById('sUpdPwdBtn'); if(pb) pb.onclick=settUpdatePassword;
  }
  if(activeSett==='api'){
    var ck0=document.getElementById('sCopyKey0'); if(ck0) ck0.onclick=function(){settCopyKey('sk_live_4f2a8b1c9d3e3f2a');};
    var ck1=document.getElementById('sCopyKey1'); if(ck1) ck1.onclick=function(){settCopyKey('sk_test_8b1c3e7f2a4f8b1c');};
    var tw=document.getElementById('sTestWh'); if(tw) tw.onclick=function(){showToast('Webhook tested — 200 OK in 142ms','success');};
    var wh=document.getElementById('sAddWhBtn'); if(wh) wh.onclick=settAddWebhook;
    var nk=document.getElementById('sCreateKeyBtn'); if(nk) nk.onclick=settCreateKey;
  }
}

// ============ WORKSPACE MENU ============
function openWorkspaceMenu() {
  var menuItems = [
    {icon:'⚙️', label:'Workspace Settings', action:function(){closeModal();navigate('settings');}},
    {icon:'👥', label:'Invite Team Members', action:function(){
      closeModal();
      document.getElementById('modalTitle').textContent='Invite Team Member';
      document.getElementById('modalBody').innerHTML=
        '<div class="form-group"><label class="form-label">Email Address</label><input class="form-input" id="wsInvEmail" placeholder="email@company.com" type="email"></div>'
        +'<div class="form-group"><label class="form-label">Role</label><select class="form-input" id="wsInvRole"><option>Member</option><option>Admin</option><option>Viewer</option></select></div>';
      var foot=document.getElementById('modalFoot'); foot.innerHTML='';
      var bc=document.createElement('button'); bc.className='btn btn-ghost'; bc.textContent='Cancel'; bc.onclick=closeModal;
      var bs=document.createElement('button'); bs.className='btn btn-primary'; bs.textContent='Send Invite';
      bs.onclick=function(){
        var em=document.getElementById('wsInvEmail').value.trim();
        if(!em||!em.includes('@')){showToast('Enter a valid email','warn');return;}
        closeModal();showToast('Invite sent to '+em+'!','success');
      };
      foot.appendChild(bc); foot.appendChild(bs);
      document.getElementById('modalOverlay').classList.add('show');
    }},
    {icon:'💳', label:'Billing & Plan', action:function(){closeModal();activeSett='billing';navigate('settings');}},
    {icon:'🚀', label:'Upgrade to Enterprise', action:function(){closeModal();settUpgrade();}},
    {icon:'📋', label:'Copy Workspace ID', action:function(){closeModal();settCopyKey('ws_northwind_4f2a8b1c9d3e');}},
    {icon:'🔄', label:'Switch Workspace', action:function(){
      closeModal();
      document.getElementById('modalTitle').textContent='Switch Workspace';
      document.getElementById('modalBody').innerHTML=
        '<div style="display:flex;flex-direction:column;gap:8px">'
        +[['N','Northwind Labs','Pro · 24 seats',true],['A','Acme Corp','Starter · 3 seats',false],['S','Sunrise Media','Pro · 8 seats',false]].map(function(w){
          return '<div style="display:flex;align-items:center;gap:12px;padding:12px 14px;background:var(--bg-2);border-radius:10px;cursor:pointer;border:1px solid '+(w[3]?'var(--accent)':'var(--border)')+'" '
            +'onmouseenter="this.style.borderColor=\'var(--accent)\'" onmouseleave="this.style.borderColor=\''+(w[3]?'var(--accent)':'var(--border)')+'\'" '
            +'onclick="closeModal();showToast(\'Switched to '+w[1]+'!\',\'success\')">'
            +'<div style="width:34px;height:34px;border-radius:8px;background:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px">'+w[0]+'</div>'
            +'<div style="flex:1"><div style="font-weight:600;font-size:13.5px">'+w[1]+'</div><div style="font-size:11px;color:var(--text-2)">'+w[2]+'</div></div>'
            +(w[3]?'<span class="badge badge-g" style="font-size:11px">Active</span>':'')
            +'</div>';
        }).join('')
        +'<button style="display:flex;align-items:center;gap:8px;padding:12px 14px;background:transparent;border:1px dashed var(--border);border-radius:10px;cursor:pointer;width:100%;color:var(--text-2);font-size:13px" '
        +'onclick="closeModal();showToast(\'Opening new workspace setup...\',\'info\')">+ Create new workspace</button>'
        +'</div>';
      var foot=document.getElementById('modalFoot'); foot.innerHTML='';
      var bc=document.createElement('button'); bc.className='btn btn-ghost'; bc.textContent='Close'; bc.onclick=closeModal;
      foot.appendChild(bc);
      document.getElementById('modalOverlay').classList.add('show');
    }},
  ];

  document.getElementById('modalTitle').textContent = 'Northwind Labs';
  document.getElementById('modalBody').innerHTML =
    '<div style="display:flex;align-items:center;gap:12px;padding:14px;background:var(--bg-2);border-radius:10px;margin-bottom:14px">'
    +'<div style="width:40px;height:40px;border-radius:10px;background:var(--accent);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px">N</div>'
    +'<div><div style="font-weight:600;font-size:15px">Northwind Labs</div>'
    +'<div style="font-size:12px;color:var(--text-2)">Pro Plan · 24 seats · Renews June 1</div></div>'
    +'</div>'
    +'<div style="display:flex;flex-direction:column;gap:6px">'
    +menuItems.map(function(item,i){
      return '<div id="wsmi'+i+'" style="display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:10px;cursor:pointer;transition:background .15s" '
        +'onmouseenter="this.style.background=\'var(--bg-2)\'" onmouseleave="this.style.background=\'transparent\'">'
        +'<span style="font-size:18px">'+item.icon+'</span>'
        +'<span style="font-size:13.5px;font-weight:500">'+item.label+'</span>'
        +'</div>';
    }).join('')
    +'</div>';

  var foot=document.getElementById('modalFoot'); foot.innerHTML='';
  var btnC=document.createElement('button'); btnC.className='btn btn-ghost'; btnC.textContent='Close'; btnC.onclick=closeModal;
  foot.appendChild(btnC);
  document.getElementById('modalOverlay').classList.add('show');

  menuItems.forEach(function(item,i){
    var el=document.getElementById('wsmi'+i);
    if(el) el.onclick=item.action;
  });
}

// ============ DONUT ANIMATION ============
const style = document.createElement('style');
style.textContent = `
@keyframes draw-line { from { stroke-dasharray:2000;stroke-dashoffset:2000; } to { stroke-dasharray:2000;stroke-dashoffset:0; } }
@keyframes fade-up { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
@keyframes donut-draw { from { stroke-dasharray:0 251.2; } }
.donut-seg { animation:donut-draw 1.4s cubic-bezier(.16,1,.3,1) both; }
`;
document.head.appendChild(style);

// ============ INIT ============
navigate('overview');