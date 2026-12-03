import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/Layout';
import APropos from './pages/infos/APropos';
import Confidentialite from './pages/infos/Confidentialite';
import EpochsHandoff from './pages/EpochsHandoff';
import Home from './pages/Home';
import MentionsLegales from './pages/infos/MentionsLegales';
import BugMotDefile from './pages/BugSlidingWord';
import HiddenInput from './pages/BugHiddenInput';
import AnomalieMot from './pages/BugSlidingWord';
import DraggableShakingImage from './pages/BugDraggableImage';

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
      {path: 'BugMotDefile', element: <BugMotDefile />},
      {path: 'HiddenInput', element: <HiddenInput></HiddenInput>},
      {path: 'DraggableShakingImage', element: <DraggableShakingImage src="" alt=""></DraggableShakingImage>},
    ],
  },
]);
