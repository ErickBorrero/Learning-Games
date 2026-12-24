/* Shared star bank + prize shop for the learning games.
   Each kid has their own star bank and prize list: pass {kid:'riley'} (or 'ailani', 'ezra').
   Saved as lg-<kid>-stars, -total, -prizes, -history, -lenient. Tick Tock Time and Word Wizards use Riley's keys directly.

   Use:
     <script src="../../shared/stars.js"></script>
     const stars = LGStars.mount(document.getElementById('starSlot'), {kid:'riley', grownUps: () => '<h3>Extra html</h3>'});
     // sfx: what LGSounds.init returned, if the game has it: plays the star and prize slots
     stars.add(1);            // give stars (flies a star to the counter)
     stars.lenient()          // grown-up setting: give a star even after a mistake
*/
(function(){
let PFX = 'lg-riley-';
const K = k => PFX + k;
const NAMES = {riley:'Riley', ailani:'Ailani', ezra:'Ezra'};
(function(){try{if(localStorage.getItem('lg-riley-stars')==null&&localStorage.getItem('ttt-stars')!=null)['stars','total','prizes','history','lenient'].forEach(k=>{const v=localStorage.getItem('ttt-'+k);if(v!=null)localStorage.setItem('lg-riley-'+k,v)})}catch(e){}})();
const get = (k, d) => { try { const v = localStorage.getItem(K(k)); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(K(k), JSON.stringify(v)); } catch (e) {} };
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffb400" stroke="#c77f00" stroke-width="1.2" d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>';
const DEFAULT_PRIZES = [{id:'p1',name:'Pick a bedtime story',cost:10},{id:'p2',name:'Choose a game to play together',cost:15},{id:'p3',name:'Pick a special treat',cost:25}];

const CSS = `
.lgs-btn{background:#fffdf4;color:#2b2140;border:0;border-radius:999px;padding:6px 8px 6px 14px;font:inherit;font-weight:600;font-size:20px;display:inline-flex;gap:8px;align-items:center;box-shadow:0 4px 0 rgba(0,0,0,.15);cursor:pointer;min-height:44px}
.lgs-btn svg{width:24px;height:24px}.lgs-btn .go{background:#2f6fe4;color:#fff;border-radius:999px;padding:4px 14px;font-size:17px}
.lgs-ov{position:fixed;inset:0;background:rgba(20,15,40,.55);display:grid;place-items:center;padding:12px;z-index:50;font:17px/1.45 Fredoka,system-ui,sans-serif;color:#2b2140}
.lgs-ov[hidden]{display:none}
.lgs-sh{background:#fffdf4;border-radius:28px;width:min(100%,760px);max-height:94vh;overflow:auto;padding:20px}
.lgs-hd{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.lgs-hd h2{margin:0;font-size:clamp(28px,5vw,38px);flex:1;line-height:1.05}
.lgs-bal{font-size:22px;font-weight:600;display:flex;gap:6px;align-items:center}.lgs-bal svg,.lgs-cost svg{width:22px;height:22px}
.lgs-ov button{font:inherit;color:inherit;border:0;border-radius:14px;min-height:44px;cursor:pointer}
.lgs-x{background:#f1ece0;width:44px;font-size:26px!important}
.lgs-tabs{display:flex;gap:8px;margin:14px 0;flex-wrap:wrap}.lgs-tabs button{background:#f1ece0;padding:4px 16px}.lgs-tabs button[aria-pressed=true]{background:#2b2140;color:#fffdf4}
.lgs-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px}
.lgs-item{background:#f6f1e4;border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center}
.lgs-item .a svg{width:48px;height:48px}.lgs-item h3{margin:0;font-size:19px;line-height:1.2}
.lgs-cost{display:flex;gap:4px;align-items:center;font-weight:600}
.lgs-buy{background:#2f6fe4!important;color:#fff!important;padding:6px 16px;font-weight:600;width:100%}.lgs-buy[disabled]{background:transparent!important;color:#6b5f80!important;cursor:default;font-weight:500}
.lgs-alt{background:#2b2140!important;color:#fffdf4!important;padding:6px 16px}
.lgs-big{background:#2f6fe4!important;color:#fff!important;padding:10px 24px;font-size:20px!important;font-weight:600}
.lgs-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;align-items:center}
.lgs-ticket{border:4px dashed #2b2140;border-radius:22px;padding:24px;text-align:center;background:#f6f1e4}.lgs-ticket .b{font-size:clamp(28px,5vw,38px);font-weight:700;line-height:1.1;margin:8px 0}
.lgs-note{color:#6b5f80;font-size:15px;margin:10px 0 0}
.lgs-g input[type=text],.lgs-g input[type=number]{font:inherit;font-size:16px;padding:8px 10px;border-radius:12px;border:2px solid #b3aac4;background:#fff;color:#2b2140;min-height:44px}
.lgs-prow{display:grid;grid-template-columns:minmax(0,1fr) 90px 44px;gap:8px;align-items:center;margin-bottom:8px}
.lgs-g h3{margin:20px 0 8px;font-size:20px}.lgs-hist{list-style:none;padding:0;margin:0}.lgs-hist li{padding:6px 0;border-bottom:1px solid #e6dfd0}`;

let stars = 0, total = 0, prizes = DEFAULT_PRIZES, history = [];
let btn, ov, tab = 'prizes', ok = false, gate = null, opts = {};
const reload = () => { stars = get('stars', stars); total = get('total', total); prizes = get('prizes', prizes); history = get('history', history); };
function show(){ if (!btn) return; btn.querySelector('.n').textContent = stars; btn.querySelector('.w').textContent = stars === 1 ? 'star' : 'stars'; set('stars', stars); set('total', total); }

function render(view){
  show();
  ov.querySelector('.lgs-bal span').textContent = stars;
  ov.querySelector('.lgs-tabs').innerHTML = [['prizes','Prizes'],['grown','For grown-ups']].map(([id,n]) => `<button data-t="${id}" aria-pressed="${tab===id}">${n}</button>`).join('');
  const b = ov.querySelector('.lgs-body');
  if (view) { b.innerHTML = view; return; }
  if (tab === 'prizes') {
    b.innerHTML = (prizes.length ? `<div class="lgs-items">${prizes.map(p => `<div class="lgs-item"><div class="a">${STAR}</div><h3>${esc(p.name)}</h3><span class="lgs-cost">${STAR}${p.cost}</span>${stars >= p.cost ? `<button class="lgs-buy" data-p="${esc(p.id)}">Get it!</button>` : `<button class="lgs-buy" disabled>Need ${p.cost - stars} more</button>`}</div>`).join('')}</div>` : '<p>No prizes yet. Ask a grown-up to add some!</p>')
      + `<p class="lgs-note">These are ${NAMES[PFX.slice(3,-1)]}'s stars, from all of ${NAMES[PFX.slice(3,-1)]}'s games.</p>`;
  } else if (!ok) {
    if (!gate) gate = {a: 6 + Math.floor(Math.random()*4), b: 6 + Math.floor(Math.random()*4)};
    b.innerHTML = `<div class="lgs-g"><p>This part is for grown-ups. Please answer to continue:</p><form class="lgs-row"><label style="font-size:22px">${gate.a} &times; ${gate.b} = <input type="number" inputmode="numeric" style="width:110px"></label><button class="lgs-big" type="submit">Open</button></form><p class="lgs-note gm"></p></div>`;
    b.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (+b.querySelector('input').value === gate.a * gate.b) { ok = true; gate = null; render(); } else b.querySelector('.gm').textContent = 'Not quite, try again.'; });
  } else {
    b.innerHTML = `<div class="lgs-g">${opts.grownUps ? opts.grownUps() : ''}
      <h3>Prizes</h3><div class="pr">${prizes.map(p => `<div class="lgs-prow" data-id="${esc(p.id)}"><input type="text" aria-label="Prize name" value="${esc(p.name)}" data-f="name"><input type="number" aria-label="Star price" min="1" value="${p.cost}" data-f="cost"><button class="lgs-x" data-del="${esc(p.id)}" aria-label="Remove prize">&times;</button></div>`).join('')}</div>
      <button class="lgs-alt" data-add>Add a prize</button>
      <h3>Star rules</h3><label><input type="checkbox" class="len" ${get('lenient', false) ? 'checked' : ''} style="width:20px;height:20px;vertical-align:middle"> Give a star even after a mistake</label>
      <h3>Give or take stars</h3><div class="lgs-row" style="margin-top:0"><input type="number" class="adj" value="5" style="width:100px" aria-label="Number of stars"><button class="lgs-alt" data-give="1">Give</button><button class="lgs-alt" data-give="-1">Take away</button></div>
      <p class="lgs-note">Balance: ${stars} stars. Earned all-time: ${total}. Saved on this device and browser.</p>
      <h3>Prizes picked</h3>${history.length ? `<ul class="lgs-hist">${history.slice().reverse().map(h => `<li><b>${esc(h.name)}</b> &middot; ${h.cost} stars &middot; ${esc(h.when)}</li>`).join('')}</ul>` : '<p class="lgs-note" style="margin-top:0">None yet.</p>'}</div>`;
    b.querySelector('.pr').addEventListener('input', e => { const r = e.target.closest('.lgs-prow'), p = prizes.find(x => x.id === r.dataset.id); if (!p) return; if (e.target.dataset.f === 'name') p.name = e.target.value; else p.cost = Math.max(1, Math.round(+e.target.value || 1)); set('prizes', prizes); });
    b.querySelector('.len').addEventListener('change', e => set('lenient', e.target.checked));
    opts.afterGrownUps && opts.afterGrownUps(b);
  }
}
function onClick(e){
  const t = e.target.closest('button'); if (!t) { if (e.target === ov) close(); return; }
  if (t.classList.contains('lgs-close')) return close();
  if (t.dataset.t) { tab = t.dataset.t; return render(); }
  if (t.dataset.del) { prizes = prizes.filter(p => p.id !== t.dataset.del); set('prizes', prizes); return render(); }
  if (t.hasAttribute('data-add')) { prizes.push({id: 'p' + Date.now(), name: 'New prize', cost: 10}); set('prizes', prizes); return render(); }
  if (t.dataset.give) { const n = Math.round(+ov.querySelector('.adj').value || 0) * +t.dataset.give; stars = Math.max(0, stars + n); if (n > 0) total += n; return render(); }
  if (t.dataset.p) { const p = prizes.find(x => x.id === t.dataset.p); if (!p || stars < p.cost) return;
    return render(`<div class="lgs-ticket"><p style="margin:0;font-size:20px">Spend <b>${p.cost} stars</b> on</p><div class="b">${esc(p.name)}?</div><div class="lgs-row" style="justify-content:center"><button class="lgs-big" data-yes="${esc(p.id)}">Yes, please!</button><button class="lgs-alt" data-back>Not yet</button></div></div>`); }
  if (t.dataset.yes) { const p = prizes.find(x => x.id === t.dataset.yes); if (!p || stars < p.cost) return; stars -= p.cost;
    const when = new Date().toLocaleString([], {weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit'});
    history.push({name: p.name, cost: p.cost, when}); set('history', history); opts.sfx && opts.sfx.play('prize'); opts.onPrize && opts.onPrize();
    return render(`<div class="lgs-ticket"><p style="margin:0;font-size:20px">Prize ticket</p><div class="b">${esc(p.name)}</div><p style="font-size:20px;margin:6px 0">Show this to a grown-up!</p><p class="lgs-note" style="margin:0">${esc(when)}</p><div class="lgs-row" style="justify-content:center"><button class="lgs-big" data-back>Done</button></div></div>`); }
  if (t.hasAttribute('data-back')) render();
}
function open(){ reload(); ok = false; tab = 'prizes'; ov.hidden = false; render(); ov.querySelector('.lgs-close').focus(); }
function close(){ ov.hidden = true; btn && btn.focus(); }
function fly(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !btn) return;
  const z = btn.getBoundingClientRect(), s = document.createElement('div'); s.innerHTML = STAR;
  s.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:44px;z-index:40;pointer-events:none';
  document.body.appendChild(s);
  const x0 = innerWidth/2 - 22, y0 = innerHeight/2 - 22;
  s.animate([{transform:`translate(${x0}px,${y0}px) scale(.4)`},{transform:`translate(${x0}px,${y0-60}px) scale(1.8)`,offset:.3},{transform:`translate(${z.left}px,${z.top}px) scale(.7)`}], {duration:750, easing:'ease-in'}).onfinish = () => s.remove();
}

window.LGStars = {
  mount(slot, o = {}){
    opts = o; PFX = 'lg-' + (o.kid || 'riley') + '-';
    stars = get('stars', 0); total = get('total', stars); prizes = get('prizes', DEFAULT_PRIZES); history = get('history', []);
    const who = NAMES[o.kid || 'riley'];
    if (!document.getElementById('lgs-css')) { const st = document.createElement('style'); st.id = 'lgs-css'; st.textContent = CSS; document.head.appendChild(st); }
    btn = document.createElement('button'); btn.className = 'lgs-btn'; btn.setAttribute('aria-live', 'polite');
    btn.innerHTML = `${STAR}<span class="n">0</span> <span class="w">stars</span> <span class="go">Prize shop</span>`;
    slot.appendChild(btn); btn.addEventListener('click', open);
    ov = document.createElement('div'); ov.className = 'lgs-ov'; ov.hidden = true;
    ov.innerHTML = `<div class="lgs-sh" role="dialog" aria-modal="true" aria-label="${who}'s prize shop"><div class="lgs-hd"><h2>${who}'s prize shop</h2><div class="lgs-bal">${STAR}<span>0</span></div><button class="lgs-x lgs-close" aria-label="Close">&times;</button></div><div class="lgs-tabs"></div><div class="lgs-body"></div></div>`;
    document.body.appendChild(ov); ov.addEventListener('click', onClick);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) close(); });
    addEventListener('focus', () => { reload(); show(); });
    show();
    return {
      add(n){ if (!n) return; reload(); stars += n; total += n; for (let i = 0; i < n; i++) { setTimeout(fly, i*250); if (opts.sfx) setTimeout(() => opts.sfx.play('star'), 750 + i*250); } setTimeout(() => { show(); btn.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}], {duration:400}); }, 750); },
      lenient: () => get('lenient', false),
      get count(){ return stars; }
    };
  }
};
})();
