// Bacheca delle squadre: un commento per squadra in una sola issue (skill squadra).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const REPO = 'ecologicaleaving/maestroweb';
const ISSUE = '4950';
const MAX_RIGHE = 12;
const MAX_CARATTERI = 1800;
const [cosa, squadra] = process.argv.slice(2);
const gh = (args, input) =>
  execFileSync('gh', ['api', ...args], { input, encoding: 'utf8', maxBuffer: 1e7 });
const esci = (testo) => {
  console.error(testo);
  process.exit(1);
};
const commenti = () =>
  gh(['--paginate', `repos/${REPO}/issues/${ISSUE}/comments?per_page=100`, '--jq', '.[] | {id, updated_at, body} | @json'])
    .split('\n').filter(Boolean).map((r) => JSON.parse(r))
    .map((c) => ({ ...c, nome: /^<!-- squadra:([\w-]+) -->/.exec(c.body)?.[1] }))
    .filter((c) => c.nome);

if (cosa === 'leggi') {
  for (const c of commenti()) {
    const ora = new Date(c.updated_at).toLocaleString('it-IT', { timeZone: 'Europe/Rome', dateStyle: 'short', timeStyle: 'short' });
    console.log(`\n${c.nome} (${ora})\n${c.body.split('\n').slice(2).join('\n')}`);
  }
} else if (cosa === 'scrivi') {
  if (!/^[\w-]+$/.test(squadra ?? '')) esci('uso: bacheca.mjs scrivi <squadra> < tabella');
  const testo = readFileSync(0, 'utf8').replace(/\r/g, '').trim();
  if (!testo.startsWith('|')) esci('serve una tabella: | Lavoro | % | Stato | Serve |');
  if (testo.split('\n').length > MAX_RIGHE || testo.length > MAX_CARATTERI)
    esci(`troppo lunga: massimo ${MAX_RIGHE} righe e ${MAX_CARATTERI} caratteri`);
  const corpo = JSON.stringify({ body: `<!-- squadra:${squadra} -->\n### ${squadra}\n${testo}` });
  const mio = commenti().find((c) => c.nome === squadra);
  const url = mio ? `repos/${REPO}/issues/comments/${mio.id}` : `repos/${REPO}/issues/${ISSUE}/comments`;
  gh(['-X', mio ? 'PATCH' : 'POST', url, '--input', '-'], corpo);
  console.log(mio ? 'aggiornata' : 'creata');
} else esci('uso: bacheca.mjs leggi | scrivi <squadra>');
