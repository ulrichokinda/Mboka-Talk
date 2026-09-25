import { NavLink } from 'react-router-dom';
import { BookOpen, BookOpenText, Home, Layers, Repeat, Settings } from 'lucide-react';
import { store, useMboka } from '../lib/store';
import { t } from '../lib/i18n';

// Libellés traduits à l'appel (fiche §8.1) — la langue peut changer en Réglages.
const items: { to: string; labelKey: string; icon: typeof Home; badge?: boolean }[] = [
  { to: '/', labelKey: 'nav.home', icon: Home },
  { to: '/review', labelKey: 'nav.review', icon: Repeat, badge: true },
  { to: '/grammar', labelKey: 'nav.grammar', icon: BookOpen },
  { to: '/stories', labelKey: 'nav.stories', icon: BookOpenText },
  { to: '/packs', labelKey: 'nav.packs', icon: Layers },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export default function BottomNav() {
  useMboka();
  const due = store.dueCards().length;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-200 bg-sand-50/95 backdrop-blur">
      <div className="mx-auto grid max-w-md grid-cols-6">
        {items.map(({ to, labelKey, icon: Icon, badge }) => {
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
              {t(labelKey)}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
