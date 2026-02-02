import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { UserCheck, Calendar, Check, X, Search, Save, Clock } from 'lucide-react';

const AdminAttendance: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [attendanceMap, setAttendanceMap] = useState<{ [key: string]: string }>({});
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse && selectedDate) {
            loadAttendanceSheet();
        }
    }, [selectedCourse, selectedDate]);

    const loadCourses = async () => {
        const { data } = await supabase.from('courses').select('id, code, title').order('code');
        if (data) setCourses(data);
    };

    const loadAttendanceSheet = async () => {
        setLoading(true);
        setSaved(false);
        // 1. Get Students enrolled in this course
        const { data: enr } = await supabase
            .from('enrollments')
            .select('student_id, student:profiles(id, full_name, university_id)')
            .eq('course_id', selectedCourse)
            .order('created_at'); // You might want to order by student name ideally

        if (enr) setEnrollments(enr);

        // 2. Get existing attendance for this date
        const { data: att } = await supabase
            .from('attendance')
            .select('student_id, status')
            .eq('course_id', selectedCourse)
            .eq('date', selectedDate);

        const map: { [key: string]: string } = {};
        if (att) {
            att.forEach(a => map[a.student_id] = a.status);
        } else {
            // Default all to present if new? Or leave empty? Let's leave empty.
        }
        setAttendanceMap(map);
        setLoading(false);
    };

    const markStatus = (studentId: string, status: 'present' | 'absent' | 'late') => {
        setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
        setSaved(false);
    };

    const saveAttendance = async () => {
        try {
            const updates = enrollments.map(enRoll => ({
                student_id: enRoll.student_id,
                course_id: selectedCourse,
                date: selectedDate,
                status: attendanceMap[enRoll.student_id] || 'present' // Default to present if checked
            }));

            const { error } = await supabase.from('attendance').upsert(updates, { onConflict: 'student_id, course_id, date' });
            if (error) throw error;

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err: any) {
            alert('Failed to save: ' + err.message);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <UserCheck className="text-[var(--primary)]" /> Attendance Management
            </h1>

            <div className="card md:flex items-end gap-4 p-5 border border-[var(--border)] bg-[var(--surface)]">
                <div className="flex-1 w-full mb-4 md:mb-0">
                    <label className="block text-sm font-bold mb-1">Select Course</label>
                    <select className="input" value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}>
                        <option value="">-- Choose Course --</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
                    </select>
                </div>
                <div className="w-full md:w-48 mb-4 md:mb-0">
                    <label className="block text-sm font-bold mb-1">Date</label>
                    <div className="relative">
                        <Calendar size={16} className="absolute left-3 top-3 text-[var(--text-tertiary)]" />
                        <input
                            type="date"
                            className="input pl-10"
                            value={selectedDate}
                            onChange={e => setSelectedDate(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {selectedCourse ? (
                <div className="card p-0 overflow-hidden border border-[var(--border)]">
                    <div className="p-4 bg-[var(--surface-secondary)] border-b border-[var(--border)] flex justify-between items-center">
                        <h3 className="font-bold">Student List ({enrollments.length})</h3>
                        <div className="flex gap-3">
                            {saved && <span className="text-green-600 flex items-center gap-1 text-sm font-bold animate-pulse"><Check size={16} /> Saved!</span>}
                            <button onClick={saveAttendance} className="btn btn-primary btn-sm">
                                <Save size={16} /> Save Changes
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[var(--surface-secondary)]">
                                <tr>
                                    <th className="p-4 w-16">#</th>
                                    <th className="p-4">Student Name</th>
                                    <th className="p-4">ID</th>
                                    <th className="p-4 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border)]">
                                {enrollments.map((en, idx) => {
                                    const status = attendanceMap[en.student_id] || '';
                                    return (
                                        <tr key={en.student_id} className="hover:bg-[var(--surface-hover)] transition-colors">
                                            <td className="p-4 text-[var(--text-tertiary)]">{idx + 1}</td>
                                            <td className="p-4 font-medium">{en.student?.full_name}</td>
                                            <td className="p-4 font-mono text-[var(--text-secondary)]">{en.student?.university_id}</td>
                                            <td className="p-4">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        onClick={() => markStatus(en.student_id, 'present')}
                                                        className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${status === 'present' ? 'bg-green-100 text-green-700 ring-2 ring-green-500' : 'bg-gray-100 text-gray-500 hover:bg-green-50'}`}
                                                    >
                                                        <Check size={14} /> Present
                                                    </button>
                                                    <button
                                                        onClick={() => markStatus(en.student_id, 'absent')}
                                                        className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${status === 'absent' ? 'bg-red-100 text-red-700 ring-2 ring-red-500' : 'bg-gray-100 text-gray-500 hover:bg-red-50'}`}
                                                    >
                                                        <X size={14} /> Absent
                                                    </button>
                                                    <button
                                                        onClick={() => markStatus(en.student_id, 'late')}
                                                        className={`px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${status === 'late' ? 'bg-orange-100 text-orange-700 ring-2 ring-orange-500' : 'bg-gray-100 text-gray-500 hover:bg-orange-50'}`}
                                                    >
                                                        <Clock size={14} /> Late
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {enrollments.length === 0 && !loading && (
                                    <tr><td colSpan={4} className="p-8 text-center text-[var(--text-tertiary)]">No students enrolled in this course yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="text-center p-12 bg-[var(--surface-secondary)] rounded-xl border border-[var(--border)] border-dashed text-[var(--text-secondary)]">
                    Please select a course to manage attendance.
                </div>
            )}
        </div>
    );
};

export default AdminAttendance;
