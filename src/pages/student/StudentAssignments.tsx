import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { FileText, CheckCircle, Clock, Upload, AlertTriangle, ExternalLink } from 'lucide-react';

const StudentAssignments: React.FC = () => {
    const { profile } = useAuth();
    const [assignments, setAssignments] = useState<any[]>([]);
    const [submissions, setSubmissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Submission State
    const [submittingId, setSubmittingId] = useState<string | null>(null);
    const [fileUrl, setFileUrl] = useState('');

    useEffect(() => {
        if (profile) loadData();
    }, [profile]);

    const loadData = async () => {
        setLoading(true);
        // 1. Get My Enrollments to know which courses needed
        const { data: enrolls } = await supabase.from('enrollments').select('course_id').eq('student_id', profile?.id);
        const courseIds = enrolls?.map(e => e.course_id) || [];

        if (courseIds.length > 0) {
            // 2. Get Assignments for these courses
            const { data: assigns } = await supabase
                .from('assignments')
                .select('*, course:courses(code, title)')
                .in('course_id', courseIds)
                .order('due_date', { ascending: true });

            if (assigns) setAssignments(assigns);

            // 3. Get My Submissions
            const { data: subs } = await supabase
                .from('submissions')
                .select('*')
                .eq('student_id', profile?.id);

            if (subs) setSubmissions(subs);
        }
        setLoading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!submittingId) return;

        try {
            await supabase.from('submissions').insert({
                assignment_id: submittingId,
                student_id: profile?.id,
                file_url: fileUrl,
                grade: null // Reset grade if new submission? Maybe logic for re-submit
            });

            alert('Assignment Submitted Successfully!');
            setSubmittingId(null);
            setFileUrl('');
            loadData();
        } catch (err: any) {
            alert('Error: ' + err.message);
        }
    };

    const getSubmission = (assignId: string) => submissions.find(s => s.assignment_id === assignId);

    const isLate = (dueDate: string) => new Date() > new Date(dueDate);

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-2xl font-bold mb-6">My Assignments</h1>

            <div className="space-y-6">
                {assignments.map(assign => {
                    const sub = getSubmission(assign.id);
                    const isDue = isLate(assign.due_date);

                    return (
                        <div key={assign.id} className="card p-0 overflow-hidden border border-[var(--border)]">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="badge badge-info">{assign.course?.code}</span>
                                            {sub ? (
                                                <span className="badge badge-success flex items-center gap-1"><CheckCircle size={10} /> Submitted</span>
                                            ) : (
                                                isDue ? <span className="badge badge-error">Missing / Late</span> : <span className="badge badge-warning">Pending</span>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-bold">{assign.title}</h3>
                                    </div>
                                    <div className="text-right text-sm">
                                        <div className={`font-semibold ${isDue && !sub ? 'text-red-500' : 'text-[var(--text-secondary)]'}`}>
                                            Due: {new Date(assign.due_date).toLocaleDateString()}
                                        </div>
                                        <div className="text-xs text-[var(--text-tertiary)]">
                                            {new Date(assign.due_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>

                                <p className="text-sm text-[var(--text-secondary)] bg-[var(--surface-secondary)] p-3 rounded-lg border border-dashed border-[var(--border)] mb-4">
                                    {assign.description || 'No description provided.'}
                                </p>

                                {/* Grade & Feedback Section */}
                                {sub?.grade && (
                                    <div className="mb-4 bg-green-50 p-3 rounded-lg border border-green-200">
                                        <div className="flex justify-between items-center">
                                            <span className="text-green-800 font-bold text-sm">Grade Received:</span>
                                            <span className="text-xl font-bold text-green-700">{sub.grade}</span>
                                        </div>
                                        {sub.lecturer_feedback && (
                                            <div className="mt-2 pt-2 border-t border-green-200 text-xs text-green-800">
                                                <strong>Feedback:</strong> {sub.lecturer_feedback}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Action Area */}
                                {sub ? (
                                    <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
                                        <span>Submitted on {new Date(sub.submitted_at).toLocaleDateString()}</span>
                                        <a href={sub.file_url} target="_blank" className="text-blue-600 hover:underline flex items-center gap-1">
                                            View Submission <ExternalLink size={12} />
                                        </a>
                                    </div>
                                ) : (
                                    submittingId === assign.id ? (
                                        <form onSubmit={handleSubmit} className="mt-4 pt-4 border-t border-[var(--border)] animate-in slide-in-from-top-2">
                                            <label className="block text-xs font-bold uppercase mb-2">Submission Link (Google Drive / OneDrive / URL)</label>
                                            <div className="flex gap-2">
                                                <input
                                                    className="input flex-1"
                                                    required
                                                    placeholder="https://..."
                                                    value={fileUrl}
                                                    onChange={e => setFileUrl(e.target.value)}
                                                />
                                                <button className="btn btn-success px-6">Submit</button>
                                                <button type="button" onClick={() => setSubmittingId(null)} className="btn btn-outline px-4">Cancel</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            onClick={() => setSubmittingId(assign.id)}
                                            className="btn btn-primary w-full"
                                        >
                                            <Upload size={16} /> Submit Assignment
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    );
                })}

                {assignments.length === 0 && !loading && (
                    <div className="text-center p-12 text-[var(--text-tertiary)]">
                        No assignments have been posted for your registered courses.
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentAssignments;
