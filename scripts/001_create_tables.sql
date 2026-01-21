-- Portfolio Database Schema

-- Profile table for admin user data
CREATE TABLE profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  title TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  resume_url TEXT,
  email TEXT,
  phone TEXT,
  location TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  twitter_url TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Education table
CREATE TABLE education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field_of_study TEXT,
  start_date DATE,
  end_date DATE,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experience table
CREATE TABLE experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  location TEXT,
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Skills table
CREATE TABLE skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT,
  proficiency INTEGER DEFAULT 80,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  long_description TEXT,
  image_url TEXT,
  live_url TEXT,
  github_url TEXT,
  technologies TEXT[],
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blog posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  video_url TEXT,
  published BOOLEAN DEFAULT FALSE,
  likes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blog likes tracking
CREATE TABLE post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Project likes tracking
CREATE TABLE project_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- Blog/Post comments table with user_type support
CREATE TABLE post_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_email TEXT,
  content TEXT NOT NULL,
  approved BOOLEAN DEFAULT FALSE,
  user_type VARCHAR(20) DEFAULT 'visitor' CHECK (user_type IN ('visitor', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Project comments table
CREATE TABLE project_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_email TEXT,
  content TEXT NOT NULL,
  approved BOOLEAN DEFAULT FALSE,
  user_type VARCHAR(20) DEFAULT 'visitor' CHECK (user_type IN ('visitor', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Testimonials table
CREATE TABLE testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profile(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_title TEXT,
  author_company TEXT,
  author_avatar TEXT,
  content TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact messages table
CREATE TABLE contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
ALTER TABLE experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profile: Public read, auth user write
CREATE POLICY "Anyone can view all profiles" ON profile FOR SELECT USING (true);
CREATE POLICY "Auth user can update own profile" ON profile FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Auth user can insert profile" ON profile FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Education: Public read, auth user write
CREATE POLICY "Public can view education" ON education FOR SELECT USING (true);
CREATE POLICY "Auth user can manage education" ON education FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = education.profile_id AND profile.user_id = auth.uid())
);

-- Experience: Public read, auth user write
CREATE POLICY "Public can view experience" ON experience FOR SELECT USING (true);
CREATE POLICY "Auth user can manage experience" ON experience FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = experience.profile_id AND profile.user_id = auth.uid())
);

-- Skills: Public read, auth user write
CREATE POLICY "Public can view skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Auth user can manage skills" ON skills FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = skills.profile_id AND profile.user_id = auth.uid())
);

-- Projects: Public read, auth user write
CREATE POLICY "Public can view projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Auth user can manage projects" ON projects FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = projects.profile_id AND profile.user_id = auth.uid())
);

-- Posts: Public read published, auth user all
CREATE POLICY "Public can view published posts" ON posts FOR SELECT USING (published = true);
CREATE POLICY "Auth user can view all posts" ON posts FOR SELECT USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = posts.profile_id AND profile.user_id = auth.uid())
);
CREATE POLICY "Auth user can manage posts" ON posts FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = posts.profile_id AND profile.user_id = auth.uid())
);

-- Post comments: Public insert (for visitors), auth user manage
CREATE POLICY "Public can view approved post comments" ON post_comments FOR SELECT USING (approved = true);
CREATE POLICY "Anyone can add post comments" ON post_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth user can manage post comments" ON post_comments FOR ALL USING (
  EXISTS (SELECT 1 FROM posts JOIN profile ON posts.profile_id = profile.id WHERE posts.id = post_comments.post_id AND profile.user_id = auth.uid())
);

-- Post likes: Public insert/select
CREATE POLICY "Anyone can like posts" ON post_likes FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view likes" ON post_likes FOR SELECT USING (true);

-- Project likes: Public insert/select
CREATE POLICY "Anyone can like projects" ON project_likes FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view project likes" ON project_likes FOR SELECT USING (true);

-- Project comments: Public insert (for visitors), auth user manage
CREATE POLICY "Public can view approved project comments" ON project_comments FOR SELECT USING (approved = true);
CREATE POLICY "Anyone can add project comments" ON project_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth user can manage project comments" ON project_comments FOR ALL USING (
  EXISTS (SELECT 1 FROM projects JOIN profile ON projects.profile_id = profile.id WHERE projects.id = project_comments.project_id AND profile.user_id = auth.uid())
);

-- Testimonials: Public read, auth user write
CREATE POLICY "Public can view testimonials" ON testimonials FOR SELECT USING (true);
CREATE POLICY "Auth user can manage testimonials" ON testimonials FOR ALL USING (
  EXISTS (SELECT 1 FROM profile WHERE profile.id = testimonials.profile_id AND profile.user_id = auth.uid())
);

-- Contact messages: Public insert, auth user read
CREATE POLICY "Anyone can send messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth user can view messages" ON contact_messages FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Auth user can manage messages" ON contact_messages FOR ALL USING (auth.uid() IS NOT NULL);
