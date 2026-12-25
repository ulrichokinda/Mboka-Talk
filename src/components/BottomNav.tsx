import { NavLink } from 'react-router-dom';
import { BookOpen, BookOpenText, Compass, Ear, Home, Layers, Repeat, Settings } from 'lucide-react';
import { store, useMboka } from '../lib/store';
import { t } from '../lib/i18n';

// Libellés traduits à l'appel (fiche §8.1) — la langue peut changer en Réglages.
const items: { to: string; labelKey: string; icon: typeof Home; badge?: boolean }[] = [
  { to: '/', labelKey: 'nav.home', icon: Home },
  { to: '/parcours', labelKey: 'nav.path', icon: Compass },
  { to: '/sounds', labelKey: 'nav.sounds', icon: Ear },
  { to: '/review', labelKey: 'nav.review', icon: Repeat, badge: true },
  { to: '/grammar', labelKey: 'nav.grammar', icon: BookOpen },
  { to: '/stories', labelKey: 'nav.stories', icon: BookOpenText },
  { to: '/packs', labelKey: 'nav.packs', icon: Layers },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
];

export default function BottomNav() {
  useMboka();
  const due = store.dueCards().length;

  // iPhone : la barre gestuelle occupe le bas de l'écran. Sans cette marge, les
  // libellés sont à moitié cachés. La variable vaut 0 sur Android et sur
  // ordinateur. La coquille (App.tsx) réserve la MÊME valeur en plus de son
  // propre rembourrage, sinon le dernier élément d'un écran finit sous la nav.
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 border-t border-sand-200/80 bg-sand/95 backdrop-blur-md"
      style={{ paddingBottom: 'var(--mboka-safe-bottom)' }}
    >
      <div className="mx-auto grid max-w-md grid-cols-8">
        {items.map(({ to, labelKey, icon: Icon, badge }) => {
          const showBadge = badge && due > 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative flex flex-col items-center gap-1 pb-2.5 pt-2 text-[9px] font-semibold transition ${
                  isActive ? 'text-brand-800' : 'text-stone-400 hover:text-stone-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute top-0 h-0.5 w-8 rounded-full transition-opacity ${
                      isActive ? 'bg-brand-600 opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span className="relative">
                    <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
                    {showBadge && (
                      <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                        {due > 9 ? '9+' : due}
                      </span>
                    )}
                  </span>
                  {t(labelKey)}
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
