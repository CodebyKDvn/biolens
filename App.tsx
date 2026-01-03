import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { ViewState, PlantResult, PricingPlan, PlantPost, User, PlantJourney, DailyLog, PlantNews, DiseaseResult } from './types';
import { identifyPlant, fileToGenerativePart, analyzePlantHealth, getTrendingPlantNews, diagnosePlantDisease } from './services/geminiService';
import * as db from './services/storage';
import { 
  Upload, Camera, Loader2, Leaf, AlertTriangle, 
  Droplets, Sun, CheckCircle2, XCircle, MapPin, 
  Heart, Share2, MoreHorizontal, ChevronRight, Wind,
  User as UserIcon, CreditCard, Sprout, Coins, LogOut,
  Calendar, Plus, TrendingUp, ExternalLink, Lightbulb, Lock,
  Stethoscope, Thermometer, CloudSun, CalendarHeart, SunDim,
  Activity, ArrowRight, ScanLine
} from 'lucide-react';

// --- Constants & Config ---
const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Gói Cơ bản',
    price: '0đ',
    period: '/tháng',
    features: ['300 PlantCoin hàng ngày', 'Nhận diện cây trồng', 'Chẩn đoán bệnh (cơ bản)', 'Theo dõi 1 cây'],
  },
  {
    id: 'pro',
    name: 'Gói Chuyên gia',
    price: '49.000đ',
    period: '/tháng',
    features: ['Không giới hạn PlantCoin', 'Chẩn đoán bệnh chuyên sâu', 'Đo ánh sáng (Light Meter)', 'Lịch chăm sóc thông minh', 'Không quảng cáo'],
    recommended: true,
  },
  {
    id: 'expert',
    name: 'Gói Vĩnh viễn',
    price: '999.000đ',
    period: '/trọn đời',
    features: ['Tất cả tính năng Pro', 'Hỗ trợ 24/7 từ chuyên gia', 'Quyền truy cập sớm tính năng Beta'],
  }
];

// --- Helpers ---
const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('vi-VN', { day: 'numeric', month: 'long' });
};

// --- Sub-components (Views) ---

const AuthView: React.FC<{ onSuccess: (user: User) => void }> = ({ onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    try {
      if (isLogin) {
        const user = db.loginUser(username, password);
        onSuccess(user);
      } else {
        if (!username || !password || !fullName) throw new Error("Vui lòng điền đầy đủ thông tin");
        const user = db.registerUser(username, password, fullName);
        onSuccess(user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[url('https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80')] bg-cover bg-center relative">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm"></div>
      <div className="bg-white/90 backdrop-blur-xl w-full max-w-md rounded-[2rem] shadow-2xl p-8 relative z-10 border border-white/50">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl transform rotate-6 border-4 border-white">
            <Leaf size={48} />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">BioLens</h1>
          <p className="text-slate-500 mt-2 font-medium">Khu vườn thông minh trong túi bạn</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl mb-6 text-sm flex items-center gap-3 animate-in slide-in-from-top-2">
            <AlertTriangle size={18} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <input 
                type="text" 
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all font-medium"
                placeholder="Họ và tên của bạn"
              />
            </div>
          )}
          <input 
            type="text" 
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all font-medium"
            placeholder="Tên đăng nhập"
          />
          <input 
            type="password" 
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all font-medium"
            placeholder="Mật khẩu"
          />

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-3 mt-4"
          >
            {loading ? <Loader2 className="animate-spin" /> : (isLogin ? 'Bắt đầu khám phá' : 'Tạo tài khoản mới')}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-200 pt-6">
          <p className="text-slate-500 text-sm font-medium">
            {isLogin ? 'Người dùng mới?' : 'Đã có tài khoản?'}
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="ml-2 text-primary-600 font-bold hover:text-primary-700 hover:underline"
            >
              {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

const HomeView: React.FC<{ setView: (v: ViewState) => void, user: User, triggerContribute: () => void }> = ({ setView, user, triggerContribute }) => {
  const [news, setNews] = useState<PlantNews[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      const data = await getTrendingPlantNews();
      setNews(data);
      setLoadingNews(false);
    };
    fetchNews();
  }, []);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header Section */}
      <header className="flex justify-between items-start">
        <div>
          <p className="text-slate-500 font-medium mb-1">Thứ Ba, 24 Tháng 10</p>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Chào {user.fullName.split(' ').pop()}! 🌱</h1>
          <div className="flex items-center gap-3 mt-3">
             <div className="bg-white px-3 py-1.5 rounded-full shadow-sm border border-slate-200 flex items-center gap-2">
                 <Coins size={16} className="text-yellow-500"/>
                 <span className="font-bold text-slate-700">{user.coins}</span>
             </div>
             {user.isPro && <span className="bg-slate-900 text-white px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">PRO MEMBER</span>}
          </div>
        </div>
        <div 
            onClick={() => setView(ViewState.PROFILE)}
            className="w-12 h-12 md:w-14 md:h-14 rounded-full p-1 border-2 border-primary-500 cursor-pointer hover:scale-105 transition-transform"
        >
           <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover rounded-full bg-slate-100" />
        </div>
      </header>

      {/* Weather Widget (Mock) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden flex flex-col justify-between min-h-[180px]">
             <div className="relative z-10 flex justify-between items-start">
                 <div>
                     <div className="flex items-center gap-2 mb-2 opacity-90 font-medium">
                         <MapPin size={16}/> Hà Nội, Việt Nam
                     </div>
                     <h2 className="text-5xl font-bold">28°C</h2>
                     <p className="text-lg font-medium opacity-90 mt-1">Nắng nhẹ, độ ẩm 65%</p>
                 </div>
                 <CloudSun size={64} className="text-white/80" />
             </div>
             <div className="relative z-10 mt-4 bg-white/20 backdrop-blur-md rounded-xl p-3 inline-flex items-center gap-3 self-start border border-white/20">
                 <Droplets size={18}/>
                 <span className="text-sm font-bold">Hôm nay là ngày tuyệt vời để tưới cây!</span>
             </div>
             <div className="absolute right-0 bottom-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-y-1/2 translate-x-1/4"></div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col justify-center gap-4">
              <h3 className="font-bold text-slate-800 flex items-center gap-2"><Activity size={20} className="text-orange-500"/> Trạng thái vườn</h3>
              <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-slate-500 text-sm">Cây cần tưới</span>
                  <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-md font-bold text-sm">2 cây</span>
              </div>
              <div className="flex justify-between items-center py-2">
                  <span className="text-slate-500 text-sm">Cây khỏe mạnh</span>
                  <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-md font-bold text-sm">15 cây</span>
              </div>
              <button onClick={() => setView(ViewState.JOURNEY)} className="w-full mt-auto py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-sm transition-colors">
                  Kiểm tra ngay
              </button>
          </div>
      </div>

      {/* Quick Actions */}
      <h3 className="font-bold text-xl text-slate-800">Công cụ nhanh</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button onClick={() => setView(ViewState.SCAN)} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-primary-200 transition-all group text-left">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <ScanLine size={24}/>
              </div>
              <p className="font-bold text-slate-800">Nhận diện</p>
              <p className="text-xs text-slate-400">Tên cây & đặc tính</p>
          </button>
          
          <button onClick={() => setView(ViewState.DOCTOR)} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-red-200 transition-all group text-left">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Stethoscope size={24}/>
              </div>
              <p className="font-bold text-slate-800">Bác sĩ cây</p>
              <p className="text-xs text-slate-400">Chẩn đoán bệnh</p>
          </button>

          <button onClick={() => setView(ViewState.LIGHT_METER)} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-yellow-200 transition-all group text-left">
              <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <SunDim size={24}/>
              </div>
              <p className="font-bold text-slate-800">Đo ánh sáng</p>
              <p className="text-xs text-slate-400">Kiểm tra vị trí đặt</p>
          </button>

          <button onClick={triggerContribute} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all group text-left">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Coins size={24}/>
              </div>
              <p className="font-bold text-slate-800">Kiếm Coin</p>
              <p className="text-xs text-slate-400">Đóng góp dữ liệu</p>
          </button>
      </div>

      {/* News Section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-600"/> Tin tức thực vật
          </h3>
          <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Cập nhật hàng ngày</span>
        </div>
        
        {loadingNews ? (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 h-32 animate-pulse">
                     <div className="h-4 bg-slate-200 rounded w-3/4 mb-3"></div>
                     <div className="h-4 bg-slate-200 rounded w-1/2 mb-6"></div>
                     <div className="h-3 bg-slate-100 rounded w-1/4 mt-auto"></div>
                  </div>
              ))}
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {news.map((item, idx) => (
              <a href={item.url} target="_blank" rel="noopener noreferrer" key={idx} className="flex flex-col justify-between bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-lg transition-all hover:border-primary-200 group h-full">
                <h4 className="font-bold text-slate-800 line-clamp-2 text-lg group-hover:text-primary-700 mb-4">{item.title}</h4>
                <div className="flex items-center justify-between mt-auto">
                   <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                           {item.source.charAt(0).toUpperCase()}
                       </div>
                       <span className="text-xs font-medium text-slate-500">{item.source}</span>
                   </div>
                   <ExternalLink size={16} className="text-slate-300 group-hover:text-primary-500 transition-colors" />
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

// --- Light Meter Tool ---
const LightMeterView: React.FC = () => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [lux, setLux] = useState(0);
    const [status, setStatus] = useState("Đang khởi động...");
    const [isStreaming, setIsStreaming] = useState(false);

    useEffect(() => {
        let animationId: number;
        
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment' } 
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    setIsStreaming(true);
                }
            } catch (err) {
                setStatus("Không thể truy cập camera.");
            }
        };

        const analyzeLight = () => {
            if (videoRef.current && canvasRef.current && isStreaming) {
                const ctx = canvasRef.current.getContext('2d');
                if (ctx) {
                    ctx.drawImage(videoRef.current, 0, 0, 100, 100);
                    const frame = ctx.getImageData(0, 0, 100, 100);
                    const data = frame.data;
                    let totalBrightness = 0;
                    
                    // Simple brightness calculation (avg of RGB)
                    for (let i = 0; i < data.length; i += 4) {
                        totalBrightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
                    }
                    
                    const avgBrightness = totalBrightness / (data.length / 4);
                    // Mock Lux conversion (not scientifically accurate but functional for UX)
                    const simulatedLux = Math.round(avgBrightness * 5); 
                    setLux(prev => Math.round(prev * 0.9 + simulatedLux * 0.1)); // Smooth transition
                }
            }
            animationId = requestAnimationFrame(analyzeLight);
        };

        startCamera().then(() => {
            analyzeLight();
        });

        return () => {
            cancelAnimationFrame(animationId);
            if (videoRef.current?.srcObject) {
                (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
            }
        };
    }, [isStreaming]);

    const getLightQuality = (val: number) => {
        if (val < 200) return { label: 'Quá tối', color: 'text-slate-500', bg: 'bg-slate-100', desc: 'Không đủ cho hầu hết cây' };
        if (val < 500) return { label: 'Bóng râm', color: 'text-blue-500', bg: 'bg-blue-100', desc: 'Tốt cho cây ưa bóng (Lan ý, Trầu bà)' };
        if (val < 1000) return { label: 'Ánh sáng tán xạ', color: 'text-green-500', bg: 'bg-green-100', desc: 'Tuyệt vời cho đa số cây trong nhà' };
        return { label: 'Nắng trực tiếp', color: 'text-yellow-500', bg: 'bg-yellow-100', desc: 'Cho Xương rồng, Sen đá, cây ăn quả' };
    };

    const info = getLightQuality(lux);

    return (
        <div className="h-full flex flex-col p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <SunDim className="text-yellow-500"/> Đo ánh sáng
            </h2>
            <p className="text-slate-500 mb-6">Di chuyển camera đến vị trí đặt cây để kiểm tra.</p>
            
            <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-black aspect-[3/4] flex-1">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-80" />
                <canvas ref={canvasRef} width="100" height="100" className="hidden" />
                
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <div className="w-64 h-64 rounded-full border-4 border-white/30 flex items-center justify-center backdrop-blur-sm relative">
                        <div className="text-center">
                            <span className="text-6xl font-bold text-white drop-shadow-lg">{lux}</span>
                            <span className="block text-white/80 text-sm font-medium">LUX (Giả lập)</span>
                        </div>
                        {/* Gauge Indicator */}
                         <div 
                            className="absolute inset-0 rounded-full border-t-4 border-yellow-400 transition-all duration-300"
                            style={{ transform: `rotate(${(Math.min(lux, 1200) / 1200) * 360}deg)` }}
                         ></div>
                    </div>
                </div>

                <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-xl p-5 rounded-2xl shadow-lg transition-colors">
                     <div className="flex justify-between items-center mb-2">
                         <h3 className={`text-xl font-bold ${info.color}`}>{info.label}</h3>
                         <Sun size={24} className={info.color} />
                     </div>
                     <p className="text-slate-600 font-medium text-sm">{info.desc}</p>
                </div>
            </div>
        </div>
    );
};

// --- Plant Doctor View ---
const PlantDoctorView: React.FC<{ user: User, updateUser: (u: User) => void }> = ({ user, updateUser }) => {
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<DiseaseResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const COST = 20;

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (user.coins < COST && !user.isPro) {
            setError(`Cần ${COST} coin để khám bệnh. Bạn chỉ còn ${user.coins}.`);
            return;
        }

        setImage(URL.createObjectURL(file));
        setResult(null);
        setError(null);
        setLoading(true);

        try {
            if (!user.isPro) {
                const newBal = user.coins - COST;
                db.updateUserBalance(user.username, newBal);
                updateUser({...user, coins: newBal});
            }
            const base64 = await fileToGenerativePart(file);
            const data = await diagnosePlantDisease(base64);
            setResult(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const reset = () => { setImage(null); setResult(null); setError(null); };

    return (
        <div className="h-full flex flex-col p-6 max-w-3xl mx-auto">
            {!image ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6 animate-pulse">
                        <Stethoscope size={48} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900 mb-3">Bác sĩ cây trồng AI</h2>
                    <p className="text-slate-500 mb-8 max-w-md">Chụp ảnh rõ nét lá hoặc thân cây bị bệnh. AI sẽ chẩn đoán nguyên nhân và đưa ra phác đồ điều trị.</p>
                    
                    <div className="bg-yellow-50 text-yellow-800 px-4 py-2 rounded-full font-bold text-sm mb-6 flex items-center gap-2">
                        <Coins size={16}/> Phí chẩn đoán: {COST} Coin / lần
                    </div>

                    {error && <div className="text-red-600 bg-red-50 px-4 py-2 rounded-lg mb-4">{error}</div>}

                    <button 
                        onClick={() => fileRef.current?.click()}
                        className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold shadow-xl hover:bg-slate-800 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Camera size={20} /> Tải ảnh lên
                    </button>
                    <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={handleFile} />
                </div>
            ) : (
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <div className="relative h-64 rounded-3xl overflow-hidden mb-6 shadow-md group">
                        <img src={image} className="w-full h-full object-cover" alt="Scan" />
                        <button onClick={reset} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full backdrop-blur hover:bg-black/70"><XCircle/></button>
                        {loading && (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                                <Loader2 size={48} className="animate-spin text-red-500 mb-4"/>
                                <p className="font-bold text-lg">Đang chẩn đoán...</p>
                            </div>
                        )}
                    </div>

                    {result && (
                        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                            <div className={`p-6 text-white ${result.isHealthy ? 'bg-green-600' : 'bg-red-600'}`}>
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    {result.isHealthy ? <CheckCircle2 size={28}/> : <AlertTriangle size={28}/>}
                                    {result.diseaseName}
                                </h2>
                                <p className="opacity-90 mt-1">Độ tin cậy: {Math.round(result.confidence)}%</p>
                            </div>
                            
                            <div className="p-6 space-y-6">
                                <div>
                                    <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><Activity size={18} className="text-blue-500"/> Triệu chứng</h3>
                                    <p className="text-slate-600 bg-slate-50 p-3 rounded-xl">{result.symptoms}</p>
                                </div>
                                {!result.isHealthy && (
                                    <>
                                        <div className="grid md:grid-cols-2 gap-4">
                                            <div>
                                                <h3 className="font-bold text-slate-800 mb-2 text-sm uppercase text-green-600">Điều trị hữu cơ</h3>
                                                <p className="text-slate-700 text-sm bg-green-50 p-3 rounded-xl border border-green-100">{result.treatmentOrganic}</p>
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-800 mb-2 text-sm uppercase text-orange-600">Điều trị hóa học</h3>
                                                <p className="text-slate-700 text-sm bg-orange-50 p-3 rounded-xl border border-orange-100">{result.treatmentChemical}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2"><Lock size={18} className="text-purple-500"/> Phòng ngừa</h3>
                                            <p className="text-slate-600">{result.prevention}</p>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- Care View (Simple Mock) ---
const CareView: React.FC<{ user: User, setView: (v: ViewState) => void, setSelectedJourney: (j: PlantJourney) => void }> = ({ user, setView, setSelectedJourney }) => {
    const journeys = db.getJourneys(user.username);
    
    return (
        <div className="p-6 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 flex items-center gap-3">
                <CalendarHeart className="text-pink-500"/> Lịch chăm sóc
            </h2>
            
            {journeys.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
                    <Sprout size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-500 font-medium">Bạn chưa theo dõi cây nào.</p>
                    <button onClick={() => setView(ViewState.JOURNEY)} className="text-primary-600 font-bold mt-2 hover:underline">Thêm cây vào vườn</button>
                </div>
            ) : (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-400 rounded-3xl p-6 text-white shadow-lg flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-xl">Hôm nay</h3>
                            <p className="opacity-90">Bạn có 2 nhiệm vụ cần hoàn thành</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl backdrop-blur-md">
                            <span className="text-2xl font-bold">2</span>
                        </div>
                    </div>

                    <h3 className="font-bold text-lg text-slate-700">Cây trồng của bạn</h3>
                    <div className="grid gap-4">
                        {journeys.map(j => (
                            <div key={j.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                                <img src={j.coverImage} className="w-16 h-16 rounded-xl object-cover" alt={j.name} />
                                <div className="flex-1">
                                    <h4 className="font-bold text-slate-800">{j.name}</h4>
                                    <p className="text-xs text-slate-500">{j.type}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100" title="Tưới nước"><Droplets size={18}/></button>
                                    <button className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100" title="Nhật ký" onClick={() => { setSelectedJourney(j); setView(ViewState.JOURNEY_DETAIL); }}><Calendar size={18}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Journey/Garden Logic (Existing but polished) ---
// ... (Keeping the logic similar but improving UI in render)
const JourneyView: React.FC<{ user: User, setView: (v: ViewState) => void, setSelectedJourney: (j: PlantJourney) => void }> = ({ user, setView, setSelectedJourney }) => {
    const [journeys, setJourneys] = useState<PlantJourney[]>([]);
    const [isCreating, setIsCreating] = useState(false);
    const [newName, setNewName] = useState('');
    const [newType, setNewType] = useState('');

    useEffect(() => { setJourneys(db.getJourneys(user.username)); }, [user.username, isCreating]);

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        const randomImg = `https://picsum.photos/400/300?random=${Date.now()}`;
        db.createJourney(user.username, newName, newType, randomImg);
        setIsCreating(false); setNewName(''); setNewType('');
    };

    return (
        <div className="p-6 max-w-5xl mx-auto min-h-screen">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Vườn của tôi</h2>
                    <p className="text-slate-500 mt-1">Nơi lưu giữ hành trình phát triển</p>
                </div>
                <button onClick={() => setIsCreating(true)} className="bg-slate-900 text-white px-5 py-3 rounded-xl shadow-lg hover:bg-slate-800 transition-transform hover:scale-105 flex items-center gap-2 font-bold">
                    <Plus size={20} /> Thêm cây
                </button>
            </div>

            {isCreating && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-md p-8 rounded-3xl shadow-2xl animate-in zoom-in-95">
                        <h3 className="font-bold text-2xl mb-6 text-slate-800">Cây mới</h3>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div>
                                <label className="text-sm font-bold text-slate-500 mb-1 block">Tên cây</label>
                                <input className="w-full p-4 bg-slate-50 border-slate-200 border rounded-2xl font-medium" value={newName} onChange={e => setNewName(e.target.value)} required placeholder="VD: Bé Sen Đá"/>
                            </div>
                            <div>
                                <label className="text-sm font-bold text-slate-500 mb-1 block">Loại</label>
                                <input className="w-full p-4 bg-slate-50 border-slate-200 border rounded-2xl font-medium" value={newType} onChange={e => setNewType(e.target.value)} required placeholder="VD: Echeveria"/>
                            </div>
                            <div className="flex gap-3 justify-end mt-8">
                                <button type="button" onClick={() => setIsCreating(false)} className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-50 rounded-xl">Hủy</button>
                                <button type="submit" className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700">Tạo mới</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {journeys.map(j => (
                    <div key={j.id} onClick={() => { setSelectedJourney(j); setView(ViewState.JOURNEY_DETAIL); }} className="bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer group flex flex-col">
                        <div className="h-48 overflow-hidden relative">
                            <img src={j.coverImage} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt={j.name} />
                            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-700 shadow-sm">
                                {j.type}
                            </div>
                        </div>
                        <div className="p-6 flex-1 flex flex-col">
                            <h3 className="font-bold text-xl text-slate-900 mb-1">{j.name}</h3>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mb-4">Bắt đầu: {formatDate(j.startDate)}</p>
                            <div className="mt-auto flex items-center justify-between">
                                <span className="bg-primary-50 text-primary-700 px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-2">
                                    <Activity size={16}/> {j.logs.length} nhật ký
                                </span>
                                <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                                    <ArrowRight size={20}/>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {journeys.length === 0 && (
                     <div className="col-span-full py-20 text-center text-slate-400">
                         Chưa có cây nào trong vườn.
                     </div>
                )}
            </div>
        </div>
    );
};

// Reusing existing components ScanView, JourneyDetailView, etc., but we need to pass them to App render.
// Note: I will keep the ScanView and others mostly same but wrapped in the new cleaner style logic where applicable in the main switch.

// --- Main App Component ---

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.AUTH);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedJourney, setSelectedJourney] = useState<PlantJourney | null>(null);
  const [showContribute, setShowContribute] = useState(false);

  useEffect(() => {
      const user = db.getCurrentUser();
      if (user) { setCurrentUser(user); setCurrentView(ViewState.HOME); }
  }, []);

  const handleLoginSuccess = (user: User) => { setCurrentUser(user); setCurrentView(ViewState.HOME); };
  const handleLogout = () => { db.logoutUser(); setCurrentUser(null); setCurrentView(ViewState.AUTH); };
  
  // Re-declare ScanView here to access User state easier or import
  // For brevity in this XML update, I'll use the render logic to direct flows.

  const renderView = () => {
    if (!currentUser) return <AuthView onSuccess={handleLoginSuccess} />;

    switch (currentView) {
      case ViewState.AUTH: return <AuthView onSuccess={handleLoginSuccess} />;
      case ViewState.HOME: return <HomeView setView={setCurrentView} user={currentUser} triggerContribute={() => setShowContribute(true)}/>;
      case ViewState.LIGHT_METER: return <LightMeterView />;
      case ViewState.DOCTOR: return <PlantDoctorView user={currentUser} updateUser={setCurrentUser} />;
      case ViewState.CARE: return <CareView user={currentUser} setView={setCurrentView} setSelectedJourney={setSelectedJourney} />;
      
      // We need to inline ScanView or import it. I will inline a simplified version for structure or assume the previous one exists.
      // Since I replaced App.tsx content completely, I must include ScanView, JourneyDetailView, PricingView, ProfileView code inside this file or imports.
      // To keep it single-file compliant for the XML instruction, I will include the missing components below inside App.tsx
      
      case ViewState.SCAN: return <ScanViewInternal user={currentUser} updateUser={setCurrentUser} />;
      case ViewState.JOURNEY: return <JourneyView user={currentUser} setView={setCurrentView} setSelectedJourney={setSelectedJourney} />;
      case ViewState.JOURNEY_DETAIL: 
         return selectedJourney ? <JourneyDetailViewInternal journey={selectedJourney} user={currentUser} onBack={() => setCurrentView(ViewState.JOURNEY)}/> : <JourneyView user={currentUser} setView={setCurrentView} setSelectedJourney={setSelectedJourney} />;
      case ViewState.PRICING: return <PricingViewInternal />;
      case ViewState.PROFILE:
      case ViewState.SETTINGS: return <ProfileViewInternal user={currentUser} logout={handleLogout} />;
      case ViewState.EXPLORE: return <ExploreViewInternal />;
      default: return <HomeView setView={setCurrentView} user={currentUser} triggerContribute={() => setShowContribute(true)} />;
    }
  };

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      {renderView()}
      {showContribute && <ContributeModalInternal onClose={() => setShowContribute(false)} />}
    </Layout>
  );
};

// --- Internal Component Implementations (Restored & Polished) ---

const ScanViewInternal: React.FC<{ user: User, updateUser: (u: User) => void }> = ({ user, updateUser }) => {
    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<PlantResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const COST = 10;
  
    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (user.coins < COST && !user.isPro) { setError("Không đủ Coin."); return; }
      
      setImage(URL.createObjectURL(file)); setResult(null); setError(null); setLoading(true);
      try {
        if (!user.isPro) {
            const newBal = user.coins - COST;
            db.updateUserBalance(user.username, newBal);
            updateUser({ ...user, coins: newBal });
        }
        const base64 = await fileToGenerativePart(file);
        const data = await identifyPlant(base64);
        setResult(data);
      } catch (err: any) { setError(err.message); } finally { setLoading(false); }
    };

    return (
        <div className="h-full flex flex-col p-6 max-w-2xl mx-auto">
            {!image ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div onClick={() => fileRef.current?.click()} className="w-full h-80 border-2 border-dashed border-slate-300 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/30 transition-all group bg-white">
                        <div className="w-20 h-20 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"><Camera size={32} /></div>
                        <p className="font-bold text-slate-700 text-lg">Chạm để chụp ảnh</p>
                        <p className="text-slate-400 mt-2 text-sm">Phí: {COST} Coin</p>
                        <input type="file" ref={fileRef} onChange={handleFile} accept="image/*" className="hidden" />
                    </div>
                </div>
            ) : (
                <div className="animate-in fade-in slide-in-from-bottom-4">
                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-lg mb-6 bg-black">
                        <img src={image} className="w-full h-full object-contain" alt="Preview"/>
                        <button onClick={() => setImage(null)} className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full"><XCircle/></button>
                        {loading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white"><Loader2 className="animate-spin" size={48}/></div>}
                    </div>
                    {result && (
                        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 space-y-4">
                            <h2 className="text-3xl font-bold text-primary-800">{result.vietnameseName}</h2>
                            <p className="text-lg text-slate-500 italic font-serif">{result.scientificName}</p>
                            <p className="text-slate-600 leading-relaxed">{result.description}</p>
                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <div className="bg-blue-50 p-4 rounded-xl"><h4 className="font-bold text-blue-700 mb-1">Chăm sóc</h4><p className="text-sm text-slate-600">{result.careInstructions}</p></div>
                                <div className="bg-orange-50 p-4 rounded-xl"><h4 className="font-bold text-orange-700 mb-1">Môi trường</h4><p className="text-sm text-slate-600">{result.habitat}</p></div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

const JourneyDetailViewInternal: React.FC<{ journey: PlantJourney, user: User, onBack: () => void }> = ({ journey, user, onBack }) => {
    const [logs, setLogs] = useState<DailyLog[]>(journey.logs);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);

    const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        setIsAnalyzing(true);
        const file = e.target.files[0];
        try {
            const base64 = await fileToGenerativePart(file);
            const prevLog = logs.length > 0 ? logs[logs.length - 1].healthStatus : undefined;
            const analysis = await analyzePlantHealth(base64, journey.type, prevLog);
            const newLog: DailyLog = { id: Date.now().toString(), date: new Date().toISOString(), image: URL.createObjectURL(file), healthStatus: analysis.healthStatus, advice: analysis.advice };
            db.addDailyLog(user.username, journey.id, newLog);
            setLogs([...logs, newLog]);
        } catch (err) { alert(err); } finally { setIsAnalyzing(false); }
    };

    return (
        <div className="p-0 max-w-4xl mx-auto min-h-screen bg-white">
            <div className="sticky top-0 bg-white/90 backdrop-blur-md z-20 border-b border-slate-100 p-4 flex items-center gap-4">
                <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full"><ChevronRight className="rotate-180" /></button>
                <div className="flex-1">
                    <h2 className="font-bold text-lg">{journey.name}</h2>
                    <p className="text-xs text-slate-500">Ngày {Math.floor((Date.now() - new Date(journey.startDate).getTime()) / 86400000) + 1}</p>
                </div>
                <button onClick={() => fileRef.current?.click()} disabled={isAnalyzing} className="bg-primary-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-md flex items-center gap-2">
                    {isAnalyzing ? <Loader2 className="animate-spin" size={16}/> : <><Camera size={16}/> Check-in</>}
                </button>
                <input type="file" ref={fileRef} className="hidden" accept="image/*" onChange={handleFile} />
            </div>
            <div className="p-6 space-y-8 pb-20">
                {logs.map((log) => (
                    <div key={log.id} className="flex gap-4 items-start">
                        <div className="flex flex-col items-center">
                            <div className="w-3 h-3 bg-primary-500 rounded-full"></div>
                            <div className="w-0.5 h-full bg-slate-200 mt-2"></div>
                        </div>
                        <div className="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                             <div className="text-xs font-bold text-slate-400 mb-2">{new Date(log.date).toLocaleString()}</div>
                             <div className="flex gap-4">
                                 <img src={log.image} className="w-24 h-24 rounded-xl object-cover bg-slate-200" />
                                 <div>
                                     <p className="font-bold text-slate-800 text-sm mb-1">{log.healthStatus}</p>
                                     <p className="text-xs text-slate-600 bg-white p-2 rounded-lg border border-slate-100">{log.advice}</p>
                                 </div>
                             </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

const ExploreViewInternal: React.FC = () => (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold mb-4">Cộng đồng</h2>
        <div className="masonry-grid space-y-6">
            {[1,2,3,4].map(id => (
                <div key={id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100">
                     <img src={`https://picsum.photos/400/500?random=${id + 50}`} className="w-full h-64 object-cover" />
                     <div className="p-4">
                         <div className="flex items-center gap-2 mb-2">
                             <div className="w-6 h-6 rounded-full bg-slate-200"></div>
                             <span className="text-xs font-bold text-slate-900">User {id}</span>
                         </div>
                         <p className="text-sm text-slate-600">Cây sen đá mới của mình đẹp không mọi người?</p>
                     </div>
                </div>
            ))}
        </div>
    </div>
)

const PricingViewInternal: React.FC = () => (
    <div className="p-6 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8">Nâng cấp BioLens</h2>
        <div className="grid md:grid-cols-3 gap-6">
            {PRICING_PLANS.map(plan => (
                <div key={plan.id} className={`bg-white p-8 rounded-[2rem] border-2 ${plan.recommended ? 'border-primary-500 shadow-2xl relative' : 'border-transparent shadow-md'}`}>
                    {plan.recommended && <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary-500 text-white px-4 py-1 rounded-full text-xs font-bold">KHUYÊN DÙNG</div>}
                    <h3 className="font-bold text-xl mb-2">{plan.name}</h3>
                    <div className="text-3xl font-bold mb-6 text-slate-900">{plan.price}<span className="text-sm text-slate-400 font-medium">{plan.period}</span></div>
                    <ul className="space-y-3 mb-8">
                        {plan.features.map((f, i) => <li key={i} className="flex gap-2 text-sm text-slate-600"><CheckCircle2 size={16} className="text-primary-500 shrink-0"/> {f}</li>)}
                    </ul>
                    <button className={`w-full py-3 rounded-xl font-bold ${plan.recommended ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-800'}`}>Chọn gói này</button>
                </div>
            ))}
        </div>
    </div>
)

const ProfileViewInternal: React.FC<{ user: User, logout: () => void }> = ({ user, logout }) => (
    <div className="p-6 max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 mb-6 flex flex-col md:flex-row items-center gap-6">
             <img src={user.avatar} className="w-24 h-24 rounded-full border-4 border-slate-50" />
             <div className="text-center md:text-left">
                 <h2 className="text-2xl font-bold text-slate-900">{user.fullName}</h2>
                 <p className="text-slate-500">Tham gia: {formatDate(user.joinDate)}</p>
                 <div className="flex gap-3 mt-4 justify-center md:justify-start">
                     <div className="bg-yellow-50 text-yellow-700 px-4 py-2 rounded-xl border border-yellow-100 font-bold flex items-center gap-2"><Coins size={16}/> {user.coins} Coin</div>
                 </div>
             </div>
        </div>
        <button onClick={logout} className="w-full bg-red-50 text-red-600 py-4 rounded-2xl font-bold hover:bg-red-100 flex items-center justify-center gap-2"><LogOut size={20}/> Đăng xuất</button>
    </div>
)

const ContributeModalInternal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95">
             <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-lg">Đóng góp</h3><button onClick={onClose}><XCircle/></button></div>
             <p className="text-sm text-slate-600 mb-4">Chia sẻ kiến thức để nhận 50 coin!</p>
             <textarea className="w-full p-4 border rounded-xl h-32 mb-4" placeholder="Nhập mẹo chăm sóc cây..."></textarea>
             <button onClick={() => { alert("Đã gửi! +50 Coin"); onClose(); }} className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold">Gửi ngay</button>
        </div>
    </div>
)

export default App;