import { Clock, Grid, Home, Plus, User } from 'lucide-react';
import { motion } from 'motion/react';
import { NavLink, useLocation } from 'react-router-dom';

const tabs = [
  { to: '/', label: '홈', icon: Home, end: true },
  { to: '/activity', label: '활동', icon: Clock, end: false },
  { to: '/store', label: '스토어', icon: Grid, end: false },
  { to: '/profile', label: '마이', icon: User, end: false },
] as const;

export function BottomNav() {
  const location = useLocation();

  const activeIndex = tabs.findIndex((tab) =>
    tab.end ? location.pathname === tab.to : location.pathname.startsWith(tab.to)
  );

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white/80 backdrop-blur-xl"
      style={{ paddingBottom: 'var(--sab)' }}
      aria-label="Main navigation"
      data-test-id="bottom-nav"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between px-8 py-3">
        {tabs.slice(0, 2).map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center ${isActive ? 'text-primary' : 'text-muted-foreground'}`
            }
            data-test-id={`nav-${tab.label}`}
          >
            {({ isActive }) => (
              <>
                <tab.icon size={22} />
                <span className="mt-1 text-[10px] font-bold">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-indicator"
                    className="absolute -bottom-3 h-[3px] w-5 rounded-full bg-button-primary"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* Center floating action button */}
        <div className="relative -top-8">
          <NavLink
            to="/new-task"
            className="flex items-center justify-center rounded-[2rem] border-4 border-white bg-foreground p-4 text-white shadow-soft-sm transition-transform active:scale-90"
            data-test-id="nav-new-task"
          >
            <Plus size={24} />
          </NavLink>
        </div>

        {tabs.slice(2).map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center ${isActive ? 'text-primary' : 'text-muted-foreground'}`
            }
            data-test-id={`nav-${tab.label}`}
          >
            {({ isActive }) => (
              <>
                <tab.icon size={22} />
                <span className="mt-1 text-[10px] font-bold">{tab.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="bottom-nav-indicator"
                    className="absolute -bottom-3 h-[3px] w-5 rounded-full bg-button-primary"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
