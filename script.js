const el = (id) => document.getElementById(id);

// Lys og mørk modus. Følger enheten til den besøkende velger selv.
const morkEnhet = matchMedia('(prefers-color-scheme: dark)');
const erMork = () => (document.documentElement.dataset.modus || (morkEnhet.matches ? 'mork' : 'lys')) === 'mork';

function visModusnavn() {
  const navn = erMork() ? 'Bytt til lys modus' : 'Bytt til mørk modus';
  el('tema').title = navn;
  el('tema').setAttribute('aria-label', navn);
}

el('tema').addEventListener('click', () => {
  const modus = erMork() ? 'lys' : 'mork';
  document.documentElement.dataset.modus = modus;
  try { localStorage.setItem('forside-modus', modus); } catch {}
  visModusnavn();
});
morkEnhet.addEventListener('change', visModusnavn);
visModusnavn();

// Teller opp til mål, saktere og saktere. Tallet i HTML-en står hvis hentingen feiler.
function tellOpp(id, fra, mal) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) fra = mal;
  el(id).textContent = Math.min(fra, mal);
  if (fra < mal) setTimeout(tellOpp, 100 * fra / mal, id, fra + 1, mal);
}

// Antall spill er antall linjer i list.csv, uten overskriften.
async function hentSpill() {
  const svar = await fetch(el('antall_spill').href);
  if (!svar.ok) throw new Error(`list.csv svarte ${svar.status}`);
  const antall = (await svar.text()).split('\n').filter((l) => l.trim()).length - 1;
  tellOpp('antall_spill', Math.max(0, antall - 30), antall);
}

// Antall løste oppgaver på LeetCode
async function hentLeetCode() {
  const svar = await fetch('https://leetcode-stats-api.herokuapp.com/tobiasmelbo');
  if (!svar.ok) throw new Error(`LeetCode svarte ${svar.status}`);
  const { totalSolved } = await svar.json();
  if (totalSolved > 0) tellOpp('leet_total', Number(el('leet_total').textContent), totalSolved);
}

hentSpill().catch((feil) => console.log('Feil ved henting av spilldata.', feil));
hentLeetCode().catch((feil) => console.log('Feil ved henting av LeetCode-data.', feil));
