import React from 'react';
import { ViewState } from '../types';
import { Home, Search, ScanLine, User, Settings, CreditCard, Leaf, Sprout, Stethoscope, SunDim, CalendarHeart } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, setView, children }) => {
  const navItems = [
    { id: ViewState.HOME, label: 'Trang chủ', icon: Home },
    { id: ViewState.DOCTOR, label: 'Bác sĩ cây', icon: Stethoscope },
    { id: ViewState.SCAN, label: 'Quét', icon: ScanLine, isPrimary: true },
    { id: ViewState.CARE, label: 'Chăm sóc', icon: CalendarHeart },
    { id: ViewState.EXPLORE, label: 'Khám phá', icon: Search },
  ];

  if (currentView === ViewState.AUTH) {
      return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row text-slate-900 font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 h-screen sticky top-0 z-50">
        <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={() => setView(ViewState.HOME)}>
          <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-emerald-500 rounded-xl flex items-center justify-center text-white shadow-md">
            <Leaf size={24} />
          </div>
          <div>
            <span className="text-2xl font-bold bg-gradient-to-r from-primary-700 to-primary-500 bg-clip-text text-transparent block leading-none">
                BioLens
            </span>
            <span className="text-xs text-slate-400 font-medium tracking-wider">AI GARDEN</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Menu</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-200 font-medium group ${
                currentView === item.id || (item.id === ViewState.CARE && (currentView === ViewState.JOURNEY || currentView === ViewState.JOURNEY_DETAIL || currentView === ViewState.LIGHT_METER))
                  ? 'bg-primary-50 text-primary-700 shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon size={22} className={`transition-transform group-hover:scale-110 ${currentView === item.id ? 'fill-primary-200' : ''}`} />
              {item.label}
            </button>
          ))}
          
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-widest mt-6 mb-2">Tài khoản</p>
          <button onClick={() => setView(ViewState.PROFILE)} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-slate-50 font-medium">
             <User size={22} /> Hồ sơ
          </button>
          <button onClick={() => setView(ViewState.SETTINGS)} className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-500 hover:bg-slate-50 font-medium">
             <Settings size={22} /> Cài đặt
          </button>
        </nav>

        <div className="p-4 mx-4 mb-4 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl text-white shadow-xl relative overflow-hidden group cursor-pointer" onClick={() => setView(ViewState.PRICING)}>
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl transform translate-x-10 -translate-y-10 group-hover:bg-white/20 transition-all"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
                <div className="p-1.5 bg-yellow-400/20 rounded-lg text-yellow-400"><CreditCard size={16}/></div>
                <p className="text-sm font-bold text-yellow-400">BioLens Pro</p>
            </div>
            <p className="text-xs opacity-70 mb-3 leading-relaxed">Mở khóa chẩn đoán bệnh không giới hạn & phân tích chuyên sâu.</p>
            <div className="flex items-center text-xs font-bold text-white bg-white/20 p-2 rounded-lg backdrop-blur-md">
                Nâng cấp ngay <span className="ml-auto">→</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen pb-24 md:pb-0 relative bg-slate-50/50">
         {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200 px-6 py-3 flex justify-between items-end z-50 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => {
          if (item.isPrimary) {
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className="relative -top-8 bg-gradient-to-br from-primary-500 to-emerald-600 text-white w-16 h-16 rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center border-[6px] border-slate-50"
              >
                <item.icon size={28} />
              </button>
            );
          }
          const isActive = currentView === item.id || (item.id === ViewState.CARE && (currentView === ViewState.JOURNEY || currentView === ViewState.LIGHT_METER));
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center rounded-xl transition-all w-14 group ${
                isActive ? 'text-primary-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <item.icon size={24} className={`mb-1 transition-all ${isActive ? '-translate-y-1' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-[10px] font-bold transition-all ${isActive ? 'opacity-100' : 'opacity-0 h-0'}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
