// ============================================================
// NOTE: This site is a design concept only. Nothing here calls
// a real computer-vision model or a real language model — all
// "detections" and "chat replies" below are scripted sample data
// used purely to illustrate how the product would look and feel.
// ============================================================

// ---------- helpers ----------
function rand(min, max) { return Math.random() * (max - min) + min; }
function pad(n) { return n.toString().padStart(2, '0'); }

// ---------- camera wall ----------
const heroVideo = document.getElementById('hero-video');
if (heroVideo) {
  heroVideo.addEventListener('loadeddata', () => {
    heroVideo.play().catch(() => { });
  });
  heroVideo.addEventListener('error', () => {
    heroVideo.style.display = 'none';
  });
}

const cameraDefs = [
  { id: 'CAM-014', place: 'Sukhumvit / Asoke' },
  { id: 'CAM-027', place: 'Ring Road / Km 12' },
  { id: 'CAM-003', place: 'Rama IX Interchange' },
  { id: 'CAM-041', place: 'On Nut Crossing' },
];

const vehicleClasses = [
  { cls: 'car', kind: '', confRange: [0.86, 0.98] },
  { cls: 'motorcycle', kind: '', confRange: [0.80, 0.95] },
  { cls: 'truck', kind: '', confRange: [0.84, 0.96] },
  { cls: 'person', kind: 'person', confRange: [0.78, 0.93] },
];

function buildCameraPanel(def) {
  const cam = document.createElement('div');
  cam.className = 'cam';
  cam.innerHTML = `
    <div class="road"></div>
    <div class="label">${def.id} · ${def.place}</div>
    <div class="rec"><span class="dot"></span>LIVE</div>
    <div class="timestamp" data-ts></div>
  `;
  // spawn a handful of vehicle boxes
  const count = Math.floor(rand(2, 4));
  for (let i = 0; i < count; i++) {
    const v = document.createElement('div');
    const vc = vehicleClasses[Math.floor(rand(0, vehicleClasses.length))];
    v.className = 'vehicle' + (vc.kind ? ' ' + vc.kind : '');
    positionVehicle(v);
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.textContent = `${vc.cls} ${rand(vc.confRange[0], vc.confRange[1]).toFixed(2)}`;
    v.appendChild(tag);
    v.dataset.cls = vc.cls;
    v.dataset.kind = vc.kind;
    cam.appendChild(v);
  }
  return cam;
}

function positionVehicle(v) {
  v.style.left = rand(8, 78) + '%';
  v.style.top = rand(15, 70) + '%';
}

function refreshVehicleTag(v) {
  const cls = v.dataset.cls;
  const confRange = (vehicleClasses.find(c => c.cls === cls) || vehicleClasses[0]).confRange;
  const tag = v.querySelector('.tag');
  if (tag) tag.textContent = `${cls} ${rand(confRange[0], confRange[1]).toFixed(2)}`;
}

function renderCameraWall() {
  const wall = document.getElementById('camera-wall');
  if (!wall) return;
  if (wall.querySelector('video')) return;
  cameraDefs.forEach(def => wall.appendChild(buildCameraPanel(def)));
}
renderCameraWall();

function tickTimestamps() {
  const now = new Date();
  const str = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  document.querySelectorAll('[data-ts]').forEach(el => el.textContent = str);
}
tickTimestamps();
setInterval(tickTimestamps, 1000);

// gently drift the simulated detections so the wall feels alive
setInterval(() => {
  document.querySelectorAll('.vehicle').forEach(v => {
    if (Math.random() < 0.7) {
      positionVehicle(v);
      refreshVehicleTag(v);
    }
  });
}, 2600);

// ---------- hero counters ----------
function animateCount(el, target, opts = {}) {
  const duration = opts.duration || 1400;
  const suffix = opts.suffix || '';
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);
    el.textContent = val.toLocaleString() + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function animateDecimal(el, target, decimals, suffix) {
  const duration = 1400;
  const start = performance.now();
  function step(now) {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = (target * eased).toFixed(decimals);
    el.textContent = val + suffix;
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCount(document.getElementById('stat-cameras'), 214);
      animateCount(document.getElementById('stat-incidents'), 37);
      animateDecimal(document.getElementById('stat-latency'), 1.8, 1, 's');
      heroObserver.disconnect();
    }
  });
}, { threshold: 0.4 });
const heroStatsEl = document.querySelector('.hero-stats');
if (heroStatsEl) heroObserver.observe(heroStatsEl);

// ---------- traffic consult chat (scripted demo, no live model) ----------
const conversation = [
  { who: 'user', th: 'สภาพจราจรถนนสุขุมวิทช่วงอโศกตอนนี้เป็นยังไงบ้าง' },
  { who: 'ai', th: 'กล้อง CAM-014 ที่แยกอโศกรายงานความเร็วเฉลี่ย 14 กม./ชม. ช้ากว่าปกติเล็กน้อย คาดว่าเป็นผลจากรถบัสจอดรับส่งผู้โดยสารสองคันบริเวณเลนซ้าย' },
  { who: 'user', th: 'มีเส้นทางอื่นที่แนะนำไหม' },
  { who: 'ai', th: 'แนะนำให้ใช้เส้นทางเพชรบุรีตัดใหม่แทน ขณะนี้กล้อง CAM-027 รายงานการจราจรคล่องตัว ใช้เวลาน้อยกว่าประมาณ 6 นาที' },
];

function typeMessage(container, msg, onDone) {
  const el = document.createElement('div');
  el.className = 'msg ' + msg.who;
  el.innerHTML = `<span class="who">${msg.who === 'user' ? 'Operator' : 'Traffic Consult AI'}</span>${msg.th}`;
  container.appendChild(el);
  container.scrollTop = container.scrollHeight;
  if (onDone) setTimeout(onDone, 550);
}

function playConversation() {
  const body = document.getElementById('chat-body');
  if (!body) return;
  body.innerHTML = '';
  let i = 0;
  function next() {
    if (i >= conversation.length) {
      setTimeout(() => { body.innerHTML = ''; i = 0; next(); }, 4200);
      return;
    }
    typeMessage(body, conversation[i], () => { i++; next(); });
  }
  next();
}

const chatObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      playConversation();
      chatObserver.disconnect();
    }
  });
}, { threshold: 0.3 });
const chatPanelEl = document.querySelector('.chat-panel');
if (chatPanelEl) chatObserver.observe(chatPanelEl);

// ---------- incident bars ----------
const incidentData = [
  { name: 'Stalled vehicle', count: 14 },
  { name: 'Minor collision', count: 6 },
  { name: 'Wrong-way entry', count: 3 },
  { name: 'Debris on road', count: 9 },
  { name: 'Crowd density', count: 5 },
];

function renderIncidentBars() {
  const wrap = document.getElementById('incident-bars');
  if (!wrap) return;
  const max = Math.max(...incidentData.map(d => d.count));
  incidentData.forEach(d => {
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="name">${d.name}</div>
      <div class="bar-track"><div class="bar-fill" data-target="${(d.count / max * 100).toFixed(0)}"></div></div>
      <div class="count">${d.count}</div>
    `;
    wrap.appendChild(row);
  });
}
renderIncidentBars();

const barsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.bar-fill').forEach(bar => {
        bar.style.width = bar.dataset.target + '%';
      });
      barsObserver.disconnect();
    }
  });
}, { threshold: 0.3 });
const barsWrap = document.getElementById('incident-bars');
if (barsWrap) barsObserver.observe(barsWrap);

// ---------- camera health grid ----------
function renderHealthGrid() {
  const grid = document.getElementById('health-grid');
  if (!grid) return;
  const total = 40;
  for (let i = 0; i < total; i++) {
    const cell = document.createElement('div');
    const r = Math.random();
    cell.className = 'health-cell' + (r > 0.94 ? ' off' : r > 0.85 ? ' warn' : '');
    grid.appendChild(cell);
  }
}
renderHealthGrid();
