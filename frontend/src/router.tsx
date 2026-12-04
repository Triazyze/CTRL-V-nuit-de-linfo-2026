import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout';
import APropos from './pages/infos/APropos';
import Confidentialite from './pages/infos/Confidentialite';
import Home from './pages/Home';

import Salle2026 from './pages/2026-2031';
import Salle2031 from './pages/2031-2036';
import Salle2036 from './pages/2036-2041';
import Salle2041 from './pages/2041-2046';
import SecretPage from './pages/SecretPage';
import MentionsLegales from './pages/infos/MentionsLegales';
import MiniJeu from './components/game-laser';


// Une ligne par page : ajoute ta route ici.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'a-propos', element: <APropos /> },
      { path: 'mentions-legales', element: <MentionsLegales /> },
      { path: 'confidentialite', element: <Confidentialite /> },
      { path: 'jeux', element: <MiniJeu /> },
      // Les 4 salles du musée (l'ordre de visite est dans musee/salles.ts)
      { path: '2026-2031', element: <Salle2026 /> },
      { path: '2031-2036', element: <Salle2031 /> },
      { path: '2036-2041', element: <Salle2036 /> },
      { path: '2041-2046', element: <Salle2041 /> },
      // Secret page
      { path: 'SecretPage', element: <SecretPage /> },
    ],
  },
]);
