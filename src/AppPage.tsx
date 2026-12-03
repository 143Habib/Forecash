import { Shell, type Tab } from './screens/Shell';
import { Toaster } from './components/Toast';
import { CommandPalette } from './components/CommandPalette';
import './app.css';
import './live.css';

/** Everything behind "Open the app". It is its own download, so the landing page stays light. */
export function AppPage({ tab }: { tab: Tab }) {
  return <><Shell tab={tab} /><Toaster /><CommandPalette /></>;
}
