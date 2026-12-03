import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout';
import APropos from './pages/APropos';
import Confidentialite from './pages/Confidentialite';
import Home from './pages/Home';
import MentionsLegales from './pages/MentionsLegales';
import MiniJeu from '../jeux';

// Une ligne par page : ajoute ta route ici.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'jeux', element: <MiniJeu /> },
      { path: 'a-propos', element: <APropos /> },
      { path: 'mentions-legales', element: <MentionsLegales /> },
      { path: 'confidentialite', element: <Confidentialite /> },
    ],
  },
]);
