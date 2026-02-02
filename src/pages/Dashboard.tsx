import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { BookOpen, UserCheck, Clock, Award } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { profile } = useAuth();
    const [stats, setStats] = useState({
        courses: 0,
        attendance: 0,
        assignments: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            if (!profile?.id) return;

            // Count enrolled courses
            const { count: coursesCount } = await supabase
                .from('enrollments')
                .select('*', { count: 'exact', head: true })
                .eq('student_id', profile.id);

            // Approximate stats for now
            setStats({
                courses: coursesCount || 0,
                attendance: 95, // Placeholder logic
                assignments: 2  // Placeholder logic
            });
        };

        fetchStats();
    }, [profile]);

    return (
        <div className="space-y-6">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-indigo-600">
                        Dashboard
                    </h1>
                    <p className="text-[var(--text-secondary)] mt-1">Overview of your academic progress</p>
                </div>
                <div className="text-sm font-medium px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
                    Fall Semester 2025-2026
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Enrolled Courses"
                    value={stats.courses}
                    icon={BookOpen}
                    color="bg-blue-500"
                />
                <StatCard
                    title="Attendance Rate"
                    value={`${stats.attendance}%`}
                    icon={UserCheck}
                    color="bg-emerald-500"
                />
                <StatCard
                    title="Next Class"
                    value="10:00 AM"
                    sub="Web Engineering"
                    icon={Clock}
                    color="bg-orange-500"
                />
                <StatCard
                    title="Pending Tasks"
                    value={stats.assignments}
                    icon={Award}
                    color="bg-purple-500"
                />
            </div>

            {/* Recent Activity Section */}
            <div className="grid lg:grid-cols-3 gap-6 pt-4">
                <div className="lg:col-span-2 bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border)] shadow-sm">
                    <h2 className="text-lg font-bold mb-4">Course Schedule</h2>
                    <div className="flex items-center justify-center h-48 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400">
                        <p>No classes scheduled for today</p>
                    </div>
                </div>

                <div className="bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border)] shadow-sm">
                    <h2 className="text-lg font-bold mb-4">Announcements</h2>
                    <div className="space-y-4">
                        {[1, 2].map((i) => (
                            <div key={i} className="p-3 rounded-lg bg-[var(--surface-hover)] border border-[var(--border)]">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                    <span className="text-xs font-semibold text-[var(--text-secondary)]">2 hours ago</span>
                                </div>
                                <p className="text-sm font-medium">Midterm exams schedule has been released.</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

interface StatCardProps {
    title: string;
    value: string | number;
    sub?: string;
    icon: any;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, sub, icon: Icon, color }) => (
    <div className="bg-[var(--surface)] p-6 rounded-2xl border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity ${color} rounded-bl-3xl`}>
            <Icon size={48} className="text-white" />
        </div>
        <div className="relative z-10">
            <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center text-white mb-4 shadow-lg shadow-blue-500/20`}>
                <Icon size={20} />
            </div>
            <p className="text-[var(--text-secondary)] text-sm font-medium">{title}</p>
            <h3 className="text-2xl font-bold mt-1 text-[var(--text-primary)]">{value}</h3>
            {sub && <p className="text-xs text-[var(--text-secondary)] mt-1">{sub}</p>}
        </div>
    </div>
);

export default Dashboard;
