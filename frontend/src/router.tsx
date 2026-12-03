import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout';
import APropos from './pages/infos/APropos';
import Confidentialite from './pages/infos/Confidentialite';
import EpochsHandoff from './pages/EpochsHandoff';
import Home from './pages/Home';
import MentionsLegales from './pages/infos/MentionsLegales';

// Une ligne par page : ajoute ta route ici.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'epoques', element: <EpochsHandoff /> },
      { path: 'a-propos', element: <APropos /> },
      { path: 'mentions-legales', element: <MentionsLegales /> },
      { path: 'confidentialite', element: <Confidentialite /> },
    ],
  },
]);
