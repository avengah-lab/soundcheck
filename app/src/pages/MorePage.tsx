import { Link } from 'react-router-dom';
import { navGroups } from '../components/Layout';
import { PageHead } from '../components/ui';

const onMobileBar = ['/', '/library', '/console', '/saved'];

export function MorePage() {
  const items = [...navGroups.flatMap((g) => g.items).filter((i) => !onMobileBar.includes(i.to)), { to: '/install', icon: '⇣', label: 'Install on Your Phone' }, { to: '/coverage', icon: '☑', label: 'Content Coverage & Verification' }];
  return (
    <>
      <PageHead title="More" desc="Tools and show preparation." />
      <div className="list mt">
        {items.map((i) => (
          <Link key={i.to} to={i.to} className="item"><span className="nicon" aria-hidden="true">{i.icon}</span><span className="grow">{i.label}</span><span className="right">›</span></Link>
        ))}
      </div>
    </>
  );
}
