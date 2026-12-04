import { infoLinkClass } from './InfoPage';

const contributors = [
  'Aldebaran1409',
  'Cubiks68',
  'Julien68480',
  'Nitsugi',
  'Shuguns',
  'Unixode',
  'Yansuwu-hub',
  'Triazyze',
];

export default function Contributors() {
  return (
    <section className="pt-4">
      <h3 className="m-0 mb-4 font-display text-lg font-bold text-nuit-cream">Contributeurs</h3>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:gap-3">
        {contributors.map((login) => (
          <li key={login} className="rounded-lg border border-nuit-cyan/40 bg-nuit-blue/25 px-3 py-1 font-display text-xs font-semibold sm:text-sm">
            <a className={`flex min-h-8 items-center justify-between gap-2 ${infoLinkClass}`} href={`https://github.com/${login}`} target="_blank" rel="noopener noreferrer" aria-label={`Profil GitHub de ${login}`}>
              @{login}<span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
