import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Trash2, Users, Shield, Mail, User as UserIcon, Calendar, Lock, Search, Filter } from 'lucide-react';

interface User {
    _id: string;
    username: string;
    email: string;
    role: string;
    createdAt: string;
}

const AdminUsers = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [roleFilter, setRoleFilter] = useState('');

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/users');
            setUsers(data);
        } catch (error) {
            console.error('Failed to fetch users', error);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this user? This action is irreversible.')) {
            try {
                await api.delete(`/users/${id}`);
                setUsers(users.filter(user => user._id !== id));
            } catch (error) {
                console.error('Failed to delete user', error);
            }
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             user.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesRole = roleFilter === '' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    const RoleBadge = ({ role }: { role: string }) => {
        const styles: Record<string, string> = {
            admin: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.1)]',
            editor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
            viewer: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
        };

        const currentStyle = styles[role] || styles.viewer;

        return (
            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${currentStyle}`}>
                {role === 'admin' && <Lock className="w-3 h-3" />}
                {role}
            </span>
        );
    };

    return (
        <div className="space-y-10 animate-in mb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                <div>
                    <h2 className="text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
                        <Users className="w-8 h-8 text-indigo-500" />
                        Command Center
                    </h2>
                    <p className="mt-2 text-slate-400">Total identities registered: {users.length}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="glass-card p-6 border-white/5 flex flex-col md:flex-row gap-6 shadow-2xl">
                <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search identities by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field pl-12 h-14"
                    />
                </div>
                <div className="md:w-64 relative group">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="input-field pl-12 h-14 appearance-none cursor-pointer"
                    >
                        <option value="">All Roles</option>
                        <option value="admin">Administrators</option>
                        <option value="editor">Editors</option>
                        <option value="viewer">Viewers</option>
                    </select>
                </div>
            </div>

            {/* User List Containers */}
            <div className="glass-card overflow-hidden border-white/5 shadow-2xl">
                <div className="p-6 bg-white/5 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <Shield className="w-4 h-4 text-white" />
                        </div>
                        Identity Management
                    </h3>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-widest hidden sm:block">
                        Showing {filteredUsers.length} of {users.length}
                    </div>
                </div>

                <div className="divide-y divide-white/5">
                    {filteredUsers.map((user) => (
                        <div key={user._id} className="p-6 group hover:bg-white/[0.02] transition-colors flex flex-col sm:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-5 flex-1 w-full">
                                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center text-xl font-bold text-indigo-400 border border-white/10 group-hover:border-indigo-500/30 transition-colors shrink-0">
                                    {user.username[0].toUpperCase()}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-lg font-bold text-white mb-1 flex items-center gap-2 flex-wrap">
                                        {user.username}
                                        <RoleBadge role={user.role} />
                                    </h4>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                                        <div className="flex items-center gap-1.5 truncate">
                                            <Mail className="w-3.5 h-3.5" />
                                            {user.email}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar className="w-3.5 h-3.5" />
                                            Joined {new Date(user.createdAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                {user.role !== 'admin' ? (
                                    <button
                                        onClick={() => handleDelete(user._id)}
                                        className="w-12 h-12 flex items-center justify-center rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300"
                                        title="Revoke Access"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-white/5 text-slate-600 cursor-not-allowed border border-white/5">
                                        <Lock className="w-5 h-5" />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {filteredUsers.length === 0 && (
                        <div className="py-32 flex flex-col items-center justify-center text-center">
                            <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                                <UserIcon className="w-10 h-10 text-slate-700" />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">No identities located</h3>
                            <p className="text-slate-500 max-sm px-6">We couldn't find any users matching your current search or filter criteria.</p>
                            <button 
                                onClick={() => { setSearchTerm(''); setRoleFilter(''); }}
                                className="mt-8 btn-primary !bg-white/5 hover:!bg-white/10 !text-indigo-400 !border !border-white/10"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminUsers;
