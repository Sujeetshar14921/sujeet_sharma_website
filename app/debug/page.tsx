import { createServerClient } from "@/lib/server"
import Link from "next/link"

export default async function DebugPage() {
  const supabase = await createServerClient()

  // Test basic connection
  const testConnection = await supabase.from("profile").select("count")
  
  const [profile, education, experience, skills, projects, posts, comments, likes] = await Promise.all([
    supabase.from("profile").select("*"),
    supabase.from("education").select("*"),
    supabase.from("experience").select("*"),
    supabase.from("skills").select("*"),
    supabase.from("projects").select("*"),
    supabase.from("posts").select("*"),
    supabase.from("post_comments").select("*"),
    supabase.from("post_likes").select("*"),
  ])

  const totalRows = (profile.data?.length || 0) + (education.data?.length || 0) + (experience.data?.length || 0) + (skills.data?.length || 0) + (projects.data?.length || 0) + (posts.data?.length || 0)

  return (
    <div className="p-8 space-y-4 bg-background min-h-screen">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-primary">🔍 Database Debug Page</h1>
        <Link href="/" className="text-blue-400 hover:text-blue-300 underline">← Back to Home</Link>
      </div>
      <p className="text-muted-foreground">Check what data exists in Supabase</p>

      {totalRows === 0 && (
        <div className="bg-red-900/50 border border-red-700 p-4 rounded text-red-200">
          <h3 className="font-bold text-lg mb-2">⚠️ NO DATA FOUND!</h3>
          <p className="mb-3">The database is empty. Please go to the admin panel and add data:</p>
          <ul className="list-disc list-inside space-y-1 mb-3">
            <li><Link href="/admin/profile" className="text-blue-400 underline">Admin Profile</Link> - Add your profile info</li>
            <li><Link href="/admin/education" className="text-blue-400 underline">Admin Education</Link> - Add education</li>
            <li><Link href="/admin/experience" className="text-blue-400 underline">Admin Experience</Link> - Add experience</li>
            <li><Link href="/admin/skills" className="text-blue-400 underline">Admin Skills</Link> - Add skills</li>
            <li><Link href="/admin/projects" className="text-blue-400 underline">Admin Projects</Link> - Add projects</li>
            <li><Link href="/admin/posts" className="text-blue-400 underline">Admin Posts</Link> - Add blog posts</li>
          </ul>
        </div>
      )}

      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96">
        <h2 className="text-lg font-bold mb-2 text-green-400">✓ Connection Status:</h2>
        <pre>{testConnection.error ? `ERROR: ${testConnection.error.message}` : "CONNECTED ✓"}</pre>
      </div>

      {/* Profile */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Profile ({profile.data?.length || 0} rows)</h2>
        {profile.error ? (
          <p className="text-red-400">❌ Error: {profile.error.message}</p>
        ) : profile.data && profile.data.length > 0 ? (
          <pre>{JSON.stringify(profile.data, null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No profile data found</p>
        )}
      </div>

      {/* Education */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Education ({education.data?.length || 0} rows)</h2>
        {education.error ? (
          <p className="text-red-400">❌ Error: {education.error.message}</p>
        ) : education.data && education.data.length > 0 ? (
          <pre>{JSON.stringify(education.data.slice(0, 2), null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No education data found</p>
        )}
      </div>

      {/* Experience */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Experience ({experience.data?.length || 0} rows)</h2>
        {experience.error ? (
          <p className="text-red-400">❌ Error: {experience.error.message}</p>
        ) : experience.data && experience.data.length > 0 ? (
          <pre>{JSON.stringify(experience.data.slice(0, 2), null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No experience data found</p>
        )}
      </div>

      {/* Skills */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Skills ({skills.data?.length || 0} rows)</h2>
        {skills.error ? (
          <p className="text-red-400">❌ Error: {skills.error.message}</p>
        ) : skills.data && skills.data.length > 0 ? (
          <pre>{JSON.stringify(skills.data.slice(0, 2), null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No skills data found</p>
        )}
      </div>

      {/* Projects */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Projects ({projects.data?.length || 0} rows)</h2>
        {projects.error ? (
          <p className="text-red-400">❌ Error: {projects.error.message}</p>
        ) : projects.data && projects.data.length > 0 ? (
          <pre>{JSON.stringify(projects.data.slice(0, 2), null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No projects data found</p>
        )}
      </div>

      {/* Posts */}
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96 border border-slate-700">
        <h2 className="text-lg font-bold mb-2 text-yellow-400">Posts ({posts.data?.length || 0} rows)</h2>
        {posts.error ? (
          <p className="text-red-400">❌ Error: {posts.error.message}</p>
        ) : posts.data && posts.data.length > 0 ? (
          <pre>{JSON.stringify(posts.data.slice(0, 1), null, 2)}</pre>
        ) : (
          <p className="text-orange-400">⚠️ No posts data found</p>
        )}
      </div>

      {/* Summary */}
      <div className="bg-blue-900 p-4 rounded text-white border border-blue-700 mt-6">
        <h2 className="text-lg font-bold mb-2">📊 Summary</h2>
        <ul className="space-y-1">
          <li>Profile: {profile.data?.length || 0} records</li>
          <li>Education: {education.data?.length || 0} records</li>
          <li>Experience: {experience.data?.length || 0} records</li>
          <li>Skills: {skills.data?.length || 0} records</li>
          <li>Projects: {projects.data?.length || 0} records</li>
          <li>Posts: {posts.data?.length || 0} records</li>
        </ul>
      </div>
    </div>
  )
}
