import { createServerClient } from "@/lib/server"
import { Navigation } from "@/components/navigation"
import { HeroSection } from "@/components/hero-section"
import { AboutSection } from "@/components/about-section"
import { SkillsSection } from "@/components/skills-section"
import { ProjectsSection } from "@/components/projects-section"
import { ContactSection } from "@/components/contact-section"
import { Footer } from "@/components/footer"

async function getPortfolioData() {
  const supabase = await createServerClient()

  const [profileResult, educationResult, experienceResult, skillsResult, projectsResult] =
    await Promise.all([
      supabase.from("profile").select("*"),
      supabase.from("education").select("*").order("start_date", { ascending: false }),
      supabase.from("experience").select("*").order("start_date", { ascending: false }),
      supabase.from("skills").select("*").order("proficiency", { ascending: false }),
      supabase.from("projects").select("*").order("display_order", { ascending: true }),
    ])

  // Log errors if any
  if (profileResult.error) console.error("Profile error:", profileResult.error)
  if (educationResult.error) console.error("Education error:", educationResult.error)
  if (experienceResult.error) console.error("Experience error:", experienceResult.error)
  if (skillsResult.error) console.error("Skills error:", skillsResult.error)
  if (projectsResult.error) console.error("Projects error:", projectsResult.error)

  const projects = projectsResult.data || []

  // Fetch likes and comments counts for projects
  let projectsWithCounts = projects
  if (projects.length > 0) {
    const projectIds = projects.map((p) => p.id)
    
    const [likesResult, commentsResult] = await Promise.all([
      supabase
        .from("project_likes")
        .select("project_id")
        .in("project_id", projectIds),
      supabase
        .from("project_comments")
        .select("project_id")
        .in("project_id", projectIds)
        .eq("approved", true),
    ])

    // Count likes and comments per project
    const likesCounts: { [key: string]: number } = {}
    const commentsCounts: { [key: string]: number } = {}

    likesResult.data?.forEach((like) => {
      likesCounts[like.project_id] = (likesCounts[like.project_id] || 0) + 1
    })

    commentsResult.data?.forEach((comment) => {
      commentsCounts[comment.project_id] = (commentsCounts[comment.project_id] || 0) + 1
    })

    projectsWithCounts = projects.map((p) => ({
      ...p,
      likesCount: likesCounts[p.id] || 0,
      commentsCount: commentsCounts[p.id] || 0,
    }))
  }

  // Get first non-empty profile (skip empty ones)
  const profile = profileResult.data?.find(p => p.full_name && p.full_name.trim() !== '') || profileResult.data?.[0] || null

  return {
    profile,
    education: educationResult.data || [],
    experience: experienceResult.data || [],
    skills: skillsResult.data || [],
    projects: projectsWithCounts,
  }
}

export default async function HomePage() {
  const { profile, education, experience, skills, projects } = await getPortfolioData()

  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-16">
        <HeroSection profile={profile} />
        <AboutSection education={education} experience={experience} />
        <SkillsSection skills={skills} />
        <ProjectsSection projects={projects} />
        <ContactSection profile={profile} />
        <Footer profile={profile} />
      </div>
    </main>
  )
}
