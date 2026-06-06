import { NavLink } from 'react-router-dom'
import { Calendar, Clock, ClipboardList } from 'lucide-react'

const navItems = [
  { to: '/meetings', label: '\u4f1a\u8bae\u7ba1\u7406', icon: Calendar },
  { to: '/schedule', label: '\u6392\u73ed\u603b\u89c8', icon: Clock },
  { to: '/records', label: '\u4f1a\u540e\u8bb0\u5f55', icon: ClipboardList },
]

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col bg-slate-900 border-r border-slate-800">
        <div className="flex h-16 items-center gap-3 px-6 border-b border-slate-800">
          <Calendar className="h-6 w-6 text-accent-500" />
          <span className="text-xl font-bold text-slate-100">\u4f1a\u8bae\u6392\u73ed</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-l-2 border-accent-500 bg-slate-800/60 text-accent-500'
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="ml-64 flex-1 min-h-screen bg-slate-950">
        {children}
      </main>
    </div>
  )
}
