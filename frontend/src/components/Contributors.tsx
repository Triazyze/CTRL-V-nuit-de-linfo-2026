import { useEffect, useState } from 'react';
import { legalInfo } from '../legal-info';
import { infoLinkClass } from './InfoPage';

type Contributor = { login: string; html_url: string; avatar_url: string; type: string };

const CACHE_KEY = 'github-contributors';

// Liste des contributeurs du dépôt GitHub (le dépôt doit être public pour que l'API réponde).
export default function Contributors() {
  const [contributors, setContributors] = useState<Contributor[]>([]);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        setContributors(JSON.parse(cached) as Contributor[]);
        return;
      }
    } catch {
      // stockage indisponible : on interroge l'API
    }

    fetch(`https://api.github.com/repos/${legalInfo.repo}/contributors?per_page=100`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Contributor[]) => {
        const users = data.filter((contributor) => contributor.type === 'User');
        setContributors(users);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify(users));
        } catch {
          // ignoré
        }
      })
      .catch(() => {
        // pas de réseau ou limite de l'API atteinte : on n'affiche rien
      });
  }, []);

  if (contributors.length === 0) return null;

  return (
    <section className="pt-4">
      <h3 className="m-0 mb-4 font-display text-lg font-bold text-nuit-cream">Contributeurs</h3>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {contributors.map((contributor) => (
          <li key={contributor.login} className="rounded-full border border-nuit-cyan/40 bg-nuit-blue/25 px-3 py-2">
            <a className={`flex items-center gap-2 ${infoLinkClass}`} href={contributor.html_url} target="_blank" rel="noreferrer">
              <img
                src={contributor.avatar_url}
                alt={`Photo de profil de ${contributor.login}`}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full border border-nuit-cream/60"
              />
              {contributor.login}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
