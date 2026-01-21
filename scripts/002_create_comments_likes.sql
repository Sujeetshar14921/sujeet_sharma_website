-- Create post_comments and project_comments tables with all dependencies

-- Blog posts comments table
CREATE TABLE IF NOT EXISTS post_comments (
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
CREATE TABLE IF NOT EXISTS project_comments (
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

-- Blog post likes table
CREATE TABLE IF NOT EXISTS post_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Project likes table
CREATE TABLE IF NOT EXISTS project_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visitor_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- Enable RLS on all tables
ALTER TABLE post_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_likes ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view approved post comments" ON post_comments;
DROP POLICY IF EXISTS "Anyone can add post comments" ON post_comments;
DROP POLICY IF EXISTS "Auth user can manage post comments" ON post_comments;
DROP POLICY IF EXISTS "Anyone can like posts" ON post_likes;
DROP POLICY IF EXISTS "Anyone can view post likes" ON post_likes;
DROP POLICY IF EXISTS "Public can view approved project comments" ON project_comments;
DROP POLICY IF EXISTS "Anyone can add project comments" ON project_comments;
DROP POLICY IF EXISTS "Auth user can manage project comments" ON project_comments;
DROP POLICY IF EXISTS "Anyone can like projects" ON project_likes;
DROP POLICY IF EXISTS "Anyone can view project likes" ON project_likes;

-- RLS Policies for post_comments
CREATE POLICY "Anyone can view approved post comments" ON post_comments FOR SELECT USING (approved = true);
CREATE POLICY "Anyone can add post comments" ON post_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth user can manage post comments" ON post_comments FOR ALL USING (
  EXISTS (SELECT 1 FROM posts JOIN profile ON posts.profile_id = profile.id WHERE posts.id = post_comments.post_id AND profile.user_id = auth.uid())
);

-- RLS Policies for post_likes
CREATE POLICY "Anyone can like posts" ON post_likes FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view post likes" ON post_likes FOR SELECT USING (true);

-- RLS Policies for project_comments
CREATE POLICY "Public can view approved project comments" ON project_comments FOR SELECT USING (approved = true);
CREATE POLICY "Anyone can add project comments" ON project_comments FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth user can manage project comments" ON project_comments FOR ALL USING (
  EXISTS (SELECT 1 FROM projects JOIN profile ON projects.profile_id = profile.id WHERE projects.id = project_comments.project_id AND profile.user_id = auth.uid())
);

-- RLS Policies for project_likes
CREATE POLICY "Anyone can like projects" ON project_likes FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view project likes" ON project_likes FOR SELECT USING (true);
