import { useEffect, useState } from 'react';
import api from '../api/axios';
import UploadVideo from '../components/UploadVideo';
import VideoPlayer from '../components/VideoPlayer';
import { getSocket } from '../socket';
import { Play, AlertOctagon, CheckCircle, Clock, Trash2, Filter, SortDesc, Calendar, Box, Search, ExternalLink } from 'lucide-react';

interface Video {
    _id: string;
    title: string;
    description: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    sensitivityStatus: 'pending' | 'safe' | 'flagged';
    progress?: number;
    uploader: {
        username: string;
    };
    createdAt: string;
    size?: number;
    thumbnail?: string;
    category?: string;
}

const Dashboard = () => {
    const [videos, setVideos] = useState<Video[]>([]);
    const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('');
    const [filterSensitivity, setFilterSensitivity] = useState<string>('');
    const [filterCategory, setFilterCategory] = useState<string>('');
    const [filterStartDate, setFilterStartDate] = useState<string>('');
    const [filterEndDate, setFilterEndDate] = useState<string>('');
    const [filterMinSize, setFilterMinSize] = useState<string>('');
    const [sortBy, setSortBy] = useState<string>('newest');
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const fetchVideos = async () => {
        try {
            const params = new URLSearchParams();
            if (filterStatus) params.append('status', filterStatus);
            if (filterSensitivity) params.append('sensitivity', filterSensitivity);
            if (filterCategory) params.append('category', filterCategory);
            if (filterStartDate) params.append('startDate', filterStartDate);
            if (filterEndDate) params.append('endDate', filterEndDate);
            if (filterMinSize) params.append('minSize', filterMinSize);

            const { data } = await api.get(`/videos?${params.toString()}`);
            if (Array.isArray(data)) {
                setVideos(data);
            } else {
                setVideos([]);
            }
        } catch (error) {
            console.error('Failed to fetch videos', error);
        }
    };

    useEffect(() => {
        fetchVideos();
    }, [filterStatus, filterSensitivity, filterCategory, filterStartDate, filterEndDate, filterMinSize]);

    const handleDeleteVideo = async (id: string) => {
        if (window.confirm('Delete this video permanently?')) {
            try {
                await api.delete(`/videos/${id}`);
                setVideos(videos.filter(video => video._id !== id));
            } catch (error) {
                alert('Delete failed');
            }
        }
    };

    useEffect(() => {
        const socket = getSocket();
        socket.on('videoStatusUpdate', (data: { videoId: string, status: string, progress: number, sensitivityStatus?: string }) => {
            setVideos(prevVideos => prevVideos.map(video => {
                if (video._id === data.videoId) {
                    return {
                        ...video,
                        status: data.status as any,
                        progress: data.progress,
                        sensitivityStatus: (data.sensitivityStatus as any) || video.sensitivityStatus
                    };
                }
                return video;
            }));
        });
        return () => {
            socket.off('videoStatusUpdate');
        };
    }, []);

    const filteredAndSortedVideos = [...videos].sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        if (sortBy === 'size_desc') return (b.size || 0) - (a.size || 0);
        return 0;
    });

    const StatusBadge = ({ status, sensitivity }: { status: string, sensitivity: string }) => {
        if (status === 'processing') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    <Clock className="w-3 h-3 animate-spin" /> Processing
                </span>
            );
        }
        if (status === 'failed') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                    Failed
                </span>
            );
        }
        if (sensitivity === 'safe') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/20">
                    <CheckCircle className="w-3 h-3" /> Safe
                </span>
            );
        }
        if (sensitivity === 'flagged') {
            return (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                    <AlertOctagon className="w-3 h-3" /> Flagged
                </span>
            );
        }
        return (
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-500/10 text-slate-400 border border-slate-500/20">
                Pending
            </span>
        );
    };

    return (
        <div className="space-y-10 animate-in">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-4xl font-extrabold text-white tracking-tight mb-2">Content Vault</h2>
                    <p className="text-slate-400">Securely manage and monitor your media assets</p>
                </div>
                <button 
                    onClick={() => setIsFilterOpen(!isFilterOpen)}
                    className={`btn-primary !py-3 px-6 gap-3 ${isFilterOpen ? 'bg-indigo-500' : 'bg-slate-800 hover:bg-slate-700'}`}
                >
                    <Filter className="w-4 h-4" />
                    {isFilterOpen ? 'Close Filters' : 'Advanced Filters'}
                </button>
            </div>

            {/* Upload Section */}
            <UploadVideo onUploadSuccess={fetchVideos} />

            {/* Floating Filters Pane */}
            {isFilterOpen && (
                <div className="glass-card p-6 border-indigo-500/20 bg-indigo-500/5 animate-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Search className="w-3 h-3" /> Category
                            </label>
                            <input
                                type="text"
                                placeholder="e.g. Work"
                                value={filterCategory}
                                onChange={(e) => setFilterCategory(e.target.value)}
                                className="input-field !py-2.5 !text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Calendar className="w-3 h-3" /> Start Date
                            </label>
                            <input
                                type="date"
                                value={filterStartDate}
                                onChange={(e) => setFilterStartDate(e.target.value)}
                                className="input-field !py-2.5 !text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <Box className="w-3 h-3" /> Minimum Size
                            </label>
                            <input
                                type="number"
                                placeholder="Bytes"
                                value={filterMinSize}
                                onChange={(e) => setFilterMinSize(e.target.value)}
                                className="input-field !py-2.5 !text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                <SortDesc className="w-3 h-3" /> Sort By
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="input-field !py-2.5 !text-sm appearance-none"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="size_desc">Largest First</option>
                            </select>
                        </div>
                    </div>
                    <div className="mt-6 flex gap-4">
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-4 py-1.5 text-xs text-slate-300 hover:bg-white/10 transition-colors"
                        >
                            <option value="">All Statuses</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                        </select>
                        <select 
                            value={filterSensitivity}
                            onChange={(e) => setFilterSensitivity(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg px-4 py-1.5 text-xs text-slate-300 hover:bg-white/10 transition-colors"
                        >
                            <option value="">All Safety Levels</option>
                            <option value="safe">Safe Only</option>
                            <option value="flagged">Flagged</option>
                        </select>
                        <button 
                            onClick={() => {
                                setFilterStatus('');
                                setFilterSensitivity('');
                                setFilterCategory('');
                                setFilterStartDate('');
                                setFilterEndDate('');
                                setFilterMinSize('');
                            }}
                            className="text-xs text-indigo-400 hover:text-white font-bold tracking-tight transition-colors"
                        >
                            Reset All
                        </button>
                    </div>
                </div>
            )}

            {/* Video Player Modal */}
            {selectedVideoId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 backdrop-blur-3xl bg-[#020617]/90 animate-in">
                    <div className="max-w-6xl w-full glass-card border-white/20 overflow-hidden shadow-[0_0_100px_rgba(79,70,229,0.2)]">
                        <div className="p-6 flex justify-between items-center bg-white/5 border-b border-white/5">
                            <h3 className="text-xl font-bold flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <Play className="w-4 h-4 fill-current" />
                                </div>
                                Secure Stream
                            </h3>
                            <button 
                                onClick={() => setSelectedVideoId(null)}
                                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/5 hover:bg-red-500/20 hover:text-red-400 transition-all duration-300"
                            >
                                <Trash2 className="w-5 h-5 rotate-45" />
                            </button>
                        </div>
                        <div className="p-2 sm:p-8">
                            <VideoPlayer videoId={selectedVideoId} />
                        </div>
                    </div>
                </div>
            )}

            {/* Library Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredAndSortedVideos.map((video) => (
                    <div key={video._id} className="glass-card overflow-hidden group hover:scale-[1.02] hover:border-indigo-500/30 transition-all duration-500 flex flex-col">
                        <div className="h-52 bg-slate-900 relative overflow-hidden">
                            {video.thumbnail ? (
                                <img
                                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/uploads/${video.thumbnail}`}
                                    alt={video.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:blur-[2px] opacity-70 group-hover:opacity-100"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-800/50">
                                    <Play className="w-12 h-12 text-slate-700 group-hover:text-indigo-600 transition-colors duration-500" />
                                </div>
                            )}

                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-indigo-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                                {video.status === 'completed' && video.sensitivityStatus === 'safe' && (
                                    <button
                                        onClick={() => setSelectedVideoId(video._id)}
                                        className="w-14 h-14 bg-white text-indigo-600 rounded-full flex items-center justify-center shadow-xl transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75 hover:scale-110 active:scale-95"
                                    >
                                        <Play className="w-6 h-6 fill-current" />
                                    </button>
                                )}
                            </div>

                            <div className="absolute top-4 right-4 z-10">
                                <StatusBadge status={video.status} sensitivity={video.sensitivityStatus} />
                            </div>

                            {video.status === 'processing' && (
                                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10 overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                                        style={{ width: `${video.progress || 0}%` }}
                                    ></div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 flex-1 flex flex-col relative">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">{video.category || 'Media'}</p>
                                    <h4 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors truncate max-w-[200px]">{video.title}</h4>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDeleteVideo(video._id); }}
                                    className="p-2 rounded-lg bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            
                            <p className="text-sm text-slate-400 line-clamp-2 mb-6 h-10">{video.description || 'No description provided'}</p>

                            <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-[10px] text-slate-300">
                                        {video.uploader?.username?.[0] || '?'}
                                    </div>
                                    <span className="text-xs font-medium text-slate-400">{video.uploader?.username}</span>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Uploaded</span>
                                    <span className="text-xs font-bold text-slate-300">{new Date(video.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {filteredAndSortedVideos.length === 0 && (
                    <div className="col-span-full py-20 glass-card flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                            <ExternalLink className="w-10 h-10 text-slate-700" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">No Content Found</h3>
                        <p className="text-slate-500 max-w-sm">Adjust your filters or upload some new media to populate your secure library.</p>
                        <button 
                            onClick={() => {
                                setFilterStatus('');
                                setFilterSensitivity('');
                                setFilterCategory('');
                            }}
                            className="mt-6 text-sm font-bold text-indigo-400 hover:text-white transition-colors"
                        >
                            Reset Active Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
