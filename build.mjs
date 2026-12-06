// Gera index.html a partir de content/*.md e src/*. Sem dependências.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = dirname(fileURLToPath(import.meta.url));
const ler = p => readFileSync(join(raiz, p), 'utf8').replace(/\r\n/g, '\n').replace(/^﻿/, '');
const erros = [], avisos = [];
const num = v => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v);

function tabelas(md) {
  const saida = []; let atual = null;
  for (const l of md.split('\n')) {
    if (!l.trim().startsWith('|')) { atual = null; continue; }
    const cel = l.trim().slice(1, -1).split('|').map(s => s.trim());
    if (!atual) saida.push(atual = { cab: cel, linhas: [] });
    else if (!cel.every(c => /^:?-+:?$/.test(c))) atual.linhas.push(Object.fromEntries(atual.cab.map((h, i) => [h, num(cel[i] ?? '')])));
  }
  return saida.map(t => t.linhas);
}

function questao(txt, dominio) {
  const linhas = txt.split('\n');
  const q = { id: linhas.shift().trim(), dominio, tipo: '', skill: '', texto: '', ops: [], certas: [], porque: '' };
  const texto = [], porque = [];
  let cerca = false;
  for (const l of linhas) {
    let m;
    if (l.startsWith('```')) cerca = !cerca;
    if (!cerca && (m = l.match(/^(tipo|skill): *(.+)$/)) && !q[m[1]]) q[m[1]] = m[2].trim();
    else if (!cerca && (m = l.match(/^- \[( |x)\] (.+)$/))) { if (m[1] === 'x') q.certas.push(q.ops.length); q.ops.push(m[2]); }
    else if (!cerca && q.tipo === 'ordem' && (m = l.match(/^\d+\. (.+)$/))) q.ops.push(m[1]);
    else if (!cerca && l.startsWith('>')) porque.push(l.replace(/^> ?/, ''));
    else texto.push(l);
  }
  q.texto = texto.join('\n').trim();
  q.porque = porque.join(' ').trim();
  const e = m => erros.push(`${q.id}: ${m}`);
  if (!/^[a-z]+-\d+$/.test(q.id) || !q.id.startsWith(dominio + '-')) e('ID inválido para este domínio');
  if (!['unica', 'multipla', 'ordem'].includes(q.tipo)) e('tipo inválido');
  if (!q.skill) e('falta skill');
  if (!q.texto) e('falta enunciado');
  if (!q.porque) e('falta explicação (> ...)');
  if (new Set(q.ops).size !== q.ops.length) e('alternativas repetidas');
  if (q.tipo === 'unica' && (q.certas.length !== 1 || q.ops.length !== 4)) e('unica precisa de 4 alternativas e 1 certa');
  if (q.tipo === 'multipla' && (q.certas.length < 2 || q.certas.length >= q.ops.length || q.ops.length < 4)) e('multipla precisa de 4+ alternativas e 2+ certas');
  if (q.tipo === 'ordem' && q.ops.length < 3) e('ordem precisa de 3+ itens');
  const m = q.texto.match(/Escolha (\d)/);
  if (q.tipo === 'multipla' && (!m || Number(m[1]) !== q.certas.length)) e('enunciado deve dizer "(Escolha N)" com o N certo');
  if (q.tipo === 'ordem') q.certas = q.ops.map((_, i) => i);
  return q;
}

// Cada certificação tem sua pasta: dominios/, dominios-en/, simulado/, simulado-en/.
const CERTS = [{ id: 'dev', dir: 'content' }, { id: 'arq', dir: 'content/architect' }];
const arqs = p => { try { return readdirSync(join(raiz, p)).filter(f => f.endsWith('.md')).sort(); } catch { return []; } };
const dominios = [], questoes = [], cenarios = {};
for (const C of CERTS) for (const f of arqs(C.dir + '/dominios')) {
  const md = ler(C.dir + '/dominios/' + f);
  const meta = Object.fromEntries([...md.split('\n# ')[0].matchAll(/^(\w+): *(.+)$/gm)].map(m => [m[1], m[2].trim()]));
  for (const k of ['id', 'nome', 'cor']) if (!meta[k]) erros.push(`${f}: falta ${k}`);
  const brief = (md.match(/\n# Briefing\n([\s\S]*?)\n# /) || [])[1] || '';
  dominios.push({ ...meta, cert: C.id, usa: (meta.usa || '').split(',').map(s => s.trim()).filter(Boolean), briefing: [...brief.matchAll(/^- (.+)$/gm)].map(m => m[1]) });
  for (const b of md.split(/^## /m).slice(1)) questoes.push(questao(b, meta.id));
}

// ---------- simulado: cenários longos, fora das estações ----------
// Sem "dominio:" no topo, o domínio vem do prefixo do ID (arquivos do Architect misturam domínios).
// "cenario:" agrupa questões que dividem um contexto, mostrado acima de cada enunciado.
for (const C of CERTS) for (const f of arqs(C.dir + '/simulado')) {
  const md = ler(C.dir + '/simulado/' + f), fixo = (md.match(/^dominio: *(.+)$/m) || [])[1], cen = (md.match(/^cenario: *(.+)$/m) || [])[1];
  if (fixo && !dominios.some(d => d.id === fixo && d.cert === C.id)) { erros.push(`simulado/${f}: dominio inválido`); continue; }
  if (cen) cenarios[cen] = { cert: C.id, titulo: (md.match(/^titulo: *(.+)$/m) || [])[1], texto: ((md.match(/\n# Contexto\n([\s\S]*?)\n# /) || [])[1] || '').trim() };
  if (cen && (!cenarios[cen].titulo || !cenarios[cen].texto)) erros.push(`simulado/${f}: cenário sem titulo ou # Contexto`);
  for (const b of md.split(/^## /m).slice(1)) {
    const dom = fixo || b.split('\n')[0].trim().split('-')[0];
    if (!dominios.some(d => d.id === dom && d.cert === C.id)) { erros.push(`simulado/${f}: ${b.split('\n')[0]} com domínio de outra prova`); continue; }
    const q = { ...questao(b, dom), sim: true, ...(cen ? { cenario: cen } : {}) }; questoes.push(q);
    if (q.tipo === 'ordem') erros.push(`${q.id}: simulado não usa ordem`);
    if (q.texto.split(' ').length < 25) avisos.push(`${q.id}: cenário de simulado curto (menos de 25 palavras)`);
  }
}

// ---------- inglês: só texto; tipo e gabarito vêm do português ----------
const en = { questoes: {}, briefing: {}, ui: {}, cenarios: {} };
for (const C of CERTS) for (const f of arqs(C.dir + '/dominios')) {
  const dom = (ler(C.dir + '/dominios/' + f).match(/^id: *(.+)$/m) || [])[1];
  let md; try { md = ler(C.dir + '/dominios-en/' + f); } catch { erros.push(`${C.dir}/dominios-en/${f}: arquivo não existe`); continue; }
  en.briefing[dom] = [...md.split(/^# Questions/m)[0].matchAll(/^- (.+)$/gm)].map(m => m[1]);
  const base = dominios.find(d => d.id === dom).briefing;
  if (en.briefing[dom].length !== base.length) erros.push(`dominios-en/${f}: briefing com ${en.briefing[dom].length} itens, esperado ${base.length}`);
  traduzir(md, 'dominios-en/' + f, false);
}
for (const C of CERTS) for (const f of arqs(C.dir + '/simulado-en')) {
  const md = ler(C.dir + '/simulado-en/' + f), cen = (ler(C.dir + '/simulado/' + f).match(/^cenario: *(.+)$/m) || [])[1];
  if (cen) { en.cenarios[cen] = { titulo: (md.match(/^title: *(.+)$/m) || [])[1], texto: ((md.match(/\n# Context\n([\s\S]*?)\n# /) || [])[1] || '').trim() }; if (!en.cenarios[cen].titulo || !en.cenarios[cen].texto) erros.push(`simulado-en/${f}: falta title ou # Context`); }
  traduzir(md, 'simulado-en/' + f, true);
}
function traduzir(md, f, sim) {
  for (const b of md.split(/^## /m).slice(1)) {
    const ls = b.split('\n'), id = ls.shift().trim(), q = questoes.find(x => x.id === id);
    if (!q || !!q.sim !== sim) { erros.push(`${f}: ${id} não existe no arquivo português equivalente`); continue; }
    if (en.questoes[id]) erros.push(`en ${id}: repetida`);
    const r = { texto: [], ops: [], porque: [] }; let cerca = false;
    for (const l of ls) {
      let m; if (l.startsWith('```')) cerca = !cerca;
      if (!cerca && (m = l.match(q.tipo === 'ordem' ? /^(?:\d+\.|-) (.+)$/ : /^- (.+)$/))) r.ops.push(m[1]);
      else if (!cerca && l.startsWith('>')) r.porque.push(l.replace(/^> ?/, ''));
      else r.texto.push(l);
    }
    if (r.ops.length === 1 && r.ops[0] === '=') r.ops = q.ops;
    if (r.ops.length !== q.ops.length) erros.push(`en ${id}: ${r.ops.length} alternativas, esperado ${q.ops.length}`);
    if (new Set(r.ops).size !== r.ops.length) erros.push(`en ${id}: alternativas repetidas`);
    const m = r.texto.join(' ').match(/Choose (\d)/);
    if (q.tipo === 'multipla' && (!m || Number(m[1]) !== q.certas.length)) erros.push(`en ${id}: deve dizer "(Choose ${q.certas.length})"`);
    en.questoes[id] = { texto: r.texto.join('\n').trim(), ops: r.ops, porque: r.porque.join(' ').trim() };
    if (!en.questoes[id].texto || !en.questoes[id].porque) erros.push(`en ${id}: falta enunciado ou explicação`);
  }
}
for (const q of questoes) if (!en.questoes[q.id]) erros.push(`${q.id}: falta tradução em ${q.sim ? 'simulado-en' : 'dominios-en'}`);
for (const l of tabelas(ler('content/idiomas.md'))[0]) en.ui[String(l.pt)] = String(l.en);
for (const f of ['jogo', 'painel', 'metro', 'visual']) for (const m of ler(`src/${f}.js`).matchAll(/\bt\('([^']+)'/g)) if (!en.ui[m[1]]) erros.push(`idiomas.md: falta "${m[1]}" (src/${f}.js)`);

const ids = new Set();
for (const q of questoes) { if (ids.has(q.id)) erros.push(`${q.id}: ID duplicado`); ids.add(q.id); }
// "usa:" reaproveita questões de outra prova na linha; não podem ser do simulado nem repetir.
const usadas = new Set();
for (const d of dominios) for (const id of d.usa) {
  const q = questoes.find(x => x.id === id);
  if (!q || q.sim || q.tipo === 'ordem') erros.push(`${d.id}: usa "${id}", que não existe ou não serve para estação`);
  if (usadas.has(id)) erros.push(`${d.id}: "${id}" reaproveitada em duas linhas`); usadas.add(id);
}
for (const d of dominios) if (!d.cert) erros.push(`${d.id}: sem prova`);

const [versoes, pesos] = tabelas(ler('content/prova.md'));
const bal = Object.fromEntries(tabelas(ler('content/balanceamento.md'))[0].map(l => [l.chave, l.valor]));
for (const v of versoes) {
  if (!CERTS.some(c => c.id === v.cert)) erros.push(`prova.md: versão "${v.id}" sem cert válido`);
  const soma = pesos.reduce((s, p) => s + (+p[v.id] || 0), 0);
  if (Math.abs(soma - 100) > 0.5) erros.push(`prova.md: pesos de "${v.id}" somam ${soma}`);
  for (const p of pesos) {
    if (+p[v.id] && dominios.find(d => d.id === p.dominio)?.cert !== v.cert) erros.push(`prova.md: ${p.dominio} tem peso em "${v.id}", de outra prova`);
    if (v.cert !== 'dev') continue;
    const tem = questoes.filter(q => q.dominio === p.dominio && q.tipo !== 'ordem').length;
    const quer = Math.ceil(p[v.id] * v.questoes / 100);
    if (tem < quer) avisos.push(`simulado "${v.id}": ${p.dominio} tem ${tem} questões e pede até ${quer}`);
  }
}
for (const d of dominios) if (!pesos.some(p => p.dominio === d.id)) erros.push(`prova.md: falta peso de ${d.id}`);
// Guia da prova: cada questão da Architect (própria, do simulado ou reaproveitada por "usa:") ganha o item do guia (q.ts).
const guia = [];
{
  const [itens, porSkill, porQuestao] = tabelas(ler('content/architect/guia.md'));
  for (const i of itens) { i.ts = String(i.ts); if (!dominios.some(d => d.id === i.linha && d.cert === 'arq')) erros.push(`guia.md: linha inexistente em ${i.ts}`); guia.push({ ts: i.ts, linha: i.linha, titulo: i.titulo, title: i.title }); }
  const existe = ts => guia.some(i => i.ts === ts);
  const sk = Object.fromEntries(porSkill.map(l => [l.skill, String(l.ts)]));
  for (const l of [...porSkill, ...porQuestao]) if (!existe(String(l.ts))) erros.push(`guia.md: item ${l.ts} não existe`);
  const arq = new Set(dominios.filter(d => d.cert === 'arq').map(d => d.id));
  for (const q of questoes) if (arq.has(q.dominio)) { if (sk[q.skill]) q.ts = sk[q.skill]; else erros.push(`${q.id}: skill "${q.skill}" sem item em architect/guia.md`); }
  for (const d of dominios.filter(d => d.cert === 'arq')) for (const id of d.usa) {
    const l = porQuestao.find(x => x.questao === id), q = questoes.find(x => x.id === id);
    if (!l) erros.push(`guia.md: falta o item da reaproveitada ${id}`); else if (q) q.ts = String(l.ts);
  }
  for (const i of guia) { const n = questoes.filter(q => q.ts === i.ts && !q.sim).length; if (n < 3) avisos.push(`guia.md: item ${i.ts} tem só ${n} questões de estação`); }
}

// Onde estudar: cursos da Anthropic Academy mostrados no título de cada linha.
const [catalogo, porLinha] = tabelas(ler('content/cursos.md'));
for (const c of catalogo) if (!/^https:\/\/anthropic\.skilljar\.com\/[\w-]+$/.test(c.url)) erros.push(`cursos.md: link fora da Anthropic Academy em ${c.curso}`);
for (const l of porLinha) {
  const d = dominios.find(x => x.id === l.linha);
  if (!d) { erros.push(`cursos.md: linha inexistente "${l.linha}"`); continue; }
  d.cursos = String(l.cursos).split(',').map(x => x.trim()).filter(Boolean).map(id => { const c = catalogo.find(x => x.curso === id); if (!c) erros.push(`cursos.md: curso inexistente "${id}" em ${l.linha}`); return c && { nome: c.nome, url: c.url }; }).filter(Boolean);
}
for (const d of dominios) if (!d.cursos?.length) avisos.push(`cursos.md: linha ${d.id} sem curso`);

const unicas = questoes.filter(q => q.tipo === 'unica');
const maior = unicas.filter(q => q.ops.every((o, i) => i === q.certas[0] || o.length < q.ops[q.certas[0]].length)).length;
const pct = Math.round(100 * maior / unicas.length);
if (pct > 45) avisos.push(`a correta é a mais longa em ${pct}% das questões únicas (ideal: perto de 25%)`);

if (erros.length) { console.error('ERROS:\n- ' + erros.join('\n- ')); process.exit(1); }

const dados = JSON.stringify({ dominios, questoes, versoes, pesos, bal, en, cenarios, guia }).replace(/</g, '\\u003c');
const html = ler('src/modelo.html')
  .replace('/*ESTILO*/', () => ler('src/estilo.css'))
  .replace('/*DADOS*/', () => dados)
  .replace('/*IDIOMA*/', () => ler('src/idioma.js'))
  .replace('/*METRO*/', () => ler('src/metro.js'))
  .replace('/*PAINEL*/', () => ler('src/painel.js'))
  .replace('/*VISUAL*/', () => ler('src/visual.js'))
  .replace('/*JOGO*/', () => ler('src/jogo.js'));
writeFileSync(join(raiz, 'index.html'), html);
const enLong = Math.round(100 * unicas.filter(q => { const o = en.questoes[q.id].ops, c = q.certas[0]; return o.every((x, i) => i === c || x.length < o[c].length); }).length / unicas.length);
if (enLong > 45) avisos.push(`inglês: correta mais longa em ${enLong}%`);
console.log(`Inglês: ${Object.keys(en.questoes).length} questões, correta mais longa: ${enLong}%.`);
console.log(`index.html gerado: ${questoes.length} questões (${questoes.filter(q => q.sim).length} só do simulado), ${dominios.length} domínios. Correta mais longa: ${pct}%.`);
avisos.forEach(a => console.log('AVISO: ' + a));
