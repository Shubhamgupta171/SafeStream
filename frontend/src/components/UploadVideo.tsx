import { useState, useRef } from 'react';
import api from '../api/axios';
import { Upload, X, CheckCircle, AlertCircle, Play } from 'lucide-react';

interface UploadVideoProps {
    onUploadSuccess: () => void;
}

const UploadVideo: React.FC<UploadVideoProps> = ({ onUploadSuccess }) => {
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [message, setMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim() || !file) {
            setMessage('Please select a video file and enter a title.');
            setIsSuccess(false);
            return;
        }

        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', title);
        formData.append('description', description);
        if (category) formData.append('category', category);

        setUploading(true);
        setUploadProgress(0);
        setMessage('');
        setIsSuccess(false);

        try {
            await api.post('/videos', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
                    setUploadProgress(percentCompleted);
                },
            });
            setMessage('Video uploaded successfully! Processing started.');
            setIsSuccess(true);
            setFile(null);
            setTitle('');
            setDescription('');
            setCategory('');
            onUploadSuccess();
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || (error.response?.data?.errors && error.response.data.errors[0]?.msg) || 'Upload failed';
            setMessage(errorMsg);
            setIsSuccess(false);
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="glass-card p-8 border-white/5 shadow-indigo-500/5 transition-all duration-500 hover:shadow-indigo-500/10 mb-10 overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <Upload className="w-32 h-32 text-white" />
            </div>

            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 bg-indigo-600/20 rounded-xl flex items-center justify-center border border-indigo-500/30">
                        <Upload className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">Upload Content</h3>
                        <p className="text-sm text-slate-400">Add new video to your secure vault</p>
                    </div>
                </div>

                <form onSubmit={handleUpload} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Video Title</label>
                                <input
                                    type="text"
                                    required
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="input-field"
                                    placeholder="Enter a descriptive title"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Category</label>
                                <input
                                    type="text"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="input-field"
                                    placeholder="e.g. Education, Tutorials"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1">Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="input-field min-h-[100px] resize-none"
                                    placeholder="Describe the content briefly..."
                                />
                            </div>
                        </div>

                        <div className="flex flex-col">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider ml-1 mb-1.5">Video File</label>
                            <div
                                className={`flex-1 flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all duration-300 relative ${
                                    dragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 hover:border-white/20 bg-white/5'
                                }`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                            >
                                {file ? (
                                    <div className="flex flex-col items-center animate-in text-center">
                                        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30 mb-4 animate-bounce">
                                            <Play className="w-8 h-8 text-white fill-current" />
                                        </div>
                                        <p className="text-sm font-bold text-white max-w-[200px] truncate">{file.name}</p>
                                        <p className="text-xs text-slate-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        <button 
                                            type="button" 
                                            onClick={() => setFile(null)} 
                                            className="mt-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 text-xs font-bold transition-all"
                                        >
                                            <X className="w-3 h-3" /> Change File
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center">
                                        <Upload className="mx-auto h-12 w-12 text-slate-500 group-hover:text-indigo-400 transition-colors duration-500" />
                                        <div className="mt-4 text-sm text-slate-400">
                                            <label htmlFor="file-upload" className="font-bold text-white hover:text-indigo-400 cursor-pointer transition-colors">
                                                Click to upload
                                            </label>
                                            <span className="mx-1">or drag and drop</span>
                                        </div>
                                        <p className="text-xs text-slate-600 mt-2">MP4, WebM up to 100MB</p>
                                        <input id="file-upload" type="file" className="hidden" ref={inputRef} onChange={handleChange} accept="video/*" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {uploading && (
                        <div className="space-y-3 animate-in">
                            <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest">
                                <span className="text-indigo-400">Uploading Content...</span>
                                <span className="text-white">{uploadProgress}%</span>
                            </div>
                            <div className="w-full bg-white/5 rounded-full h-3 p-1 border border-white/5">
                                <div 
                                    className="bg-gradient-to-r from-indigo-600 to-purple-500 h-full rounded-full transition-all duration-300 relative shadow-[0_0_15px_rgba(79,70,229,0.5)]" 
                                    style={{ width: `${uploadProgress}%` }}
                                >
                                    <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {message && (
                        <div className={`p-4 rounded-xl text-sm flex items-center gap-3 animate-in ${
                            isSuccess ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
                        }`}>
                            {isSuccess ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                            {message}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={uploading}
                        className={`btn-primary w-full py-4 text-base font-bold tracking-wide relative overflow-hidden group/btn ${
                            uploading ? 'opacity-50 cursor-not-allowed grayscale' : ''
                        }`}
                    >
                        {uploading ? (
                            <div className="flex items-center gap-3">
                                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                                请稍候 (Please wait...)
                            </div>
                        ) : (
                            <>
                                <Upload className="w-5 h-5 transition-transform group-hover/btn:-translate-y-1" />
                                Start Secure Upload
                            </>
                        )}
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none"></div>
                    </button>
                </form>
            </div>
        </div>
    );
};

export default UploadVideo;
