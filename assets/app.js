'use strict';
(() => {
const KEY = 'classeur6e:v2';
const app = document.getElementById('app');
const LETTERS = ['A','B','C','D','E','F'];
const COLORS = {'Français':'lettres','Mathématiques':'maths','Histoire-Géographie-EMC':'humaines','Histoire-Géographie':'humaines','EMC':'humaines','Anglais':'langues','Espagnol':'langues','Physique-chimie':'sciences','Sciences':'sciences','SVT':'sciences','Technologie':'sciences','Méthode':''};
const ORDER = ['Français','Mathématiques','Histoire-Géographie','EMC','Histoire-Géographie-EMC','Anglais','Espagnol','Physique-chimie','SVT','Sciences','Technologie','Méthode'];

let store = load();
let cours = [], index = [], packs = {}, run = null;

function load(){ try { return Object.assign({done:{}}, JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e){ return {done:{}}; } }
function save(){ try { localStorage.setItem(KEY, JSON.stringify(store)); } catch(e){} }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const color = m => COLORS[m] ? 'c-' + COLORS[m] : 'muted';
const norm = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[’‘`]/g, "'").replace(/(\d)[\s\u00a0\u202f]+(?=\d{3}(?!\d))/g, '$1').replace(/(\d),(?=\d)/g, '$1.').replace(/\s+/g, ' ').replace(/[.!?;]+$/,'').trim();
const rank = m => { const x = ORDER.indexOf(m); return x < 0 ? 99 : x; };
const sortSubj = (a,b) => rank(a) - rank(b) || a.localeCompare(b);
const xpTotal = () => Object.values(store.done).reduce((t,p) => t + Object.values(p).reduce((a,d) => a + (d.xp||0), 0), 0);
const level = xp => ({lvl: Math.floor(xp/500)+1, cur: xp%500});
const enc = encodeURIComponent;
const ICONS = {
 lettres:'<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16z"/><path d="M14 6l3 3"/>',
 maths:'<path d="M5 12h14M12 5v14"/><path d="M6 20l12-16" opacity=".0"/>',
 humaines:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 langues:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 sciences:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M8 15h8"/>',
 '':'<path d="M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 16.8 6.4 20.2 8 13.8 3 9.5 9.5 9z"/>'
};
const icon = m => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[COLORS[m] ?? ''] ?? ICONS['']}</svg>`;
const ICONS_BIG = {
 cours:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 8h6M9 12h6"/></svg>',
 train:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>'
};
const sKey = m => 's-' + (COLORS[m] || 'neutre');

function applyTheme(){ document.documentElement.dataset.theme = store.theme === 'jour' ? 'jour' : 'nuit'; }
function toggleTheme(){
  store.theme = store.theme === 'jour' ? 'nuit' : 'jour'; save(); applyTheme();
  document.querySelectorAll('.switch').forEach(b => b.setAttribute('aria-checked', String(store.theme === 'jour')));
}
window.classeur = { toggleTheme };

async function getJSON(url){ const r = await fetch(url, {cache:'no-cache'}); if(!r.ok) throw new Error(url); return r.json(); }
async function getPack(id){ if(!packs[id]) packs[id] = await getJSON('data/packs/' + enc(id) + '.json?v=20261209l'); return packs[id]; }

function setNav(name){ document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === name ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current')); }
let firstView = true;
function view(html, nav){ app.innerHTML = html + '<footer class="legal">© 2026 Créé par Abdelalim Rmili — tous droits réservés</footer>'; setNav(nav); window.scrollTo(0,0); const h = app.querySelector('h1'); if(h && !firstView){ h.tabIndex = -1; h.focus({preventScroll:true}); } firstView = false; }


// ---------- Avatars ninja (originaux) ----------
const NINJAS = [
 {id:'ombre',nom:'Ombre',bg:'#e2e8f0',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#111827"/><circle cx="50" cy="48" r="28" fill="#111827"/><rect x="29" y="40" width="42" height="9" rx="4.5" fill="#f5cfa6"/><ellipse cx="40" cy="44.5" rx="4.5" ry="2.2" fill="#fff" transform="rotate(14 40 44.5)"/><ellipse cx="60" cy="44.5" rx="4.5" ry="2.2" fill="#fff" transform="rotate(-14 60 44.5)"/><circle cx="41" cy="44.8" r="1.5" fill="#111827"/><circle cx="59" cy="44.8" r="1.5" fill="#111827"/><rect x="22" y="31" width="56" height="6" fill="#e63946"/><path d="M76 32L93 25L89 34L95 42L76 37Z" fill="#e63946"/>'},
 {id:'ocean',nom:'Océan',bg:'#dbeafe',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#1d4ed8"/><circle cx="50" cy="46" r="28" fill="#1d4ed8"/><rect x="28" y="36" width="44" height="26" rx="13" fill="#f5cfa6"/><circle cx="40" cy="48" r="5" fill="#fff"/><circle cx="60" cy="48" r="5" fill="#fff"/><circle cx="41" cy="49" r="2.6" fill="#1f2937"/><circle cx="59" cy="49" r="2.6" fill="#1f2937"/><path d="M44 56Q50 60 56 56" stroke="#1f2937" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="29" y="22" width="42" height="11" rx="3" fill="#94a3b8"/><path d="M36 28Q39 24 42 28T48 28T54 28T60 28" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="72" rx="24" ry="7" fill="#f8fafc"/>'},
 {id:'foret',nom:'Forêt',bg:'#dcfce7',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#166534"/><path d="M22 52Q20 22 50 12Q80 22 78 52Q78 74 50 76Q22 74 22 52Z" fill="#15803d"/><path d="M50 2Q64 12 50 22Q36 12 50 2Z" fill="#4ade80"/><rect x="31" y="36" width="38" height="22" rx="11" fill="#f5cfa6"/><path d="M37 46Q41 42 45 46M55 46Q59 42 63 46" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M42 52Q50 59 58 52" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M30 80L70 98" stroke="#92400e" stroke-width="5"/><path d="M50 76Q58 84 50 92Q42 84 50 76Z" fill="#86efac"/>'},
 {id:'flamme',nom:'Flamme',bg:'#fee2e2',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#991b1b"/><path d="M24 46Q20 22 36 12Q37 26 44 24Q45 10 50 2Q55 10 56 24Q63 26 64 12Q80 22 76 46Q76 70 50 72Q24 70 24 46Z" fill="#dc2626"/><rect x="30" y="36" width="40" height="19" rx="9.5" fill="#f5cfa6"/><path d="M33 36L46 42M67 36L54 42" stroke="#111827" stroke-width="3.2" stroke-linecap="round"/><circle cx="41" cy="46" r="2.6" fill="#1f2937"/><circle cx="59" cy="46" r="2.6" fill="#1f2937"/><path d="M50 74Q60 84 54 96Q50 90 46 96Q40 84 50 74Z" fill="#fb923c"/>'},
 {id:'orage',nom:'Orage',bg:'#ede9fe',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#4c1d95"/><circle cx="50" cy="48" r="27" fill="#6d28d9"/><rect x="29" y="38" width="42" height="22" rx="11" fill="#f5cfa6"/><path d="M26 38L29 18L38 29L46 12L52 28L62 14L66 29L74 20L74 40Z" fill="#f1f5f9"/><path d="M35 45H45M55 45H65" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round"/><circle cx="40" cy="48" r="2.2" fill="#1f2937"/><circle cx="60" cy="48" r="2.2" fill="#1f2937"/><path d="M29 52H71V62Q50 70 29 62Z" fill="#4c1d95"/><path d="M56 70L45 86H52L47 99L62 82H54Z" fill="#facc15"/>'},
 {id:'soleil',nom:'Soleil',bg:'#ffedd5',svg:'<ellipse cx="50" cy="98" rx="34" ry="26" fill="#c2410c"/><circle cx="50" cy="52" r="21" fill="#f5cfa6"/><path d="M29 50Q28 38 50 36Q72 38 71 50Q64 42 50 42Q36 42 29 50Z" fill="#1f2937"/><circle cx="43" cy="53" r="2.6" fill="#1f2937"/><circle cx="57" cy="53" r="2.6" fill="#1f2937"/><path d="M42 60Q50 67 58 60" stroke="#1f2937" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M8 42Q50 28 92 42Q50 52 8 42Z" fill="#fbbf24"/><path d="M24 38Q50 0 76 38Q50 30 24 38Z" fill="#f59e0b"/><circle cx="50" cy="82" r="6" fill="#fde047"/><path d="M50 71V74M50 90V93M39 82H42M58 82H61" stroke="#fde047" stroke-width="2" stroke-linecap="round"/>'}
];
function ninja(id){ return NINJAS.find(n => n.id === id); }
function ninjaSvg(n, cls){ return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="c-${n.id}"><circle cx="50" cy="50" r="48"/></clipPath></defs><g clip-path="url(#c-${n.id})"><rect width="100" height="100" fill="${n.bg}"/>${n.svg}</g></svg>`; }
function avatarPicker(sel){
  return `<fieldset class="ninjas"><legend>Choisis ton ninja</legend>${NINJAS.map(n => `<label class="ninja"><input type="radio" name="ninja" value="${n.id}"${n.id === sel ? ' checked' : ''}>${ninjaSvg(n, 'nj')}<span>${n.nom}</span></label>`).join('')}</fieldset>`;
}

// ---------- Accueil ----------
function home(){
  if(!store.prenom) return welcome();
  const xp = xpTotal(), {lvl} = level(xp);
  const subjects = [...new Set([...index.map(e => e.matiere), ...cours.map(c => c.name)])].sort(sortSubj);
  const d = new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'});
  const nb = index.length;
  view(`
    <div class="topbar">
      <button class="minicard" id="rename">Changer<br>de prénom</button>
      <button class="switch" role="switch" aria-checked="${store.theme === 'jour'}" aria-label="Mode Jour" onclick="classeur.toggleTheme()">
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <span class="thumb"></span>
      </button>
    </div>
    <div class="row between wrap">
      <div class="row">${ninja(store.avatar) ? `<a class="avatar-btn" href="#/avatar" aria-label="Changer de ninja">${ninjaSvg(ninja(store.avatar), 'nj-home')}</a>` : `<a class="avatar-btn" href="#/avatar" aria-label="Choisir ton ninja"><span class="avatar" aria-hidden="true">${esc(store.prenom.charAt(0).toUpperCase())}</span></a>`}<div><h1>Salut ${esc(store.prenom)}</h1><p class="muted">${esc(d.charAt(0).toUpperCase() + d.slice(1))}</p></div></div>
      ${xp > 0 ? `<span class="pill" style="color:var(--xp)">Niveau ${lvl} · ${xp} XP</span>` : ''}
    </div>
    <div class="bigs">
      <a class="big s-maths" href="#/cours"><span class="ico">${ICONS_BIG.cours}</span><b>Cours</b><span class="sub">Relis les leçons du programme</span></a>
      <a class="big s-neutre" href="#/entrainements"><span class="ico">${ICONS_BIG.train}</span><b>Évaluations</b><span class="sub">${nb} évaluation${nb>1?'s':''} corrigée${nb>1?'s':''}</span></a>
    </div>
    <h2>Tes matières</h2>
    <div class="grid">${subjects.map(s => {
      const n = index.filter(e => e.matiere === s).length;
      const c = cours.findIndex(x => x.name === s);
      const href = n ? '#/matiere/' + enc(s) : '#/cours/' + c;
      return `<a class="tile ${sKey(s)}" href="${href}"><span class="ico">${icon(s)}</span><b>${esc(s)}</b><span class="small sub">${n ? n + ' évaluation' + (n>1?'s':'') : 'Cours'}</span></a>`;
    }).join('')}</div>
  `, 'accueil');
  const rn = document.getElementById('rename');
  if(rn) rn.onclick = () => { delete store.prenom; save(); route(); };
}

function welcome(){
  view(`
    <div class="card stack" style="margin-top:10vh;max-width:520px;align-self:center;width:100%">
      <div class="logo">6e</div>
      <h1>Bienvenue dans le Classeur</h1>
      <p class="muted">Cours, rappels et évaluations pour la 6e. Pas de compte : tes progrès restent sur cet appareil.</p>
      <form class="stack" id="f">
        <label for="prenom" style="font-weight:600">Ton prénom</label>
        <input class="field" id="prenom" autocomplete="given-name" maxlength="30" required>
        ${avatarPicker(store.avatar || NINJAS[0].id)}
        <button class="btn full">C'est parti</button>
      </form>
    </div>`, '');
  document.getElementById('f').addEventListener('submit', e => {
    e.preventDefault();
    const v = document.getElementById('prenom').value.trim();
    if(!v) return;
    const r = document.querySelector('input[name="ninja"]:checked');
    store.prenom = v; if(r) store.avatar = r.value; save(); route();
  });
}

function avatarScreen(){
  view(`
    <div class="card stack" style="max-width:520px;align-self:center;width:100%">
      <h1>Ton ninja</h1>
      <form class="stack" id="fa">${avatarPicker(store.avatar)}<button class="btn full">Valider</button></form>
      <a href="#/" class="muted">Retour</a>
    </div>`, '');
  document.getElementById('fa').addEventListener('submit', e => {
    e.preventDefault();
    const r = document.querySelector('input[name="ninja"]:checked');
    if(r){ store.avatar = r.value; save(); }
    location.hash = '#/';
  });
}

// ---------- Cours ----------
function coursList(){
  view(`
    <div><div class="eyebrow muted">Cours du programme</div><h1>Cours</h1></div>
    <div class="stack">${cours.map((c,i) => `
      <a class="item" href="#/cours/${i}"><span class="t"><b class="${color(c.name)}">${esc(c.name)}</b><span class="muted small">${c.chapters.length} chapitres</span></span><span class="go">Ouvrir</span></a>`).join('')}
      ${typeof physicsRevisionSheets !== 'undefined' ? `<a class="item" href="#/fiches"><span class="t"><b class="c-sciences">Physique-chimie · fiches de révision</b><span class="muted small">${physicsRevisionSheets.length} fiches</span></span><span class="go">Ouvrir</span></a>` : ''}
      <a class="item" href="cours-archives.html"><span class="t"><b class="c-langues">Anglais et espagnol avec l'audio</b><span class="muted small">Écouter la prononciation</span></span><span class="go">Ouvrir</span></a>
    </div>`, 'cours');
}

function coursSubject(i){
  const c = cours[i]; if(!c) return notFound();
  view(`
    <div class="row"><a class="icon" href="#/cours" aria-label="Retour aux cours">&larr;</a><div class="eyebrow ${color(c.name)}">Cours</div></div>
    <h1>${esc(c.name)}</h1>
    <div class="stack">${c.chapters.map((ch,j) => `<details class="card"${j===0?' open':''}><summary>${esc(ch.title)}</summary><div class="prose">${ch.body}</div></details>`).join('')}</div>`, 'cours');
  app.querySelectorAll('.prose form[data-answer]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const ok = norm(f.querySelector('input').value) === norm(f.dataset.answer);
    const s = f.querySelector('[role=status]');
    s.textContent = ok ? 'Bravo, c’est juste.' : 'Pas encore. Réponse attendue : ' + f.dataset.answer;
    s.style.color = ok ? 'var(--success)' : 'var(--danger)';
  }));
}

function fiches(){
  if(typeof physicsRevisionSheets === 'undefined') return notFound();
  view(`
    <div class="row"><a class="icon" href="#/cours" aria-label="Retour aux cours">&larr;</a><div class="eyebrow c-sciences">Physique-chimie</div></div>
    <h1>Fiches de révision</h1>
    <div class="stack">${physicsRevisionSheets.map((f,j) => `<details class="card"${j===0?' open':''}><summary>${esc(f.title)}</summary><div class="prose">
      ${f.intro ? `<p>${esc(f.intro)}</p>` : ''}
      ${(f.points||[]).length ? `<ul>${f.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
      ${f.question ? `<aside><strong>Question</strong><p>${esc(f.question)}</p><details style="margin-top:8px"><summary style="font-size:15px">Voir la réponse</summary><p>${esc(f.answer)}</p></details></aside>` : ''}
    </div></details>`).join('')}</div>`, 'cours');
}

// ---------- Entraînements ----------
function trainings(){
  const subjects = [...new Set(index.map(e => e.matiere))].sort(sortSubj);
  view(`
    <div><div class="eyebrow muted">Classés par matière et par semestre</div><h1>Évaluations</h1></div>
    <div class="stack">${subjects.map(s => {
      const list = index.filter(e => e.matiere === s);
      return `<a class="item" href="#/matiere/${enc(s)}"><span class="t"><b class="${color(s)}">${esc(s)}</b><span class="muted small">${list.length} évaluation${list.length>1?'s':''}</span></span><span class="go">Voir</span></a>`;
    }).join('') || '<p class="muted">Aucune évaluation pour le moment.</p>'}</div>`, 'entrainements');
}

function subject(name){
  const list = index.filter(e => e.matiere === name).sort((a,b) => b.date.localeCompare(a.date));
  if(!list.length) return notFound();
  const sems = [...new Set(list.map(e => e.semestre))].sort((a,b) => b-a);
  view(`
    <div class="row"><a class="icon" href="#/entrainements" aria-label="Retour aux évaluations">&larr;</a><div class="eyebrow ${color(name)}">Évaluations</div></div>
    <h1>${esc(name)}</h1>
    ${sems.map(s => `<h2>Semestre ${s}</h2><div class="stack">${list.filter(e => e.semestre === s).map(entry).join('')}</div>`).join('')}`, 'entrainements');
}

function entry(e){
  const date = new Date(e.date + 'T12:00').toLocaleDateString('fr-FR', {day:'numeric', month:'long'});
  if(e.lien) return `<a class="item" href="${esc(e.lien)}"><span class="t"><b>${esc(e.titre)}</b><span class="muted small">${esc(date)}${e.chrono ? ' · chrono ' + e.chrono + ' min' : ''}</span></span><span class="go">Ouvrir</span></a>`;
  const done = Object.keys(store.done[e.id] || {}).length;
  return `<a class="item ${done===e.nb?'done':''}" href="#/pack/${enc(e.id)}"><span class="t"><b>${esc(e.titre)}</b><span class="muted small">${esc(date)} · ${done} sur ${e.nb} évaluations faites</span></span><span class="go">${done ? 'Continuer' : 'Commencer'}</span></a>`;
}

async function packHome(id){
  const p = await getPack(id);
  const done = store.done[id] || {};
  view(`
    <div class="row"><a class="icon" href="#/matiere/${enc(p.matiere)}" aria-label="Retour à ${esc(p.matiere)}">&larr;</a><div class="eyebrow ${color(p.matiere)}">${esc(p.matiere)} · Semestre ${p.semestre}</div></div>
    <div><h1>${esc(p.titre)}</h1><p class="muted" style="margin-top:6px">${p.evaluations.length} évaluations · ${p.evaluations[0].questions.length} questions · ${p.chrono ? 'chrono ' + p.chrono + ' min' : 'sans chrono'}</p></div>
    <div class="card soft stack">
      <div class="eyebrow muted">Commence par le rappel de cours</div>
      <p>${p.rappel.map(r => esc(r.titre)).join(' · ')}</p>
      <a class="btn ghost" href="#/pack/${enc(id)}/rappel">Lire le rappel</a>
    </div>
    <h2>Tes évaluations</h2>
    <div class="stack">${p.evaluations.map((ev,k) => { const d = done[k]; return `
      <button class="item ${d?'done':''}" data-start="${k}"><span class="n">${k+1}</span><span class="t"><b>${esc(ev.titre)}</b><span class="muted small">${d ? 'Déjà faite · tu peux la refaire' : ev.questions.length + ' questions'}</span></span><span class="go">${d?'Refaire':'Lancer'}</span></button>`; }).join('')}</div>`, 'entrainements');
  app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => start(p, +b.dataset.start));
}

async function rappel(id){
  const p = await getPack(id);
  view(`
    <div class="row"><a class="icon" href="#/pack/${enc(id)}" aria-label="Retour">&larr;</a><div class="eyebrow ${color(p.matiere)}">Rappel de cours</div></div>
    <h1>${esc(p.titre)}</h1>
    <div class="stack">${p.rappel.map(r => `<div class="card prose"><h3 style="margin-top:0">${esc(r.titre)}</h3><ul>${r.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
    <a class="btn full" href="#/pack/${enc(id)}">C'est bon, je commence</a>`, 'entrainements');
}

// ---------- Évaluation ----------
function start(p, k){
  run = {p, k, i:0, ans:[], t0:Date.now(), end: p.chrono ? Date.now() + p.chrono*60000 : null};
  question();
}
let tick = null;
function clock(){
  clearInterval(tick);
  if(!run || !run.end) return;
  const el = document.getElementById('clock');
  const upd = () => {
    const left = Math.max(0, run.end - Date.now());
    if(el) el.textContent = String(Math.floor(left/60000)).padStart(2,'0') + ':' + String(Math.floor(left/1000)%60).padStart(2,'0');
    if(!left){ clearInterval(tick); result(); }
  };
  upd(); tick = setInterval(upd, 1000);
}
function question(){
  const ev = run.p.evaluations[run.k], q = ev.questions[run.i], n = ev.questions.length, a = run.ans[run.i];
  const text = Array.isArray(q.a);
  view(`
    <div class="row">
      <button class="icon" aria-label="Quitter l'évaluation" id="quit">&times;</button>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${run.i}"><div style="width:${run.i/n*100}%"></div></div>
      ${run.end ? '<span class="pill" id="clock" aria-label="Temps restant">--:--</span>' : ''}
    </div>
    <div>
      <div class="eyebrow ${color(run.p.matiere)}">Évaluation ${run.k+1} · question ${run.i+1} sur ${n}</div>
      <h1 style="font-size:22px;line-height:30px;margin-top:8px">${esc(q.q)}</h1>
      <p class="muted small" style="margin-top:6px">${text ? 'Écris ta réponse' : 'Une seule bonne réponse'}</p>
    </div>
    ${text
      ? `<form id="tf"><input class="field" id="ta" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(a ?? '')}" aria-label="Ta réponse"></form>`
      : `<div class="stack">${q.o.map((o,j) => `<button class="opt" aria-pressed="${a===j}" data-j="${j}"><span class="k">${LETTERS[j]}</span>${esc(o)}</button>`).join('')}</div>`}
    <div class="stack" style="margin-top:auto">
      <button class="btn full" id="next" ${!text && a===undefined ? 'disabled' : ''}>${run.i+1<n ? 'Valider et continuer' : 'Terminer l’évaluation'}</button>
      ${run.i>0 ? '<button class="btn link" id="prev">Question précédente</button>' : ''}
    </div>`, 'entrainements');
  document.getElementById('quit').onclick = () => { clearInterval(tick); run = null; route(); };
  app.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { run.ans[run.i] = +b.dataset.j; question(); });
  const ta = document.getElementById('ta');
  const next = () => {
    if(ta) run.ans[run.i] = ta.value;
    if(!text && run.ans[run.i] === undefined) return;
    if(run.i+1 < n){ run.i++; question(); } else result();
  };
  if(ta){ ta.focus(); document.getElementById('tf').onsubmit = e => { e.preventDefault(); next(); }; }
  document.getElementById('next').onclick = next;
  const prev = document.getElementById('prev');
  if(prev) prev.onclick = () => { if(ta) run.ans[run.i] = ta.value; run.i--; question(); };
  clock();
}
const isRight = (q, a) => Array.isArray(q.a) ? q.a.some(x => norm(x) === norm(a)) : a === q.r;
const shown = (q, a) => Array.isArray(q.a) ? (String(a ?? '').trim() || 'pas de réponse') : (a === undefined ? 'pas de réponse' : q.o[a]);
const good = q => Array.isArray(q.a) ? q.a[0] : q.o[q.r];

function confetti(){ const c=['var(--accent)','var(--xp)','var(--maths)','var(--lettres)','var(--langues)']; return '<div class="confetti" aria-hidden="true">'+Array.from({length:18},(_,i)=>`<i style="left:${(i*37)%100}%;background:${c[i%5]};animation-delay:${(i%6)*.08}s"></i>`).join('')+'</div>'; }

function result(){
  clearInterval(tick);
  const {p, k} = run, ev = p.evaluations[k], qs = ev.questions;
  const ok = qs.filter((q,i) => isRight(q, run.ans[i])).length, xp = ok*15;
  const all = store.done[p.id] = store.done[p.id] || {};
  const prev = all[k];
  all[k] = {ok: Math.max(ok, prev?.ok||0), xp: Math.max(xp, prev?.xp||0), date: new Date().toISOString().slice(0,10), min: Math.round((Date.now()-run.t0)/60000)};
  save();
  const r = ok/qs.length, note = Math.round(r*20*2)/2, noteTxt = String(note).replace('.',',');
  const msg = r===1 ? 'Parfait, tout est juste.' : r>=.75 ? 'Très bien. Regarde les corrections ci-dessous.' : r>=.5 ? 'C’est en bonne voie. Relis les corrections, puis refais-la.' : 'Relis le rappel de cours, puis retente : tu vas progresser.';
  view(`
    <div class="card stack celebrate">
      ${r>=.5 ? confetti() : ''}
      <span class="badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg></span>
      <div class="eyebrow" style="color:var(--accent)">Évaluation ${k+1} terminée</div>
      <h1 style="font-size:24px;line-height:32px">${esc(msg)}</h1>
      <div class="note20" aria-label="Note : ${noteTxt} sur 20"><b>${noteTxt}</b><span>/20</span></div>
      <span class="pill" style="align-self:flex-start;color:var(--xp)">+${xp} XP</span>
    </div>
    <h2>Correction</h2>
    <div class="stack">${qs.map((q,i) => { const g = isRight(q, run.ans[i]); return `
      <div class="corr ${g?'ok':'ko'}"><span class="h">${g?'Juste':'À revoir'} · Q${i+1}</span><span>${esc(q.q)}</span>
      ${g ? '' : `<span>Ta réponse : ${esc(shown(q, run.ans[i]))}<br>Bonne réponse : <b>${esc(good(q))}</b></span>`}
      ${q.e ? `<span>${esc(q.e)}</span>` : ''}</div>`; }).join('')}</div>
    <div class="stack">
      ${k+1 < p.evaluations.length ? '<button class="btn full" id="nx">Évaluation suivante</button>' : ''}
      <button class="btn ghost full" id="again">Refaire cette évaluation</button>
      <a class="btn link" href="#/pack/${enc(p.id)}">Retour aux évaluations</a>
    </div>`, 'entrainements');
  const nx = document.getElementById('nx'); if(nx) nx.onclick = () => start(p, k+1);
  document.getElementById('again').onclick = () => start(p, k);
  run = null;
}

function notFound(){ view(`<h1>Page introuvable</h1><a class="btn" href="#/">Retour à l’accueil</a>`, ''); }

// ---------- Routeur ----------
async function route(){
  clearInterval(tick); run = null;
  const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  try {
    if(!store.prenom) return welcome();
    switch(parts[0]){
      case '': return home();
      case 'cours': return parts[1] !== undefined && parts[1] !== '' ? coursSubject(+parts[1]) : coursList();
      case 'avatar': return avatarScreen();
      case 'fiches': return fiches();
      case 'entrainements': return trainings();
      case 'matiere': return subject(parts[1]);
      case 'pack': return parts[2] === 'rappel' ? await rappel(parts[1]) : await packHome(parts[1]);
      case 'notes': location.replace('#/'); return;
      default: return notFound();
    }
  } catch(e){ console.error(e); view(`<h1>Oups, ce contenu ne se charge pas</h1><p class="muted">Vérifie ta connexion, puis réessaie.</p><a class="btn" href="#/">Retour à l’accueil</a>`, ''); }
}

applyTheme();
Promise.all([getJSON('data/cours.json?v=20261209l'), getJSON('data/entrainements.json?v=20261209l')])
  .then(([c, i]) => { cours = c; index = i; window.addEventListener('hashchange', route); route(); })
  .catch(e => { console.error(e); app.innerHTML = '<h1>Le site ne se charge pas</h1><p class="muted">Vérifie ta connexion, puis recharge la page.</p>'; });
})();
