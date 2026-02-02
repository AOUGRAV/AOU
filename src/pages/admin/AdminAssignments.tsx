import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Calendar, FileText, CheckCircle, Clock, ChevronDown, ChevronRight } from 'lucide-react';

const AdminAssignments: React.FC = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [selectedCourse, setSelectedCourse] = useState<string>('');
    const [assignments, setAssignments] = useState<any[]>([]);
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [selectedAssignment, setSelectedAssignment] = useState<any | null>(null);

    // Create Assignment State
    const [isCreating, setIsCreating] = useState(false);
    const [newMsg, setNewMsg] = useState({ title: '', description: '', due_date: '' });

    // Grading State
    const [gradingSub, setGradingSub] = useState<any | null>(null);
    const [gradeInput, setGradeInput] = useState('');
    const [feedbackInput, setFeedbackInput] = useState('');

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            loadAssignments(selectedCourse);
            // Reset lower selections
            setSelectedAssignment(null);
            setSubmissions([]);
        }
    }, [selectedCourse]);

    useEffect(() => {
        if (selectedAssignment) {
            loadSubmissions(selectedAssignment.id);
        }
    }, [selectedAssignment]);

    const loadCourses = async () => {
        const { data } = await supabase.from('courses').select('id, code, title').order('code');
        if (data) setCourses(data);
    };

    const loadAssignments = async (courseId: string) => {
        const { data } = await supabase
            .from('assignments')
            .select('*')
            .eq('course_id', courseId)
            .order('created_at', { ascending: false });
        if (data) setAssignments(data);
    };

    const loadSubmissions = async (assignmentId: string) => {
        const { data } = await supabase
            .from('submissions')
            .select('*, student:profiles(full_name, university_id)')
            .eq('assignment_id', assignmentId);
        if (data) setSubmissions(data);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCourse) return alert('Select a course first');

        await supabase.from('assignments').insert({
            course_id: selectedCourse,
            title: newMsg.title,
            description: newMsg.description,
            due_date: newMsg.due_date
        });

        setIsCreating(false);
        setNewMsg({ title: '', description: '', due_date: '' });
        loadAssignments(selectedCourse);
    };

    const submitGrade = async () => {
        if (!gradingSub) return;

        await supabase.from('submissions').update({
            grade: gradeInput,
            lecturer_feedback: feedbackInput
        }).eq('id', gradingSub.id);

        setGradingSub(null);
        loadSubmissions(selectedAssignment.id);
    };

    // Date formatting helper
    const formatDate = (dateStr: string) => {
        if (!dateStr) return 'No Date';
        return new Date(dateStr).toLocaleDateString() + ' ' + new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <FileText className="text-[var(--primary)]" /> Assignments & Grading
            </h1>

            <div className="flex gap-4 items-end bg-[var(--surface)] p-4 rounded-xl border border-[var(--border)]">
                <div className="flex-1 max-w-md">
                    <label className="text-sm font-semibold mb-1 block">Select Course</label>
                    <select
                        className="input"
                        value={selectedCourse}
                        onChange={e => setSelectedCourse(e.target.value)}
                    >
                        <option value="">-- Choose Course --</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
                    </select>
                </div>
                {selectedCourse && (
                    <button onClick={() => setIsCreating(!isCreating)} className="btn btn-primary">
                        {isCreating ? 'Cancel' : <><Plus size={18} /> New Assignment</>}
                    </button>
                )}
            </div>

            {/* Create Form */}
            {isCreating && selectedCourse && (
                <form onSubmit={handleCreate} className="card bg-blue-50/50 border-blue-100 p-4 animate-in slide-in-from-top-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-sm font-bold mb-1">Assignment Title</label>
                            <input required className="input bg-white" placeholder="e.g. Midterm Project" value={newMsg.title} onChange={e => setNewMsg({ ...newMsg, title: e.target.value })} />
                        </div>
                        <div className="col-span-2">
                            <label className="block text-sm font-bold mb-1">Description / Instructions</label>
                            <textarea className="input bg-white h-24" placeholder="Details..." value={newMsg.description} onChange={e => setNewMsg({ ...newMsg, description: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Due Date</label>
                            <input type="datetime-local" className="input bg-white" required value={newMsg.due_date} onChange={e => setNewMsg({ ...newMsg, due_date: e.target.value })} />
                        </div>
                        <div className="flex items-end">
                            <button className="btn btn-primary w-full">Publish Assignment</button>
                        </div>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* List Assignments */}
                <div className="lg:col-span-1 space-y-4">
                    {assignments.map(assign => (
                        <div
                            key={assign.id}
                            onClick={() => setSelectedAssignment(assign)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedAssignment?.id === assign.id
                                    ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-md'
                                    : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--primary)]'
                                }`}
                        >
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold">{assign.title}</h3>
                                {selectedAssignment?.id === assign.id && <ChevronRight size={16} />}
                            </div>
                            <p className="text-xs opacity-80 mt-1 line-clamp-2">{assign.description}</p>
                            <div className="flex items-center gap-2 mt-3 text-xs opacity-70">
                                <Calendar size={12} /> Due: {formatDate(assign.due_date)}
                            </div>
                        </div>
                    ))}
                    {assignments.length === 0 && selectedCourse && (
                        <div className="text-center p-8 text-[var(--text-tertiary)] italic">No assignments found.</div>
                    )}
                </div>

                {/* Submissions Area */}
                <div className="lg:col-span-2 space-y-4">
                    {selectedAssignment ? (
                        <>
                            <div className="flex justify-between items-center bg-[var(--surface-secondary)] p-3 rounded-lg border border-[var(--border)]">
                                <h3 className="font-bold">Submissions for: {selectedAssignment.title}</h3>
                                <span className="badge badge-info">{submissions.length} Students Submitted</span>
                            </div>

                            <div className="space-y-3">
                                {submissions.map(sub => (
                                    <div key={sub.id} className="card p-4 flex justify-between items-center">
                                        <div>
                                            <h4 className="font-bold">{sub.student?.full_name || 'Unknown Student'}</h4>
                                            <p className="text-xs font-mono text-[var(--text-secondary)]">{sub.student?.university_id}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <a href={sub.file_url || '#'} target="_blank" className="text-xs text-blue-600 underline hover:text-blue-800">
                                                    View Attached File
                                                </a>
                                                <span className="text-[var(--text-tertiary)] text-xs">• Submitted: {formatDate(sub.submitted_at)}</span>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end gap-2">
                                            {sub.grade ? (
                                                <div className="flex items-center gap-2">
                                                    <span className="text-lg font-bold text-green-600">{sub.grade}</span>
                                                    <button onClick={() => { setGradingSub(sub); setGradeInput(sub.grade); setFeedbackInput(sub.lecturer_feedback || ''); }} className="text-xs text-[var(--text-tertiary)] hover:underline">Edit</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setGradingSub(sub); setGradeInput(''); setFeedbackInput(''); }} className="btn btn-sm btn-outline">
                                                    Grade Now
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {submissions.length === 0 && (
                                    <div className="text-center p-12 bg-[var(--surface)] text-[var(--text-secondary)] rounded-xl border border-dashed">
                                        No students have submitted this assignment yet.
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-[var(--text-tertiary)] p-12 border-2 border-dashed border-[var(--border)] rounded-xl">
                            <ChevronDown size={48} className="mb-4 opacity-20" />
                            <p>Select an assignment from the left to view submissions</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Grading Modal */}
            {gradingSub && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-[var(--surface)] p-6 rounded-2xl w-full max-w-md shadow-2xl animate-in scale-in">
                        <h3 className="text-lg font-bold mb-4">Grade Submission</h3>
                        <div className="mb-4">
                            <p className="text-sm text-[var(--text-secondary)]">Student: <span className="text-[var(--text-primary)] font-semibold">{gradingSub.student?.full_name}</span></p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold mb-1">Grade / Mark</label>
                                <input autoFocus className="input" placeholder="e.g. 10/10 or A" value={gradeInput} onChange={e => setGradeInput(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-1">Feedback (Optional)</label>
                                <textarea className="input h-24" placeholder="Good work, but..." value={feedbackInput} onChange={e => setFeedbackInput(e.target.value)} />
                            </div>
                            <div className="flex gap-2 justify-end pt-2">
                                <button onClick={() => setGradingSub(null)} className="btn btn-ghost">Cancel</button>
                                <button onClick={submitGrade} className="btn btn-success">Save Grade</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminAssignments;
