import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Dashboard({ title = 'Dashboard', children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar
          pageTitle={title}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
