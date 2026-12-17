import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Create from './pages/Create';
import VoiceStudio from './pages/VoiceStudio';
import ProductionStudio from './pages/ProductionStudio';
import Library from './pages/Library';
import Trending from './pages/Trending';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'create', Component: Create },
      { path: 'voice', Component: VoiceStudio },
      { path: 'production', Component: ProductionStudio },
      { path: 'library', Component: Library },
      { path: 'trending', Component: Trending },
    ],
  },
]);
