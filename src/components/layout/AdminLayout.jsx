import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  BookOpen,
  Layers,
  HelpCircle,
  FolderOpen,
  Book,
  FileText,
  LogOut,
  Menu,
  ShieldCheck,
  ArrowLeftRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../common/Common';

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    { name: 'Boshqaruv paneli', icon: LayoutDashboard, path: '/admin', exact: true },
    { name: 'Kurslar', icon: BookOpen, path: '/admin/courses' },
    { name: 'Modullar / Mavzular', icon: Layers, path: '/admin/content' },
    { name: 'Materiallar', icon: FolderOpen, path: '/admin/materials' },
    { name: 'Test savollari', icon: HelpCircle, path: '/admin/tests' },
    { name: 'Test natijalari', icon: ClipboardCheck, path: '/admin/results' },
    { name: 'Foydalanuvchilar', icon: Users, path: '/admin/users' },
    { name: 'Glossariy', icon: Book, path: '/admin/glossary' },
    { name: 'Adabiyotlar', icon: FileText, path: '/admin/references' },
  ];

  const isActive = (item) =>
    item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/20 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-30 h-screen w-64 border-r border-slate-200/50 bg-white/70 backdrop-blur-xl transition-transform lg:translate-x-0 outline-none flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-20 items-center px-6 border-b border-slate-200/40">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-800 block leading-none">
                EduMath
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">
                Admin panel
              </span>
            </div>
          </Link>
        </div>

        <nav className="flex flex-col gap-1 px-4 py-6 flex-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => isOpen && toggleSidebar()}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all',
                isActive(item)
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : 'text-slate-500 hover:bg-white/60 hover:text-slate-900'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.name}
            </Link>
          ))}

          <div className="mt-auto pt-4 border-t border-slate-200/50 flex flex-col gap-1">
            <Link
              to="/dashboard"
              onClick={() => isOpen && toggleSidebar()}
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-600 transition-all hover:bg-indigo-50 hover:text-indigo-700"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Talaba ko‘rinishi
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-rose-500 transition-all hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Chiqish
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
};

const AdminNavbar = ({ toggleSidebar, user }) => (
  <header className="sticky top-0 z-10 h-20 px-4 lg:px-8 flex items-center justify-between bg-white/40 backdrop-blur-md border-b border-slate-200/50 shrink-0">
    <button
      className="rounded-xl p-2.5 hover:bg-white/60 border border-transparent hover:border-slate-200 transition-all lg:hidden"
      onClick={toggleSidebar}
    >
      <Menu className="h-6 w-6 text-slate-700" />
    </button>

    <div className="hidden lg:flex items-center gap-2 rounded-full bg-indigo-50 border border-indigo-100 px-3.5 py-1.5">
      <ShieldCheck className="h-4 w-4 text-indigo-600" />
      <span className="text-xs font-bold text-indigo-700 tracking-wide">Boshqaruv rejimi</span>
    </div>

    <div className="ml-auto flex items-center gap-4">
      <div className="text-right hidden sm:block">
        <p className="text-sm font-bold text-slate-800">{user?.full_name || user?.email}</p>
        <p className="text-[10px] uppercase tracking-widest font-bold text-indigo-600">Administrator</p>
      </div>
      <div className="w-10 h-10 rounded-full bg-indigo-600 border-2 border-white flex items-center justify-center font-bold text-white shadow-sm">
        {(user?.full_name || user?.email || 'A').charAt(0).toUpperCase()}
      </div>
    </div>
  </header>
);

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen relative bg-slate-50 overflow-x-hidden">
      <div className="fixed inset-0 bg-gradient-to-tr from-indigo-100/40 via-white to-sky-100/40 -z-10 pointer-events-none"></div>
      <AdminSidebar isOpen={isSidebarOpen} toggleSidebar={() => setIsSidebarOpen((p) => !p)} />
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <AdminNavbar toggleSidebar={() => setIsSidebarOpen((p) => !p)} user={user} />
        <main className="p-4 lg:p-8 flex-1">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
