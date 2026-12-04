import { contributors } from '../contributors';

const portraitSlots = [
  { x: 370, y: 274 },
  { x: 973, y: 274 },
  { x: 1576, y: 274 },
  { x: 2179, y: 274 },
  { x: 370, y: 782 },
  { x: 973, y: 782 },
  { x: 1576, y: 782 },
  { x: 2179, y: 782 },
] as const;

export default function SecretPage() {
  return (
    <section className="relative flex min-h-0 flex-1 items-stretch justify-center overflow-hidden bg-[#5b311e]" aria-label="Galerie secrète des contributeurs">
      <svg
        className="absolute inset-0 hidden h-full w-full lg:block"
        viewBox="0 0 2816 1536"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Huit portraits dans la galerie secrète"
      >
        <image href="/Bug/SecretRoom.jpeg" width="2816" height="1536" />
        {contributors.map(({ login, avatar }, index) => {
          const { x, y } = portraitSlots[index];
          return (
            <a key={login} href={`https://github.com/${login}`} target="_blank" rel="noopener noreferrer" aria-label={`Profil GitHub de ${login}`}>
              <title>{login}</title>
              <image href={avatar} x={x} y={y} width="256" height="340" preserveAspectRatio="xMidYMid slice" />
              <rect x={x} y={y + 296} width="256" height="44" fill="#110d0b" fillOpacity="0.85" />
              <text x={x + 128} y={y + 326} textAnchor="middle" fill="#fff1a1" fontSize="25" fontFamily="sans-serif" fontWeight="bold">{login}</text>
            </a>
          );
        })}
      </svg>

      <div aria-hidden="true" className="absolute inset-0 bg-[url('/Bug/SecretRoom.jpeg')] bg-cover bg-center opacity-45 lg:hidden" />
      <div className="relative grid w-full max-w-xl grid-cols-2 grid-rows-4 gap-3 p-4 sm:gap-4 sm:p-6 landscape:grid-cols-4 landscape:grid-rows-2 lg:hidden">
        {contributors.map(({ login, avatar }) => (
          <a
            key={login}
            href={`https://github.com/${login}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Profil GitHub de ${login}`}
            className="relative min-h-0 overflow-hidden border-4 border-amber-700 bg-[#110d0b] shadow-[inset_0_0_0_3px_#f6ba65,0_8px_15px_#1b100d] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-nuit-cream"
          >
            <img src={avatar} alt="" className="absolute inset-0 block h-full w-full object-cover" />
            <span className="absolute inset-x-0 bottom-0 overflow-hidden bg-[#110d0b]/85 px-1 py-1 text-center font-display text-xs font-bold text-nuit-cream text-ellipsis whitespace-nowrap">{login}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
