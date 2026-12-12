import { Link, useLocation } from 'react-router-dom';
import { Utensils, Zap, Ticket, User } from 'lucide-react';
import { cn } from '../../utils/cn';

interface NavItem {
  path: string;
  label: string;
  icon: typeof Utensils;
  badge?: string;
}

const navItems: NavItem[] = [
  { path: '/', label: 'Food', icon: Utensils },
  { path: '/instamart', label: 'Instamart', icon: Zap, badge: '10M' },
  { path: '/dineout', label: 'Dineout', icon: Utensils },
  { path: '/scenes', label: 'Scenes', icon: Ticket },
  { path: '/profile', label: 'Account', icon: User },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-fixed bg-white border-t border-slate-200 safe-bottom lg:hidden shadow-lg"
      aria-label="Main navigation"
    >
      <div className="grid grid-cols-5">
        {navItems.map(({ path, label, icon: Icon, badge }) => {
          const isActive = location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 px-1 py-2.5 transition-colors relative',
                isActive
                  ? 'text-orange-500 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <div className="relative">
                <Icon className={cn('w-5 h-5', isActive ? 'text-orange-500 stroke-[2.5]' : 'text-slate-400')} aria-hidden="true" />
                {badge && (
                  <span className="absolute -top-1.5 -right-3 bg-emerald-500 text-white text-[8px] font-black px-1 rounded-full uppercase">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
