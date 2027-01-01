import { InstallPanel } from '../components/InstallPanel';
import { PageHead } from '../components/ui';
import { isStandalone } from '../lib/install';

export function InstallPage() {
  return (
    <>
      <PageHead title="Install on Your Phone" desc="Use SoundCheck like an app, offline." />
      {isStandalone() ? <div className="empty">SoundCheck is already installed and running from your home screen.</div> : <InstallPanel />}
    </>
  );
}
