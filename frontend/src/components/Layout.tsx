import { useContext } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Library, Users, Play, User } from 'lucide-react';

const Layout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="min-h-screen bg-[#020617] text-slate-200 selection:bg-indigo-500/30">
            {/* Animated Background Gradients */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full"></div>
            </div>

            <nav className="glass-navbar sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20">
                        <div className="flex items-center gap-8">
                            <Link to="/" className="flex items-center gap-2 group">
                                <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform duration-300">
                                    <Play className="w-6 h-6 text-white fill-current" />
                                </div>
                                <span className="font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                                    SafeStream
                                </span>
                            </Link>

                            {user && (
                                <div className="hidden md:flex items-center gap-1">
                                    <Link 
                                        to="/" 
                                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                                            isActive('/') ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Dashboard
                                    </Link>
                                    <Link 
                                        to="/library" 
                                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                                            isActive('/library') ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`}
                                    >
                                        <Library className="w-4 h-4" />
                                        Library
                                    </Link>
                                    {user.role === 'admin' && (
                                        <Link 
                                            to="/admin/users" 
                                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                                                isActive('/admin/users') ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:text-white hover:bg-white/5'
                                            }`}
                                        >
                                            <Users className="w-4 h-4" />
                                            Admin
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-4">
                            {user ? (
                                <div className="flex items-center gap-4 bg-white/5 p-1.5 pl-4 rounded-2xl border border-white/5 shadow-xl">
                                    <div className="flex flex-col items-end">
                                        <span className="text-xs font-medium text-slate-400">Welcome,</span>
                                        <span className="text-sm font-bold text-white">{user.username}</span>
                                    </div>
                                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center border border-white/10 shadow-inner">
                                        <User className="w-5 h-5 text-indigo-400" />
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-300 group"
                                        title="Logout"
                                    >
                                        <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Link to="/login" className="px-5 py-2.5 text-sm font-medium text-slate-400 hover:text-white transition-colors">
                                        Sign In
                                    </Link>
                                    <Link to="/register" className="btn-primary text-sm">
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 relative z-10 animate-in">
                <Outlet />
            </main>

            <footer className="mt-auto py-10 border-t border-white/5 bg-slate-950/50 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-2 grayscale brightness-200 opacity-30 hover:opacity-100 transition-all duration-500">
                        <Play className="w-5 h-5 text-indigo-600 fill-current" />
                        <span className="font-bold text-lg">SafeStream</span>
                    </div>
                    <p className="text-sm text-slate-500">© 2026 Pulse Talent Team. Built with premium standards.</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="text-xs text-slate-500 hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="text-xs text-slate-500 hover:text-white transition-colors">Terms of Service</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Layout;
