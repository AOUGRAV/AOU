import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Search, UserPlus } from 'lucide-react';

const AdminUsers: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [newUser, setNewUser] = useState({
        full_name: '',
        university_id: '', // This will be username
        role: 'student',
        password: ''
    });
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setUsers(data);
        setLoading(false);
    };

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);

        try {
            // Logic to create user with ID@gravity.local
            const email = `${newUser.university_id}@gravity.local`;

            // 1. Create Login Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password: newUser.password,
                options: {
                    data: {
                        full_name: newUser.full_name,
                        role: newUser.role,
                        university_id: newUser.university_id
                    }
                }
            });

            if (authError) throw authError;

            // 2. Profile is auto-created by triggers usually, but if we don't have triggers, we insert manually
            // Since we set up RLS policies that might restrict "inserting for others", 
            // usually Admin needs a "Service Role" to create users properly without login out.
            // However, for this MVP CLIENT-SIDE admin panel, allow inserting into profiles if policy allows.

            // NOTE: In a real secure app, user creation is done via Edge Function. 
            // Here assuming we rely on the Signup to auto-trigger profile or successful manual insert.

            if (authData.user) {
                const { error: profileError } = await supabase.from('profiles').insert({
                    id: authData.user.id,
                    email,
                    full_name: newUser.full_name,
                    role: newUser.role,
                    university_id: newUser.university_id,
                });
                if (profileError) console.error('Profile creation warning:', profileError);
            }

            setNewUser({ full_name: '', university_id: '', role: 'student', password: '' });
            fetchUsers();
            alert('User created successfully!');
        } catch (error: any) {
            alert('Error: ' + error.message);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">User Management</h1>

            {/* Create User Form */}
            <div className="card bg-[var(--surface)] p-6 rounded-xl border border-[var(--border)]">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <UserPlus size={20} /> Add New User
                </h2>
                <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                    <div className="col-span-1">
                        <label className="block text-sm mb-1">Full Name</label>
                        <input
                            className="input"
                            required
                            value={newUser.full_name}
                            onChange={e => setNewUser({ ...newUser, full_name: e.target.value })}
                            placeholder="Ex: Ahmed Ali"
                        />
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm mb-1">ID / Username</label>
                        <input
                            className="input"
                            required
                            value={newUser.university_id}
                            onChange={e => setNewUser({ ...newUser, university_id: e.target.value })}
                            placeholder="Ex: 2024001"
                        />
                    </div>
                    <div>
                        <label className="block text-sm mb-1">Role</label>
                        <select
                            className="input"
                            value={newUser.role}
                            onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                        >
                            <option value="student">Student</option>
                            <option value="supervisor">Supervisor</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <div className="col-span-1">
                        <label className="block text-sm mb-1">Password</label>
                        <input
                            type="password"
                            className="input"
                            required
                            value={newUser.password}
                            onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                            placeholder="******"
                        />
                    </div>
                    <button disabled={isCreating} className="btn btn-primary h-[42px]">
                        {isCreating ? 'Adding...' : <><Plus size={18} /> Add User</>}
                    </button>
                </form>
            </div>

            {/* Users List */}
            <div className="card overflow-hidden p-0 border border-[var(--border)] rounded-xl">
                <div className="p-4 border-b border-[var(--border)] bg-[var(--surface-secondary)]">
                    <h3 className="font-semibold">All Users</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[var(--surface-secondary)] text-[var(--text-secondary)]">
                            <tr>
                                <th className="p-4">Name</th>
                                <th className="p-4">ID/Username</th>
                                <th className="p-4">Role</th>
                                <th className="p-4">Joined</th>
                                <th className="p-4">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border)]">
                            {users.map(u => (
                                <tr key={u.id} className="hover:bg-[var(--surface-hover)]">
                                    <td className="p-4 font-medium">{u.full_name}</td>
                                    <td className="p-4 font-mono">{u.university_id}</td>
                                    <td className="p-4">
                                        <span className={`badge ${u.role === 'admin' ? 'badge-error' : (u.role === 'supervisor' ? 'badge-warning' : 'badge-info')}`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-[var(--text-tertiary)]">
                                        {new Date(u.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="p-4">
                                        <button className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && !loading && (
                                <tr><td colSpan={5} className="p-8 text-center text-[var(--text-secondary)]">No users found.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminUsers;
