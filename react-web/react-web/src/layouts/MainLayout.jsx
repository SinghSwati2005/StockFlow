
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  Bell,
  Menu,
  X,
  Search,
  LogOut,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Products', path: '/products', icon: Package },
  { name: 'Categories', path: '/categories', icon: Tags },
  { name: 'Inventory', path: '/inventory', icon: Warehouse }
];

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const currentPage =
    navigation.find((item) => item.path === location.pathname)?.name ||
    'Workspace';

  const SidebarContent = ({ mobile = false }) => (
    <>
      {/* Brand */}
      <div className="h-24 px-6 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#C4E77A] flex items-center justify-center text-[#202820] font-black text-2xl">
            S
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              StockFlow
            </h1>
            <p className="text-[10px] uppercase tracking-[2px] text-[#A6B09F] mt-1">
              Inventory Studio
            </p>
          </div>
        </div>

        {mobile && (
          <button
            onClick={() => setMenuOpen(false)}
            className="text-white/70 hover:text-white"
            aria-label="Close navigation"
          >
            <X size={22} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="px-5 py-9">
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#879286] mb-5 px-3">
          Workspace
        </p>

        <nav className="space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#C4E77A] text-[#202820] shadow-lg shadow-black/10'
                    : 'text-[#B6C0B2] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon size={19} strokeWidth={2} />
                    {name}
                  </span>

                  {isActive && <ChevronRight size={17} />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom section */}
      <div className="mt-auto p-5">
        <div className="rounded-2xl bg-[#303C30] border border-white/10 p-4">
          <div className="flex items-center gap-2 text-[#C4E77A] mb-3">
            <Sparkles size={16} />
            <span className="text-xs font-semibold">Inventory Studio</span>
          </div>

          <p className="text-xs leading-5 text-[#C0C9BA]">
            Your business operations, organized in one place.
          </p>

          <NavLink
            to="/login"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 text-xs text-[#C4E77A] mt-5 font-semibold hover:text-white transition"
          >
            <LogOut size={15} />
            Back to Login
          </NavLink>
        </div>

        <p className="text-[10px] text-[#758174] text-center mt-6 tracking-wide">
          STOCKFLOW © 2026
        </p>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F6F6F0] flex">

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-[#202820] flex-col fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 bg-black/50 backdrop-blur-sm w-full"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
          />

          <aside className="relative w-72 max-w-[85vw] h-full bg-[#202820] flex flex-col shadow-2xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 md:ml-64 min-w-0">

        {/* Header */}
        <header className="h-19 bg-[#F6F6F0]/95 backdrop-blur-md border-b border-[#E6E8DE] flex items-center justify-between px-5 md:px-9 sticky top-0 z-20">

          <div className="flex items-center gap-4">
            <button
              className="md:hidden text-[#303C30] p-2 rounded-xl hover:bg-[#E9EDDF]"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[2px] text-[#879286] font-semibold">
                StockFlow / Workspace
              </p>

              <h2 className="text-lg font-bold text-[#263226] mt-0.5">
                {currentPage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">

            <div className="hidden lg:flex items-center gap-2 bg-white border border-[#E7E9DF] rounded-full px-4 py-2.5 text-xs text-[#879286]">
              <Search size={15} />
              <span>Inventory Workspace</span>
            </div>

            <button
              className="relative w-10 h-10 rounded-full border border-[#E5E8DD] bg-white flex items-center justify-center text-[#52604E] hover:bg-[#EDF1E5] transition"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#B9DB6E] rounded-full border-2 border-white" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-[#DDE9C8] text-[#34452C] flex items-center justify-center font-bold text-sm border border-[#CFDDB8]">
                A
              </div>

              <div className="hidden sm:block">
                <p className="text-xs font-bold text-[#293629]">
                  Administrator
                </p>
                <p className="text-[10px] text-[#899385]">
                  Workspace Account
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 md:p-9 lg:p-10 max-w-[1600px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
