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
const norm = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, ' ').replace(/[.!?;]+$/,'').trim();
const rank = m => { const x = ORDER.indexOf(m); return x < 0 ? 99 : x; };
const sortSubj = (a,b) => rank(a) - rank(b) || a.localeCompare(b);
const xpTotal = () => Object.values(store.done).reduce((t,p) => t + Object.values(p).reduce((a,d) => a + (d.xp||0), 0), 0);
const level = xp => ({lvl: Math.floor(xp/500)+1, cur: xp%500});
const enc = encodeURIComponent;

function applyTheme(){ document.documentElement.dataset.theme = store.theme === 'jour' ? 'jour' : 'nuit'; }
function toggleTheme(){ store.theme = store.theme === 'jour' ? 'nuit' : 'jour'; save(); applyTheme(); route(); }
window.classeur = { toggleTheme };

async function getJSON(url){ const r = await fetch(url, {cache:'no-cache'}); if(!r.ok) throw new Error(url); return r.json(); }
async function getPack(id){ if(!packs[id]) packs[id] = await getJSON('data/packs/' + enc(id) + '.json'); return packs[id]; }

function setNav(name){ document.querySelectorAll('[data-nav]').forEach(a => a.dataset.nav === name ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current')); }
function view(html, nav){ app.innerHTML = html; setNav(nav); window.scrollTo(0,0); const h = app.querySelector('h1'); if(h){ h.tabIndex = -1; h.focus({preventScroll:true}); } }

// ---------- Accueil ----------
function home(){
  if(!store.prenom) return welcome();
  const xp = xpTotal(), {lvl, cur} = level(xp);
  const recent = [...index].filter(e => e.id).sort((a,b) => b.date.localeCompare(a.date))[0];
  const subjects = [...new Set([...index.map(e => e.matiere), ...cours.map(c => c.name)])].sort(sortSubj);
  const d = new Date().toLocaleDateString('fr-FR', {weekday:'long', day:'numeric', month:'long'});
  let rec = '';
  if(recent){
    const done = Object.keys(store.done[recent.id] || {}).length;
    rec = `<div class="card hot stack">
      <div class="eyebrow" style="color:var(--accent)">Dernier entraînement · ${esc(recent.matiere)}</div>
      <h2 style="font-size:24px;line-height:30px">${esc(recent.titre)}</h2>
      <p class="muted small">${done} sur ${recent.nb} évaluations faites · ${recent.q} questions</p>
      <div class="row">${Array.from({length:recent.nb}, (_,i) => `<div class="bar"><div style="width:${i<done?100:0}%"></div></div>`).join('')}</div>
      <a class="btn" href="#/pack/${enc(recent.id)}">${done ? 'Continuer' : 'Commencer'}</a>
    </div>`;
  }
  view(`
    <div class="row between wrap">
      <div><h1>Salut ${esc(store.prenom)}</h1><p class="muted" style="text-transform:capitalize">${esc(d)}</p></div>
      <button class="btn ghost hide-mobile" onclick="classeur.toggleTheme()">${store.theme==='jour'?'Mode Nuit':'Mode Jour'}</button>
    </div>
    <div class="card">
      <div class="row between small" style="font-weight:700"><span>Niveau ${lvl}</span><span style="color:var(--xp)">${cur} / 500 XP</span></div>
      <div class="bar" style="margin-top:10px"><div style="width:${cur/5}%"></div></div>
    </div>
    ${rec}
    <h2>Tes matières</h2>
    <div class="grid">${subjects.map(s => {
      const n = index.filter(e => e.matiere === s).length;
      const c = cours.findIndex(x => x.name === s);
      const href = n ? '#/matiere/' + enc(s) : '#/cours/' + c;
      return `<a class="tile" href="${href}"><b class="${color(s)}">${esc(s)}</b><span class="muted small">${n ? n + ' entraînement' + (n>1?'s':'') : 'Cours'}</span></a>`;
    }).join('')}</div>
    <button class="btn link md-hide" onclick="classeur.toggleTheme()">${store.theme==='jour'?'Passer en mode Nuit':'Passer en mode Jour'}</button>
  `, 'accueil');
}

function welcome(){
  view(`
    <div class="card stack" style="margin-top:10vh;max-width:520px;align-self:center;width:100%">
      <div class="logo">6e</div>
      <h1>Bienvenue dans le Classeur</h1>
      <p class="muted">Cours, rappels et entraînements pour la 6e. Pas de compte : tes progrès restent sur cet appareil.</p>
      <form class="stack" id="f">
        <label for="prenom" style="font-weight:600">Ton prénom</label>
        <input class="field" id="prenom" autocomplete="given-name" maxlength="30" required>
        <button class="btn full">C'est parti</button>
      </form>
    </div>`, '');
  document.getElementById('f').addEventListener('submit', e => {
    e.preventDefault();
    const v = document.getElementById('prenom').value.trim();
    if(!v) return;
    store.prenom = v; save(); route();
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
    <div><div class="eyebrow muted">Classés par matière et par semestre</div><h1>Entraînements</h1></div>
    <div class="stack">${subjects.map(s => {
      const list = index.filter(e => e.matiere === s);
      return `<a class="item" href="#/matiere/${enc(s)}"><span class="t"><b class="${color(s)}">${esc(s)}</b><span class="muted small">${list.length} entraînement${list.length>1?'s':''}</span></span><span class="go">Voir</span></a>`;
    }).join('') || '<p class="muted">Aucun entraînement pour le moment.</p>'}</div>`, 'entrainements');
}

function subject(name){
  const list = index.filter(e => e.matiere === name).sort((a,b) => b.date.localeCompare(a.date));
  if(!list.length) return notFound();
  const sems = [...new Set(list.map(e => e.semestre))].sort((a,b) => b-a);
  view(`
    <div class="row"><a class="icon" href="#/entrainements" aria-label="Retour aux entraînements">&larr;</a><div class="eyebrow ${color(name)}">Entraînements</div></div>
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
      <button class="item ${d?'done':''}" data-start="${k}"><span class="n">${k+1}</span><span class="t"><b>${esc(ev.titre)}</b><span class="muted small">${d ? 'Meilleur essai : ' + d.ok + ' bonnes réponses sur ' + ev.questions.length + ' · +' + d.xp + ' XP' : ev.questions.length + ' questions'}</span></span><span class="go">${d?'Refaire':'Lancer'}</span></button>`; }).join('')}</div>`, 'entrainements');
  app.querySelectorAll('[data-start]').forEach(b => b.onclick = () => start(p, +b.dataset.start));
}

async function rappel(id){
  const p = await getPack(id);
  view(`
    <div class="row"><a class="icon" href="#/pack/${enc(id)}" aria-label="Retour">&larr;</a><div class="eyebrow ${color(p.matiere)}">Rappel de cours</div></div>
    <h1>${esc(p.titre)}</h1>
    <div class="stack">${p.rappel.map(r => `<div class="card prose"><h3 style="margin-top:0">${esc(r.titre)}</h3><ul>${r.points.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
    <a class="btn full" href="#/pack/${enc(id)}">C'est bon, je m'entraîne</a>`, 'entrainements');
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

function result(){
  clearInterval(tick);
  const {p, k} = run, ev = p.evaluations[k], qs = ev.questions;
  const ok = qs.filter((q,i) => isRight(q, run.ans[i])).length, xp = ok*15;
  const all = store.done[p.id] = store.done[p.id] || {};
  const prev = all[k];
  all[k] = {ok: Math.max(ok, prev?.ok||0), xp: Math.max(xp, prev?.xp||0), date: new Date().toISOString().slice(0,10), min: Math.round((Date.now()-run.t0)/60000)};
  save();
  const r = ok/qs.length;
  const msg = r===1 ? 'Parfait, tout est juste.' : r>=.75 ? 'Très bien. Regarde les corrections ci-dessous.' : r>=.5 ? 'C’est en bonne voie. Relis les corrections, puis refais-la.' : 'Relis le rappel de cours, puis retente : tu vas progresser.';
  view(`
    <div class="card stack">
      <div class="eyebrow" style="color:var(--accent)">Évaluation ${k+1} terminée</div>
      <h1 style="font-size:24px;line-height:32px">${esc(msg)}</h1>
      <div class="stats"><div><b style="color:var(--success)">${ok}</b><span class="muted small">bonnes réponses</span></div><div><b style="color:var(--xp)">+${xp} XP</b><span class="muted small">gagnés</span></div></div>
    </div>
    <h2>Correction</h2>
    <div class="stack">${qs.map((q,i) => { const g = isRight(q, run.ans[i]); return `
      <div class="corr ${g?'ok':'ko'}"><span class="h">${g?'Juste':'À revoir'} · Q${i+1}</span><span>${esc(q.q)}</span>
      ${g ? '' : `<span>Ta réponse : ${esc(shown(q, run.ans[i]))}<br>Bonne réponse : <b>${esc(good(q))}</b></span>`}
      ${q.e ? `<span>${esc(q.e)}</span>` : ''}</div>`; }).join('')}</div>
    <div class="stack">
      ${k+1 < p.evaluations.length ? '<button class="btn full" id="nx">Évaluation suivante</button>' : ''}
      <button class="btn ghost full" id="again">Refaire cette évaluation</button>
      <a class="btn link" href="#/pack/${enc(p.id)}">Retour à l’entraînement</a>
    </div>`, 'entrainements');
  const nx = document.getElementById('nx'); if(nx) nx.onclick = () => start(p, k+1);
  document.getElementById('again').onclick = () => start(p, k);
  run = null;
}

// ---------- Mes résultats ----------
function results(){
  const rows = [];
  for(const e of index.filter(e => e.id)) for(const [k,d] of Object.entries(store.done[e.id] || {})) rows.push({e, k:+k, d});
  rows.sort((a,b) => (b.d.date||'').localeCompare(a.d.date||''));
  view(`
    <div><div class="eyebrow muted">Sur cet appareil</div><h1>Mes résultats</h1></div>
    <div class="stats"><div><b style="color:var(--xp)">${xpTotal()} XP</b><span class="muted small">niveau ${level(xpTotal()).lvl}</span></div><div><b>${rows.length}</b><span class="muted small">évaluations faites</span></div></div>
    <div class="card" style="overflow-x:auto">${rows.length ? `<table><thead><tr><th>Matière</th><th>Entraînement</th><th>Bonnes réponses</th></tr></thead><tbody>${rows.map(r => `<tr><td class="${color(r.e.matiere)}" style="font-weight:600">${esc(r.e.matiere)}</td><td>${esc(r.e.titre)} · ${r.k+1}</td><td style="font-weight:700">${r.d.ok} / ${r.e.q}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Fais ta première évaluation, tes résultats apparaîtront ici.</p>'}</div>
    <div class="card soft stack"><p class="small muted">Connecté en tant que <b style="color:var(--ink)">${esc(store.prenom)}</b>.</p><button class="btn ghost" id="rename">Changer de prénom</button></div>`, 'notes');
  document.getElementById('rename').onclick = () => { delete store.prenom; save(); location.hash = '#/'; route(); };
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
      case 'fiches': return fiches();
      case 'entrainements': return trainings();
      case 'matiere': return subject(parts[1]);
      case 'pack': return parts[2] === 'rappel' ? await rappel(parts[1]) : await packHome(parts[1]);
      case 'notes': return results();
      default: return notFound();
    }
  } catch(e){ console.error(e); view(`<h1>Oups, ce contenu ne se charge pas</h1><p class="muted">Vérifie ta connexion, puis réessaie.</p><a class="btn" href="#/">Retour à l’accueil</a>`, ''); }
}

applyTheme();
Promise.all([getJSON('data/cours.json'), getJSON('data/entrainements.json')])
  .then(([c, i]) => { cours = c; index = i; window.addEventListener('hashchange', route); route(); })
  .catch(e => { console.error(e); app.innerHTML = '<h1>Le site ne se charge pas</h1><p class="muted">Vérifie ta connexion, puis recharge la page.</p>'; });
})();
