import { NavLink } from 'react-router-dom';
import { Home, Layers, LineChart, Repeat, Settings } from 'lucide-react';
import { store, useMboka } from '../lib/store';

const items = [
  { to: '/', label: 'Accueil', icon: Home },
  { to: '/review', label: 'Réviser', icon: Repeat, badge: true },
  { to: '/progress', label: 'Progrès', icon: LineChart },
  { to: '/packs', label: 'Packs', icon: Layers },
  { to: '/settings', label: 'Réglages', icon: Settings },
];

export default function BottomNav() {
  useMboka();
  const due = store.dueCards().length;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-200 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map(({ to, label, icon: Icon, badge }) => {
          const showBadge = badge && due > 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium transition ${
                  isActive ? 'text-brand-700' : 'text-stone-400 hover:text-stone-600'
                }`
              }
            >
              <span className="relative">
                <Icon size={22} strokeWidth={2.2} />
                {showBadge && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[9px] font-bold text-white">
                    {due > 9 ? '9+' : due}
                  </span>
                )}
              </span>
              {label}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
