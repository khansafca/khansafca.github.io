import './fonts';
import './styles.css';
import { mount } from './mount';
import { Home } from './pages/Home';

if (import.meta.env.DEV) {
  // The layout editor. This whole branch is removed from the production build.
  addEventListener('hashchange', () => location.reload());
  if (location.hash === '#edit') import('./editor/Editor').then(({ Editor }) => mount(<Editor />));
  else mount(<Home />);
} else {
  mount(<Home />);
}
