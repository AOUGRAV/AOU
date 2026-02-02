import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Check, AlertTriangle, Database, Shield } from 'lucide-react';

const Setup: React.FC = () => {
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [logs, setLogs] = useState<string[]>([]);
    const [adminCreated, setAdminCreated] = useState(false);

    const log = (msg: string) => setLogs(prev => [...prev, `${new Date().toLocaleTimeString()} - ${msg}`]);

    const runSetup = async () => {
        setStatus('loading');
        setLogs([]);
        log('Starting system initialization...');

        try {
            // 1. Create Admin User
            // We use @gravity.local as a hidden domain to support username-based login
            const HIDDEN_EMAIL = 'aouadmin@gravity.local';

            log(`Attempting to create Admin Account for username: 'aouadmin'...`);

            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: HIDDEN_EMAIL,
                password: 'Aou@676',
                options: {
                    data: {
                        full_name: 'System Administrator',
                        role: 'admin',
                        username: 'aouadmin'
                    }
                }
            });

            if (authError) {
                if (authError.message.includes('already registered')) {
                    log('⚠️ Admin account already exists. Verifying permissions...');
                    // Try to sign in
                    const { data: loginData } = await supabase.auth.signInWithPassword({
                        email: HIDDEN_EMAIL,
                        password: 'Aou@676'
                    });
                    if (loginData.user) {
                        const { error: profileError } = await supabase.from('profiles').upsert({
                            id: loginData.user.id,
                            email: HIDDEN_EMAIL,
                            full_name: 'System Administrator',
                            role: 'admin',
                            university_id: 'aouadmin' // Treating university_id as username for admin
                        });
                        if (profileError) {
                            log(`❌ Failed to update admin profile: ${profileError.message}`);
                        } else {
                            log('✅ Admin permissions verified/updated.');
                            setAdminCreated(true);
                        }
                    }
                } else {
                    log(`❌ Auth Error: ${authError.message}`);
                    throw authError;
                }
            } else if (authData.user) {
                log('✅ Admin Account Created in Auth System.');

                // 2. Create Profile Entry
                log('Creating Admin Profile...');
                const { error: profileError } = await supabase.from('profiles').insert({
                    id: authData.user.id,
                    email: 'aouadmin@aou.edu.sa',
                    full_name: 'System Administrator',
                    role: 'admin',
                    university_id: 'ADMIN001'
                });

                if (profileError) {
                    log(`❌ Profile Error: ${profileError.message}`);
                } else {
                    log('✅ Admin Profile Created Successfully.');
                    setAdminCreated(true);
                }
            }

            setStatus('success');
            log('🎉 Setup process completed!');

        } catch (err: any) {
            console.error(err);
            setStatus('error');
            log(`❌ CRITICAL FAILURE: ${err.message}`);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--background)] flex items-center justify-center p-4">
            <div className="w-full max-w-2xl bg-[var(--surface)] text-[var(--text-primary)] rounded-2xl shadow-xl border border-[var(--border)] p-8">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                        <Database size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">System Setup & Initialization</h1>
                        <p className="text-[var(--text-secondary)]">Create database tables and admin account</p>
                    </div>
                </div>

                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl border border-yellow-200 mb-6 flex items-start gap-3">
                    <AlertTriangle className="shrink-0 mt-0.5" size={20} />
                    <div className="text-sm">
                        NOTE: Supabase tables must be created via SQL Editor first!. This tool only handles <strong>Admin Account Creation</strong>.
                        <br />
                        Tables cannot be created from client-side for security reasons.
                    </div>
                </div>

                <div className="mb-6 p-4 bg-[var(--surface-secondary)] rounded-xl border border-[var(--border)] font-mono text-xs h-64 overflow-y-auto">
                    {logs.length === 0 ? (
                        <span className="text-[var(--text-tertiary)]">Waiting to start...</span>
                    ) : (
                        logs.map((L, i) => <div key={i} className="mb-1">{L}</div>)
                    )}
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={runSetup}
                        disabled={status === 'loading' || status === 'success'}
                        className={`btn btn-lg w-full ${status === 'success' ? 'btn-success' : 'btn-primary'}`}
                    >
                        {status === 'loading' ? 'Initializing...' : (status === 'success' ? 'Completed' : 'Initialize Admin')}
                    </button>
                </div>

                {adminCreated && (
                    <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
                        <h3 className="font-bold flex items-center gap-2 text-green-800 mb-2">
                            <Shield size={18} /> Admin Credentials
                        </h3>
                        <p className="text-sm text-green-700">
                            <strong>Username:</strong> aouadmin<br />
                            <strong>Password:</strong> Aou@676
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Setup;
