import { Outlet } from 'react-router-dom';
import { Topbar } from './Topbar';
import { WorkspaceNav } from './WorkspaceNav';

export function WorkspaceLayout() {
  return <div className="workspace"><WorkspaceNav /><div className="work-area"><Topbar /><main id="main" tabIndex={-1}><Outlet /></main></div></div>;
}
