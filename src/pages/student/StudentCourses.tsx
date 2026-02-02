import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle, AlertCircle, PlusCircle, Trash, Clock, Calendar } from 'lucide-react';

const StudentCourses: React.FC = () => {
    const { profile } = useAuth();
    const [availableCourses, setAvailableCourses] = useState<any[]>([]);
    const [myEnrollments, setMyEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'my-courses' | 'register'>('my-courses');

    useEffect(() => {
        if (profile) loadData();
    }, [profile]);

    const loadData = async () => {
        setLoading(true);
        // Load Available Courses
        const { data: courses } = await supabase
            .from('courses')
            .select('*')
            .eq('is_registration_enabled', true)
            .order('code');

        if (courses) setAvailableCourses(courses);

        // Load My Enrollments
        const { data: enrolls } = await supabase
            .from('enrollments')
            .select('*, course:courses(*)')
            .eq('student_id', profile?.id);

        if (enrolls) setMyEnrollments(enrolls);
        setLoading(false);
    };

    const registerCourse = async (courseId: string) => {
        try {
            // Check if already enrolled
            const exists = myEnrollments.find(e => e.course_id === courseId);
            if (exists) return alert('Already enrolled!');

            const { error } = await supabase.from('enrollments').insert({
                student_id: profile?.id,
                course_id: courseId
            });

            if (error) throw error;
            loadData(); // Reload
            setActiveTab('my-courses');
        } catch (err: any) {
            alert('Registration Failed: ' + err.message);
        }
    };

    const dropCourse = async (enrollmentId: string) => {
        if (!confirm('Drop this course?')) return;
        await supabase.from('enrollments').delete().eq('id', enrollmentId);
        loadData();
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex gap-4 border-b border-[var(--border)] mb-6">
                <button
                    onClick={() => setActiveTab('my-courses')}
                    className={`pb-3 px-4 font-medium transition-colors ${activeTab === 'my-courses' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                >
                    My Timetable & Courses
                </button>
                <button
                    onClick={() => setActiveTab('register')}
                    className={`pb-3 px-4 font-medium transition-colors ${activeTab === 'register' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                >
                    Register Courses
                </button>
            </div>

            {activeTab === 'my-courses' ? (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold">Current Enrollments</h2>

                    {myEnrollments.length === 0 ? (
                        <div className="p-8 text-center border border-dashed border-[var(--text-tertiary)] rounded-xl text-[var(--text-secondary)]">
                            You have not registered for any courses yet.
                            <br />
                            <button onClick={() => setActiveTab('register')} className="text-[var(--primary)] font-bold mt-2 hover:underline">Go to Registration</button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {myEnrollments.map((en) => (
                                <div key={en.id} className="relative card p-5 border-l-4 border-l-[var(--primary)] bg-[var(--surface)]">
                                    <div className="absolute top-4 right-4">
                                        <button onClick={() => dropCourse(en.id)} className="text-red-400 hover:text-red-600 p-1">
                                            <Trash size={16} />
                                        </button>
                                    </div>
                                    <h3 className="font-bold text-lg">{en.course.title}</h3>
                                    <p className="text-sm font-mono text-[var(--text-secondary)] mb-3">{en.course.code}</p>

                                    <div className="flex gap-4 text-sm mt-4">
                                        <div className="flex items-center gap-1.5 bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                                            <Calendar size={14} /> {en.course.day_of_week}
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-orange-50 text-orange-700 px-3 py-1 rounded-full">
                                            <Clock size={14} /> {en.course.time_slot}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-6">
                    <h2 className="text-xl font-bold">Available Courses</h2>
                    <div className="overflow-hidden rounded-xl border border-[var(--border)] shadow-sm">
                        <table className="w-full text-left text-sm bg-[var(--surface)]">
                            <thead className="bg-[var(--surface-secondary)]">
                                <tr>
                                    <th className="p-4">Code</th>
                                    <th className="p-4">Title</th>
                                    <th className="p-4">Doctor</th>
                                    <th className="p-4">Schedule</th>
                                    <th className="p-4 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {availableCourses.map(course => {
                                    const isEnrolled = myEnrollments.some(e => e.course_id === course.id);
                                    return (
                                        <tr key={course.id} className="hover:bg-[var(--surface-hover)]">
                                            <td className="p-4 font-mono font-medium">{course.code}</td>
                                            <td className="p-4 font-bold max-w-xs">{course.title}</td>
                                            <td className="p-4 text-[var(--text-secondary)]">{course.doctor_name || 'TBA'}</td>
                                            <td className="p-4">
                                                <div className="flex flex-col text-xs">
                                                    <span className="font-semibold">{course.day_of_week}</span>
                                                    <span className="text-[var(--text-tertiary)]">{course.time_slot}</span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                {isEnrolled ? (
                                                    <span className="inline-flex items-center gap-1 text-green-600 font-bold text-xs px-3 py-1 rounded-full bg-green-50">
                                                        <CheckCircle size={14} /> Registered
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => registerCourse(course.id)}
                                                        className="btn btn-sm btn-primary"
                                                    >
                                                        <PlusCircle size={16} /> Register
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentCourses;
