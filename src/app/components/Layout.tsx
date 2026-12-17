import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { AudioPlayer } from './AudioPlayer';

export function Layout() {
  return (
    <div className="flex h-screen bg-[#0a0a12] overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto pb-24">
        <Outlet />
      </main>
      <AudioPlayer />
      <style>{`
        @keyframes waveBar {
          from { transform: scaleY(0.3); }
          to { transform: scaleY(1); }
        }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2a2a40; border-radius: 2px; }
        ::-webkit-scrollbar-thumb:hover { background: #3a3a60; }
      `}</style>
    </div>
  );
}
