// Builds the wiki's catalog and text listing from the game sources, outside a browser,
// and checks that every cross-link points at a page that exists.
//
//   node tools/check-wiki.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const { loadSources, TEXT_FILES } = await import(new URL('wiki/src/sources.js', root));
await loadSources(async (file) => fs.readFileSync(new URL('game/' + file, root), 'utf8'));
const { loadManuscripts } = await import(new URL('wiki/src/catalog/lore.js', root));
await loadManuscripts(async (file) => fs.readFileSync(new URL(file, root), 'utf8'));
const { buildCatalog } = await import(new URL('wiki/src/catalog/index.js', root));
const { buildCorpus } = await import(new URL('wiki/src/corpus/index.js', root));

const catalog = buildCatalog(),
  corpus = buildCorpus();
const problems = [];
const ids = Object.fromEntries(Object.entries(catalog.groups).map(([g, list]) => [g, new Set(list.map((e) => e.id))]));

for (const [group, list] of Object.entries(catalog.groups)) {
  if (ids[group].size !== list.length) problems.push(group + ': duplicate ids');
  for (const entry of list) {
    const at = group + '/' + entry.id;
    if (!entry.name || !entry.tag) problems.push(at + ': missing name or tag');
    if (catalog.manuscripts[group]) continue;
    if (!entry.sources.length) problems.push(at + ': no source reference found');
    if (entry.image) {
      const file = new URL('wiki/' + entry.image, root);
      if (!fs.existsSync(fileURLToPath(file))) problems.push(at + ': missing picture ' + entry.image);
    }
    const check = (l) => l && !ids[l.group]?.has(l.id) && problems.push(at + ': dead link to ' + l.group + '/' + l.id);
    for (const s of entry.sections) {
      (s.links || []).forEach(check);
      (s.tree || []).flat().forEach(check);
      for (const row of s.rows || []) if (row[1] == null || row[1] === '') problems.push(at + ': empty row ' + row[0]);
      for (const line of s.speeches || []) if (!line.text) problems.push(at + ': empty line in ' + s.title);
    }
  }
}

// ── Does the wiki cover the game? ────────────────────────────────────────────
// A new mechanic, enemy, board piece or kind of secondary must reach a page. These checks fail
// when the game gains one that the wiki (or the rule words in game/src/data/rule-terms.js) does
// not account for.
const G = await import(new URL('wiki/src/game-data.js', root));
const { foePage } = await import(new URL('wiki/src/catalog/foes.js', root));
const has = (group, id) => ids[group]?.has(String(id));
const terms = Object.values(G.RULE_TERMS);
// A term's art, form or condition is one key or a list of them.
const covers = (field, key) => [].concat(field ?? []).includes(key);
const named = (key, kind) => terms.some((t) => covers(t[kind], key)) || G.PLAIN_FIELDS[kind].includes(key);

for (const [id, art] of Object.entries(G.TECHNIQUES)) {
  if (!has('skills', id)) problems.push('no skills page for the art ' + id);
  for (const key of Object.keys(art))
    if (!named(key, 'art')) problems.push('art ' + id + ' has the field "' + key + '", which no rule term or PLAIN_FIELDS.art entry accounts for (game/src/data/rule-terms.js)');
}
// (G.ROSTER: the ten heroes of the box, and 無名, who is a piece on the last board and after it.)
for (const hero of G.ROSTER)
  for (const page of ['basic-' + hero, 'signature-' + hero])
    if (!has('skills', page)) problems.push('no skills page ' + page);
for (const [id, item] of Object.entries(G.ITEMS)) {
  if (!has('items', id)) problems.push('no items page for ' + id);
  for (const key of Object.keys(item))
    if (!named(key, 'item')) problems.push('item ' + id + ' has the field "' + key + '", which no rule term or PLAIN_FIELDS.item entry accounts for');
}
for (const id of Object.keys(G.TRADE_MANUALS)) if (!G.TRADE_MANUALS[id].retired && !has('items', 'guide-' + id)) problems.push('no items page for the manual ' + id);
for (const [key, details] of Object.entries(G.DETAILS)) {
  if (G.ROSTER.includes(key)) {
    if (!has('heroes', key)) problems.push('no heroes page for ' + key);
    continue;
  }
  if (!has('foes', foePage(key))) problems.push('no foes page for the enemy ' + key + ' (' + details.name + ')');
  for (const trait of Object.keys(details.traits || {}))
    if (!named(trait, 'trait')) problems.push('enemy ' + key + ' has the trait "' + trait + '", which no rule term or PLAIN_FIELDS.trait entry accounts for');
}
// (The last board is read as the game casts it: its guests are the masters of the ten boards.)
G.BATTLES.forEach((_, map) => {
  const board = G.castBoard(map);
  if (!has('missions', 'map-' + map) || !has('maps', map) || !has('story', 'map-' + map)) problems.push('board ' + map + ' has no missions, maps or story page');
  if (!has('rules', board.kind)) problems.push('board ' + map + ' is of kind "' + board.kind + '", which has no rules page');
  for (const piece of [...board.pieces, ...board.waves.flatMap((w) => w.pieces)])
    if (!has('foes', foePage(piece.id.split('#')[0]))) problems.push('board ' + map + ': no foes page for the piece ' + piece.id);
  for (const side of board.sides)
    if (!has('rules', 'side-' + side.kind)) problems.push('board ' + map + ': no rules page for the secondary "' + side.kind + '"');
});
for (const term of terms) if (!has('rules', term.id)) problems.push('no rules page for the term ' + term.id);
for (const form of Object.keys(G.FORM_RULES)) if (!has('skills', 'form-' + form)) problems.push('no skills page for the form ' + form);
// Every state a piece can be in is explained by a term or a 戰鬥效果.
const STATE_OF = { unguarded: 'openGuard' }; // a state named differently from the field that causes it
for (const kind of [...Object.keys(G.CONDITION_NAMES), ...Object.keys(G.STATUS_SIGNS).filter((k) => k !== 'formation')]) {
  const key = STATE_OF[kind] || kind;
  if (!terms.some((t) => covers(t.condition, key) || covers(t.art, key)) && !G.FORM_RULES[key]) problems.push('the state "' + kind + '" (' + G.CONDITION_NAMES[kind] + ') has no rule term');
}
if (catalog.groups.rules.filter((e) => e.tag === '操作指南').length < G.guideEntries().length) problems.push('the in-game guide has paragraphs the wiki does not show');
// Nothing a page shows may be a value that failed to resolve.
for (const [group, list] of Object.entries(catalog.groups))
  for (const entry of list) {
    if (catalog.manuscripts[group]) continue;
    const bad = JSON.stringify([entry.name, entry.tag, entry.summary, entry.sections]).match(/undefined|NaN|\[object/);
    if (bad) problems.push(group + '/' + entry.id + ': shows "' + bad[0] + '"');
  }

// ── 群俠比較 ─────────────────────────────────────────────────────────────────
// The comparison page's scores: whole numbers in 0..100 on every axis, at every level of the
// curve, with at least one hero at 100 on each axis and no axis on which everyone looks alike.
const { compareData } = await import(new URL('wiki/src/catalog/compare.js', root));
const comparison = compareData();
{
  const keys = comparison.axes.map((a) => a.key),
    score = (n) => Number.isInteger(n) && n >= 0 && n <= 100;
  if (keys.join() !== 'melee,ranged,vitality,inner,speed,support') problems.push('compare: the axes are ' + keys.join());
  if (comparison.heroes.map((h) => h.id).join() !== G.ROSTER.join()) problems.push('compare: the heroes are not the roster, in its order');
  for (const h of comparison.heroes) {
    const at = 'compare/' + h.id;
    for (const k of keys) {
      if (!score(h.scores[k])) problems.push(at + ': ' + k + ' scores ' + h.scores[k]);
      if (!Number.isFinite(h.raw[k]?.value) || !h.raw[k].why?.length) problems.push(at + ': ' + k + ' has no raw value or reasons');
    }
    if (!score(h.composite)) problems.push(at + ': composite ' + h.composite);
    if (h.curve.length !== comparison.levels.length || h.curve.some((c, i) => c.level !== comparison.levels[i] || !score(c.composite) || keys.some((k) => !score(c.scores[k]))))
      problems.push(at + ': the growth curve misses a level or a score');
    // At the top level the curve has (nearly) the radar's arts, so the two should be close.
    if (Math.abs(h.curve.at(-1).composite - h.composite) > 15) problems.push(at + ': curve ends at ' + h.curve.at(-1).composite + ', radar says ' + h.composite);
    for (const page of ['basic-' + h.id, 'signature-' + h.id]) if (!h.arts.some((a) => a.id === page)) problems.push(at + ': arts lack ' + page);
    for (const a of h.arts) if (!has('skills', a.id)) problems.push(at + ': the art ' + a.id + ' has no skills page');
    const bad = JSON.stringify(h).match(/undefined|NaN|\[object/);
    if (bad) problems.push(at + ': shows "' + bad[0] + '"');
  }
  for (const k of keys) {
    const all = comparison.heroes.map((h) => h.scores[k]);
    if (!all.includes(100)) problems.push('compare: no hero scores 100 on ' + k);
    if (Math.min(...all) > 75) problems.push('compare: every hero scores above 75 on ' + k + '; the axis tells them apart too little');
  }
}

// ── 黑子對照 ─────────────────────────────────────────────────────────────────
// The enemies' scoring page: whole numbers in 0..100 on every axis and in every 境界, a piece at
// 100 on each axis, a page for every piece, every piece of every board counted in its sum.
const { foeCompareData } = await import(new URL('wiki/src/catalog/foe-compare.js', root));
const foeComparison = foeCompareData();
{
  const keys = foeComparison.axes.map((a) => a.key),
    score = (n) => Number.isInteger(n) && n >= 0 && n <= 100;
  if (keys.join() !== 'attack,tough,reach,hold,command') problems.push('foecompare: the axes are ' + keys.join());
  for (const p of foeComparison.pieces) {
    const at = 'foecompare/' + p.id;
    if (!has('foes', p.page)) problems.push(at + ': no foes page ' + p.page);
    if (!has('missions', 'map-' + p.map)) problems.push(at + ': no missions page for board ' + p.map);
    for (const realm of foeComparison.realms) {
      const r = p.realms[realm];
      if (!r) {
        problems.push(at + ': no scores in 境界 ' + realm);
        continue;
      }
      for (const k of keys) {
        if (!score(r.scores[k])) problems.push(at + ': ' + k + ' scores ' + r.scores[k] + ' in 境界 ' + realm);
        if (!Number.isFinite(r.raw[k]?.value) || !Array.isArray(r.raw[k].why)) problems.push(at + ': ' + k + ' has no raw value or reasons');
      }
      if (!score(r.composite)) problems.push(at + ': composite ' + r.composite + ' in 境界 ' + realm);
    }
    const bad = JSON.stringify(p).match(/undefined|NaN|\[object/);
    if (bad) problems.push(at + ': shows "' + bad[0] + '"');
  }
  for (const k of keys)
    if (!foeComparison.pieces.some((p) => foeComparison.realms.some((r) => p.realms[r].scores[k] === 100))) problems.push('foecompare: no piece scores 100 on ' + k);
  // Every enemy a board fields (its fixed four, its own pieces and every wave's) is in its sum.
  for (const b of foeComparison.boards) {
    const board = G.castBoard(b.map),
      fielded = G.fixedSlots(b.map).length + board.pieces.length + board.waves.reduce((n, w) => n + w.pieces.length, 0);
    if (b.count !== fielded) problems.push('foecompare: ' + b.name + ' counts ' + b.count + ' pieces of ' + fielded);
    for (const [realm, v] of Object.entries(b.totals))
      if (v != null && !(Number.isFinite(v) && v > 0)) problems.push('foecompare: ' + b.name + ' sums to ' + v + ' in 境界 ' + realm);
  }
}

if (corpus.entries.length < 500) problems.push('text listing looks too small: ' + corpus.entries.length);

console.log(Object.entries(catalog.groups).map(([g, l]) => g + ' ' + l.length).join(' · '));
console.log('遊戲原文 ' + corpus.entries.length + ' 條，來自 ' + TEXT_FILES.length + ' 個檔案');
console.log('群俠比較 ' + comparison.heroes.length + ' 位俠客 · ' + comparison.axes.length + ' 項 · ' + comparison.levels.length + ' 級');
console.log('黑子對照 ' + foeComparison.pieces.length + ' 子 · ' + foeComparison.axes.length + ' 項 · ' + foeComparison.boards.length + ' 局 · ' + foeComparison.realms.length + ' 境界');
if (problems.length) {
  console.error('\n' + problems.length + ' problem(s):\n  ' + problems.slice(0, 40).join('\n  '));
  process.exit(1);
}
console.log('OK');
