-- Enable UUID extension
create extension if not exists "uuid-ossp";
-- Define User Roles
create type user_role as enum ('admin', 'student', 'supervisor');
-- Profiles Table (matches Auth Users)
create table profiles (
    id uuid references auth.users on delete cascade primary key,
    email text,
    full_name text,
    role user_role default 'student',
    university_id text unique,
    phone text,
    major text,
    created_at timestamp with time zone default timezone('utc'::text, now()),
    updated_at timestamp with time zone default timezone('utc'::text, now())
);
-- Row Level Security (RLS) for Profiles
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for
select using (true);
create policy "Users can insert their own profile." on profiles for
insert with check (auth.uid() = id);
create policy "Users can update own profile." on profiles for
update using (auth.uid() = id);
-- Semesters
create table semesters (
    id uuid default uuid_generate_v4() primary key,
    name text not null,
    is_active boolean default false,
    start_date date,
    end_date date,
    created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table semesters enable row level security;
create policy "Read access for all" on semesters for
select using (true);
create policy "Admin write access" on semesters for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role = 'admin'
    )
);
-- Courses
create table courses (
    id uuid default uuid_generate_v4() primary key,
    code text not null,
    title text not null,
    title_ar text,
    credits int default 3,
    doctor_name text,
    semester_id uuid references semesters(id),
    day_of_week text,
    -- e.g., 'Monday'
    time_slot text,
    -- e.g., '08:00 - 10:00'
    location text,
    is_registration_enabled boolean default true,
    created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table courses enable row level security;
create policy "Read access for all" on courses for
select using (true);
create policy "Admin write access" on courses for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role = 'admin'
    )
);
-- Enrollments
create table enrollments (
    id uuid default uuid_generate_v4() primary key,
    student_id uuid references profiles(id) on delete cascade,
    course_id uuid references courses(id) on delete cascade,
    enrolled_at timestamp with time zone default timezone('utc'::text, now()),
    unique(student_id, course_id)
);
alter table enrollments enable row level security;
create policy "Students can view their own enrollments" on enrollments for
select using (auth.uid() = student_id);
create policy "Admins can view all enrollments" on enrollments for
select using (
        exists (
            select 1
            from profiles
            where id = auth.uid()
                and role = 'admin'
        )
    );
create policy "Students can enroll themselves" on enrollments for
insert with check (auth.uid() = student_id);
create policy "Students can drop courses" on enrollments for delete using (auth.uid() = student_id);
-- Attendance Records
create table attendance (
    id uuid default uuid_generate_v4() primary key,
    enrollment_id uuid references enrollments(id) on delete cascade,
    date date not null,
    status text check (
        status in ('present', 'absent', 'late', 'excused')
    ),
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table attendance enable row level security;
create policy "Students can view their attendance" on attendance for
select using (
        exists (
            select 1
            from enrollments
            where id = enrollment_id
                and student_id = auth.uid()
        )
    );
create policy "Admins and Supervisors can manage attendance" on attendance for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role in ('admin', 'supervisor')
    )
);
-- Assignments
create table assignments (
    id uuid default uuid_generate_v4() primary key,
    course_id uuid references courses(id) on delete cascade,
    title text not null,
    description text,
    due_date timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now())
);
alter table assignments enable row level security;
create policy "Read access for enrolled students" on assignments for
select using (
        exists (
            select 1
            from enrollments
            where course_id = assignments.course_id
                and student_id = auth.uid()
        )
    );
create policy "Admin write access" on assignments for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role in ('admin', 'supervisor')
    )
);
-- Submissions
create table submissions (
    id uuid default uuid_generate_v4() primary key,
    assignment_id uuid references assignments(id) on delete cascade,
    student_id uuid references profiles(id),
    file_url text,
    grade text,
    lecturer_feedback text,
    submitted_at timestamp with time zone default timezone('utc'::text, now())
);
alter table submissions enable row level security;
create policy "Students can manage own submissions" on submissions for all using (auth.uid() = student_id);
create policy "Admins/Supervisors can view and grade" on submissions for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role in ('admin', 'supervisor')
    )
);
-- Site Settings
create table site_settings (
    id int primary key default 1,
    site_name_ar text default 'بوابة الطالب',
    site_name_en text default 'Student Portal',
    logo_url text,
    theme_primary_color text default '#3b82f6',
    created_at timestamp with time zone default timezone('utc'::text, now()),
    check (id = 1)
);
insert into site_settings (id)
values (1) on conflict do nothing;
alter table site_settings enable row level security;
create policy "Read access for all" on site_settings for
select using (true);
create policy "Admin write access" on site_settings for all using (
    exists (
        select 1
        from profiles
        where id = auth.uid()
            and role = 'admin'
    )
);