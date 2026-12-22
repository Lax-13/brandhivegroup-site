// Render navigation into static HTML. Run with --write after changing a link.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const primary = [
  ['buyers', 'Buyers'],
  ['suppliers', 'Suppliers &amp; OEMs'],
  ['capabilities', 'Capabilities'],
  ['about', 'About'],
  ['markets', 'Markets'],
  ['governance', 'Governance'],
  ['contact', 'Corporate Enquiries'],
];
const directory = [['index', 'Home'], ...primary,
  ['leadership', 'Leadership'], ['credentials', 'Credentials'],
  ['partnerships', 'Manufacturer Partnerships'], ['conduct', 'Business Conduct'],
  ['fraud-prevention', 'Fraud Prevention'], ['news', 'Corporate News'], ['privacy', 'Privacy']];

function render(page) {
  const current = slug => page === slug ? ' aria-current="page"' : '';
  const links = (entries, numbered) => entries.map(([slug, label], index) => {
    const number = numbered ? `<span aria-hidden="true">0${index + 1}</span> ` : '';
    return `        <a href="/${slug}.html"${current(slug)}>${number}${label}</a>`;
  }).join('\n');
  const header = `<header class="bh-header${page === 'index' ? ' bh-header-hero' : ''}">
    <div class="bh-bar">
      <a class="bh-home" href="/index.html" aria-label="Brandhive home"${current('index')}>
        <svg width="30" height="30" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <polygon points="18,2 32,10 32,26 18,34 4,26 4,10" fill="#F2EFE7" />
          <circle cx="18" cy="18" r="9.5" stroke="#131313" stroke-width="1.5" />
          <circle cx="18" cy="18" r="4.5" fill="#FF5C35" />
          <circle cx="26" cy="12" r="2.2" fill="#131313" />
        </svg>
        Brandhive
      </a>
      <button class="pill-btn bh-menu" type="button" aria-controls="primary-links" aria-expanded="false" hidden>Menu</button>
      <nav class="bh-links t-label" id="primary-links" aria-label="Primary">
${links(primary, true)}
      </nav>
    </div>
  </header>`;
  const footer = `<footer id="directory" class="bg-[#131313] text-[#f2efe7] bh-rule-top-dark">
    <div class="bh-frame py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
      <div class="space-y-1.5">
        <div class="text-sm font-semibold">Brandhive (Pty) Ltd — South African Trade House</div>
        <div class="t-label !text-[10px] text-white/55">CIPC 2023/600087/07 • CSD MAAA1734887 • BENONI, SOUTH AFRICA</div>
      </div>
      <nav aria-label="Site links" class="bh-directory t-label">
${links(directory, false)}
        <a href="https://www.linkedin.com/company/brandhive-group/">LinkedIn</a>
      </nav>
    </div>
  </footer>`;
  return {header, footer};
}

for (const file of fs.readdirSync(root).filter(name => name.endsWith('.html'))) {
  const path = root + file;
  const html = fs.readFileSync(path, 'utf8');
  const {header,footer} = render(file.slice(0,-5));
  const updated = html
    .replace(/<header class="bh-header[^"]*">[\s\S]*?<\/header>/,header)
    .replace(/<footer id="directory"[^>]*>[\s\S]*?<\/footer>/,footer);
  if (!updated.includes(header) || !updated.includes(footer) || /href=["'][^"']*\/brand\//i.test(updated)) {
    throw new Error(file + ': missing navigation or unexpected Brand OS link');
  }
  if (html === updated) continue;
  if (process.argv.includes('--write')) fs.writeFileSync(path, updated);
  else throw new Error(file + ': run node scripts/navigation.mjs --write');
}
