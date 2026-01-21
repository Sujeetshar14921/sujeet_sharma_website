import { createServerClient } from "@/lib/server"

async function getDebugData() {
  const supabase = await createServerClient()

  const [profile, education, experience, skills, projects, posts] = await Promise.all([
    supabase.from("profile").select("*"),
    supabase.from("education").select("*"),
    supabase.from("experience").select("*"),
    supabase.from("skills").select("*"),
    supabase.from("projects").select("*"),
    supabase.from("posts").select("*"),
  ])

  return {
    profile: { data: profile.data, error: profile.error },
    education: { data: education.data, error: education.error },
    experience: { data: experience.data, error: experience.error },
    skills: { data: skills.data, error: skills.error },
    projects: { data: projects.data, error: projects.error },
    posts: { data: posts.data, error: posts.error },
  }
}

export default async function DebugDataPage() {
  const data = await getDebugData()

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Database Debug</h1>

      <div className="space-y-8">
        {/* Profile */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Profile ({data.profile.data?.length || 0} rows)</h2>
          {data.profile.error && <p className="text-red-600">Error: {JSON.stringify(data.profile.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.profile.data, null, 2)}
          </pre>
        </div>

        {/* Education */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Education ({data.education.data?.length || 0} rows)</h2>
          {data.education.error && <p className="text-red-600">Error: {JSON.stringify(data.education.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.education.data, null, 2)}
          </pre>
        </div>

        {/* Experience */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Experience ({data.experience.data?.length || 0} rows)</h2>
          {data.experience.error && <p className="text-red-600">Error: {JSON.stringify(data.experience.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.experience.data, null, 2)}
          </pre>
        </div>

        {/* Skills */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Skills ({data.skills.data?.length || 0} rows)</h2>
          {data.skills.error && <p className="text-red-600">Error: {JSON.stringify(data.skills.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.skills.data, null, 2)}
          </pre>
        </div>

        {/* Projects */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Projects ({data.projects.data?.length || 0} rows)</h2>
          {data.projects.error && <p className="text-red-600">Error: {JSON.stringify(data.projects.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.projects.data, null, 2)}
          </pre>
        </div>

        {/* Posts */}
        <div className="border rounded-lg p-4">
          <h2 className="text-xl font-bold mb-4">Posts ({data.posts.data?.length || 0} rows)</h2>
          {data.posts.error && <p className="text-red-600">Error: {JSON.stringify(data.posts.error)}</p>}
          <pre className="bg-gray-100 p-4 rounded overflow-auto text-sm">
            {JSON.stringify(data.posts.data, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  )
}
