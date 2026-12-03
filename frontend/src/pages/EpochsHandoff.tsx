import { Link } from 'react-router-dom';

// Point d'accueil temporaire : le menu des époques sera intégré ici par l'équipe.
export default function EpochsHandoff() {
  return (
    <section className="min-h-screen p-8 text-nuit-white">
      <Link className="text-nuit-cyan" to="/">← Retour au plan du musée</Link>
      <h1>Galerie des époques</h1>
      <p>Cette galerie ouvre bientôt.</p>
    </section>
  );
}
