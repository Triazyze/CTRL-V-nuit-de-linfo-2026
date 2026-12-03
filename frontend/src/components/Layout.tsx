import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-nuit-cream/30 bg-nuit-night/50 px-4 py-5 text-center font-sans text-sm backdrop-blur-sm">
        <nav aria-label="Informations du site" className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <Link className="text-nuit-cyan hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/a-propos">
            À propos
          </Link>
          <Link className="text-nuit-cyan hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/confidentialite">
            Confidentialité
          </Link>
          <Link className="text-nuit-cyan hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/mentions-legales">
            Mentions légales
          </Link>
        </nav>
      </footer>
    </div>
  );
}
