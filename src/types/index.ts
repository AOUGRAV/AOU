export type Role = 'admin' | 'student' | 'supervisor';

export interface Profile {
    id: string;
    email: string | null;
    full_name: string | null;
    role: Role;
    university_id: string | null;
    phone: string | null;
    major: string | null;
    created_at: string;
}

export interface Semester {
    id: string;
    name: string;
    is_active: boolean;
    start_date: string | null;
    end_date: string | null;
}

export interface Course {
    id: string;
    code: string;
    title: string;
    title_ar: string | null;
    credits: number;
    doctor_name: string | null;
    semester_id: string | null;
    day_of_week: string | null;
    time_slot: string | null;
    location: string | null;
    is_registration_enabled: boolean;
}

export interface Enrollment {
    id: string;
    student_id: string;
    course_id: string;
    enrolled_at: string;
    // Joins
    course?: Course;
    student?: Profile;
}

export interface Attendance {
    id: string;
    enrollment_id: string;
    date: string;
    status: 'present' | 'absent' | 'late' | 'excused';
    notes: string | null;
}

export interface Assignment {
    id: string;
    course_id: string;
    title: string;
    description: string | null;
    due_date: string | null;
}

export interface Submission {
    id: string;
    assignment_id: string;
    student_id: string;
    file_url: string | null;
    grade: string | null;
    lecturer_feedback: string | null;
    submitted_at: string;
}

export interface SiteSettings {
    id: number;
    site_name_ar: string;
    site_name_en: string;
    logo_url: string | null;
    theme_primary_color: string;
}
