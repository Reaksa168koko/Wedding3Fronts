import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { 
  MdDashboard, 
  MdEvent, 
  MdPeople, 
  MdAccountBalanceWallet 
} from 'react-icons/md';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: MdDashboard, roles: ['admin'] },
    { path: '/event', label: 'Event', icon: MdEvent, roles: ['admin'] },
    { path: '/guest', label: 'Guest', icon: MdPeople, roles: ['admin'] },
    { path: '/transaction', label: 'Transaction', icon: MdAccountBalanceWallet, roles: ['admin'] },
  ];

  const isActive = (path) => location.pathname === path;

  // Filter menu by role
  const filteredMenu = menuItems.filter(item =>
    item.roles.includes(user?.role)
  );

  return (
    <div className="min-h-screen w-64 bg-slate-900 text-white flex flex-col shadow-2xl">
      
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          WeddingPlanner
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4">
        <ul className="space-y-2">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                    ${active 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white hover:translate-x-1'
                    }
                  `}
                >
                  <Icon 
                    size={22}
                    className={`transition-transform duration-200 ${active ? 'scale-110' : 'group-hover:scale-110'}`}
                  />
                  <span className="font-medium">{item.label}</span>

                  {active && (
                    <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-xl p-4">
          <p className="text-xs text-slate-500 mb-1">Logged in as</p>
          <p className="text-sm font-semibold text-slate-300">
            {user?.name || "User"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Role: {user?.role}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;