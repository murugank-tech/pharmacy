import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout({ title, children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Topbar title={title} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
