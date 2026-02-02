import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Calendar,
    UserCheck,
    LogOut,
    Menu,
    X,
    GraduationCap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Layout: React.FC = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { signOut, profile } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        await signOut();
        navigate('/login');
    };

    // Define navigation items based on roles
    const getNavItems = () => {
        const common = [
            { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
        ];

        if (profile?.role === 'admin') {
            return [
                ...common,
                { to: '/users', icon: UserCheck, label: 'Users & Staff' },
                { to: '/admin/courses', icon: BookOpen, label: 'Course Management' },
                { to: '/assignments', icon: GraduationCap, label: 'Assignments' }, // Admin view
            ];
        }

        if (profile?.role === 'supervisor') {
            return [
                ...common,
                { to: '/attendance', icon: UserCheck, label: 'Attendance' },
                { to: '/assignments', icon: GraduationCap, label: 'Assignments' },
            ];
        }

        // Customer/Student
        return [
            ...common,
            { to: '/courses', icon: BookOpen, label: 'My Courses' },
            { to: '/timetable', icon: Calendar, label: 'Timetable' },
            { to: '/assignments', icon: GraduationCap, label: 'Assignments' },
        ];
    };

    const navItems = getNavItems();

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-[var(--surface)] border-r border-[var(--border)] transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    } lg:relative lg:translate-x-0`}
            >
                <div className="flex flex-col h-full">
                    <div className="p-6 border-b border-[var(--border)] flex items-center gap-3">
                        <div className="w-8 h-8 bg-[var(--primary)] rounded-lg flex items-center justify-center text-white font-bold">
                            A
                        </div>
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                            GRAVITY
                        </span>
                    </div>

                    <div className="p-4">
                        <div className="p-4 bg-blue-50/50 rounded-xl mb-6 border border-blue-100">
                            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Welcome</p>
                            <p className="font-medium text-[var(--text-primary)] truncate">{profile?.full_name || 'Student'}</p>
                        </div>

                        <nav className="space-y-1">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? 'bg-[var(--primary)] text-white shadow-md'
                                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]'
                                        }`
                                    }
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="mt-auto p-4 border-t border-[var(--border)]">
                        <button
                            onClick={handleSignOut}
                            className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <LogOut size={20} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Mobile Header */}
                <header className="lg:hidden p-4 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 -ml-2 text-[var(--text-secondary)]">
                        {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <span className="font-bold">AOU GRAVITY</span>
                    <div className="w-8"></div> {/* Spacer */}
                </header>

                <main className="flex-1 overflow-auto p-4 lg:p-8">
                    <div className="container max-w-6xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>

            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 z-40 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}
        </div>
    );
};

export default Layout;
