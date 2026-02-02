import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, Calendar, Clock, Book } from 'lucide-react';

const AdminCourses: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [semesters, setSemesters] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Form State
    const [newCourse, setNewCourse] = useState({
        code: '',
        title: '',
        credits: 3,
        doctor_name: '',
        day_of_week: 'Sunday',
        time_slot: '08:00 - 10:00',
        location: 'Hall A',
        is_registration_enabled: true
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        // Fetch Courses
        const { data: cData } = await supabase.from('courses').select('*').order('code');
        if (cData) setCourses(cData);
        setLoading(false);
    };

    const handleAddCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const { error } = await supabase.from('courses').insert(newCourse);
            if (error) throw error;

            alert('Course added successfully!');
            setNewCourse({
                code: '', title: '', credits: 3, doctor_name: '',
                day_of_week: 'Sunday', time_slot: '08:00 - 10:00',
                location: 'Hall A', is_registration_enabled: true
            });
            fetchData();
        } catch (err: any) {
            alert('Failed to add course: ' + err.message);
        }
    };

    const deleteCourse = async (id: string) => {
        if (!confirm('Are you sure? This will delete all enrollments too!')) return;
        await supabase.from('courses').delete().eq('id', id);
        fetchData();
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">Course Management</h1>
                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
                    Current Semester: Fall 2025
                </div>
            </div>

            {/* Add Course Form */}
            <div className="card p-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Plus size={20} className="text-green-600" /> Create New Course
                </h2>
                <form onSubmit={handleAddCourse} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-1">
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Course Code</label>
                        <input className="input" required placeholder="CS101" value={newCourse.code} onChange={e => setNewCourse({ ...newCourse, code: e.target.value })} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Course Title</label>
                        <input className="input" required placeholder="Introduction to Computer Science" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Credits</label>
                        <input type="number" className="input" required value={newCourse.credits} onChange={e => setNewCourse({ ...newCourse, credits: parseInt(e.target.value) })} />
                    </div>

                    <div>
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Doctor / Instructor</label>
                        <input className="input" placeholder="Dr. Name" value={newCourse.doctor_name} onChange={e => setNewCourse({ ...newCourse, doctor_name: e.target.value })} />
                    </div>
                    <div>
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Day</label>
                        <select className="input" value={newCourse.day_of_week} onChange={e => setNewCourse({ ...newCourse, day_of_week: e.target.value })}>
                            {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'].map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold uppercase text-[var(--text-tertiary)] mb-1 block">Time Slot</label>
                        <select className="input" value={newCourse.time_slot} onChange={e => setNewCourse({ ...newCourse, time_slot: e.target.value })}>
                            {['08:00 - 10:00', '10:00 - 12:00', '12:00 - 14:00', '14:00 - 16:00', '16:00 - 18:00'].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button type="submit" className="btn btn-primary w-full h-[42px]">Create Course</button>
                    </div>
                </form>
            </div>

            {/* Courses List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map(course => (
                    <div key={course.id} className="card p-5 group hover:border-blue-300 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                            <span className="badge badge-info">{course.code}</span>
                            <div className="flex gap-2">
                                <button onClick={() => deleteCourse(course.id)} className="text-red-400 hover:text-red-600">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                        <h3 className="font-bold text-lg mb-2 line-clamp-2 h-14">{course.title}</h3>

                        <div className="space-y-2 text-sm text-[var(--text-secondary)]">
                            <div className="flex items-center gap-2">
                                <Book size={16} /> <span className="text-[var(--text-primary)]">{course.doctor_name || 'TBA'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Calendar size={16} /> <span>{course.day_of_week}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock size={16} /> <span>{course.time_slot}</span>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-[var(--border)] flex justify-between items-center">
                            <span className={`text-xs font-bold ${course.is_registration_enabled ? 'text-green-600' : 'text-red-500'}`}>
                                {course.is_registration_enabled ? 'OPEN FOR REGISTRATION' : 'CLOSED'}
                            </span>
                            <span className="text-xs text-[var(--text-tertiary)]">{course.credits} Credits</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminCourses;
