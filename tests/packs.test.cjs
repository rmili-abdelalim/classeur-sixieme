'use strict';
// Vérifie que chaque pack et l'index sont cohérents. Lancer : node tests/packs.test.cjs
const fs = require('fs'), path = require('path'), assert = require('assert');
const dir = path.join(__dirname, '..', 'data');
const index = JSON.parse(fs.readFileSync(path.join(dir, 'entrainements.json'), 'utf8'));
const MATIERES = ['Français','Mathématiques','Histoire-Géographie','EMC','Anglais','Espagnol','Physique-chimie','SVT','Technologie'];
const ids = new Set();
for (const e of index) {
  assert(e.id && !ids.has(e.id), 'id manquant ou en double : ' + e.id); ids.add(e.id);
  assert(MATIERES.includes(e.matiere), 'matière inconnue : ' + e.matiere);
  assert([1, 2].includes(e.semestre), 'semestre invalide : ' + e.id);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(e.date), 'date invalide : ' + e.id);
  const p = JSON.parse(fs.readFileSync(path.join(dir, 'packs', e.id + '.json'), 'utf8'));
  assert.strictEqual(p.id, e.id);
  assert.strictEqual(p.evaluations.length, e.nb, 'nb incorrect : ' + e.id);
  assert(p.rappel.length > 0 && p.rappel.every(r => r.titre && r.points.length), 'rappel vide : ' + e.id);
  for (const ev of p.evaluations) for (const [i, q] of ev.questions.entries()) {
    const where = `${e.id} / ${ev.titre} / Q${i + 1}`;
    assert(q.q && q.q.trim(), 'énoncé vide : ' + where);
    if (q.o) { assert(q.o.length >= 2, 'options : ' + where); assert(Number.isInteger(q.r) && q.r >= 0 && q.r < q.o.length, 'bonne réponse hors bornes : ' + where); assert.strictEqual(new Set(q.o).size, q.o.length, 'options en double : ' + where); }
    else assert(Array.isArray(q.a) && q.a.length && q.a.every(x => String(x).trim()), 'réponses acceptées vides : ' + where);
    assert(q.e && q.e.trim(), 'explication manquante : ' + where);
  }
}
console.log('OK : ' + index.length + ' packs valides');
