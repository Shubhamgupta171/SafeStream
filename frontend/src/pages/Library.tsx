import { useEffect, useState } from 'react';
import api from '../api/axios';
import VideoPlayer from '../components/VideoPlayer';
import { Play, Clock, Search, Filter, Box, User, Trash2, Globe } from 'lucide-react';

interface Video {
    _id: string;
    title: string;
    description: string;
    uploader: {
        username: string;
    };
    createdAt: string;
    size?: number;
    category?: string;
    thumbnail?: string;
}

const Library = () => {
    const [videos, setVideos] = useState<Video[]>([]);
    const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
    const [filterCategory, setFilterCategory] = useState<string>('');
    const [searchTerm, setSearchTerm] = useState<string>('');

    const fetchVideos = async () => {
        try {
            const params = new URLSearchParams();
            params.append('public', 'true');
            if (filterCategory) params.append('category', filterCategory);

            const { data } = await api.get(`/videos?${params.toString()}`);
            setVideos(data.reverse());
        } catch (error) {
            console.error('Failed to fetch videos', error);
        }
    };

    useEffect(() => {
        fetchVideos();
    }, [filterCategory]);

    const filteredVideos = videos.filter(video =>
        video.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-10 animate-in mb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div>
                    <h2 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                        <Globe className="w-8 h-8 text-indigo-500" />
                        Community Hub
                    </h2>
                    <p className="mt-2 text-slate-400">Public contributions from the SafeStream network</p>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-6 border-white/5 flex flex-col md:flex-row gap-6 shadow-2xl">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search the archive..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-12 h-14"
                    />
                </div>
                <div className="md:w-72 relative group">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                        type="text"
                        placeholder="Filter category..."
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="input-field pl-12 h-14"
                    />
                </div>
            </div>

            {/* Video Player Modal */}
            {selectedVideoId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10 backdrop-blur-3xl bg-[#020617]/90 animate-in">
                    <div className="max-w-6xl w-full glass-card border-white/20 overflow-hidden shadow-[0_0_100px_rgba(79,70,229,0.2)]">
                        <div className="p-6 flex justify-between items-center bg-white/5 border-b border-white/5">
                            <h3 className="text-xl font-bold flex items-center gap-3">
                                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                    <Play className="w-4 h-4 fill-current" />
                                </div>
                                Community Stream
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

            {/* Content View */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredVideos.map((video) => (
                    <div 
                        key={video._id} 
                        className="glass-card overflow-hidden group hover:-translate-y-2 transition-all duration-500 cursor-pointer border-white/5"
                        onClick={() => setSelectedVideoId(video._id)}
                    >
                        <div className="h-52 bg-slate-900 relative overflow-hidden">
                            {video.thumbnail ? (
                                <img
                                    src={`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/uploads/${video.thumbnail}`}
                                    alt={video.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-800/50">
                                    <Play className="w-12 h-12 text-slate-700 group-hover:text-indigo-600 transition-all duration-500 transform group-hover:scale-125" />
                                </div>
                            )}
                            
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-900/40">
                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-indigo-600 shadow-xl">
                                    <Play className="w-5 h-5 fill-current" />
                                </div>
                            </div>

                            <div className="absolute top-4 right-4 z-10">
                                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                                    {video.category || 'Clip'}
                                </span>
                            </div>
                        </div>

                        <div className="p-6">
                            <h4 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-indigo-400 transition-colors capitalize">
                                {video.title}
                            </h4>
                            <p className="text-sm text-slate-400 line-clamp-2 h-10 mb-6">
                                {video.description || 'Secure public broadcast from the SafeStream network.'}
                            </p>

                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center">
                                        <User className="w-4 h-4 text-indigo-400" />
                                    </div>
                                    <span className="text-xs font-bold text-slate-300">{video.uploader?.username}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-slate-500">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="text-[10px] font-bold uppercase">{new Date(video.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredVideos.length === 0 && (
                    <div className="col-span-full py-32 glass-card flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                            <Box className="w-10 h-10 text-slate-700" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-2">No Results Found</h3>
                        <p className="text-slate-500 max-w-sm">We couldn't find any community posts matching your current search parameters.</p>
                        <button 
                            onClick={() => { setSearchTerm(''); setFilterCategory(''); }}
                            className="mt-8 btn-primary !bg-white/5 hover:!bg-white/10 !text-indigo-400 !border !border-white/10"
                        >
                            Reset Discovery
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Library;
