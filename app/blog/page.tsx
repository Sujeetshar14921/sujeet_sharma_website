import { createServerClient } from "@/lib/server"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { BlogCard } from "@/components/blog-card"
import { Badge } from "@/components/ui/badge"

async function getBlogData() {
  const supabase = await createServerClient()

  const [postsResult, profileResult] = await Promise.all([
    supabase
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    supabase.from("profile").select("*").single(),
  ])

  const posts = postsResult.data || []

  // Fetch likes and comments counts for posts
  let postsWithCounts = posts
  if (posts.length > 0) {
    const postIds = posts.map((p) => p.id)
    
    const [likesResult, commentsResult] = await Promise.all([
      supabase
        .from("post_likes")
        .select("post_id")
        .in("post_id", postIds),
      supabase
        .from("post_comments")
        .select("post_id")
        .in("post_id", postIds)
        .eq("approved", true),
    ])

    // Count likes and comments per post
    const likesCounts: { [key: string]: number } = {}
    const commentsCounts: { [key: string]: number } = {}

    likesResult.data?.forEach((like) => {
      likesCounts[like.post_id] = (likesCounts[like.post_id] || 0) + 1
    })

    commentsResult.data?.forEach((comment) => {
      commentsCounts[comment.post_id] = (commentsCounts[comment.post_id] || 0) + 1
    })

    postsWithCounts = posts.map((p) => ({
      ...p,
      likesCount: likesCounts[p.id] || 0,
      commentsCount: commentsCounts[p.id] || 0,
    }))
  }

  return {
    posts: postsWithCounts,
    profile: profileResult.data,
  }
}

export const metadata = {
  title: "Blog | Dev Portfolio",
  description: "Technical articles, tutorials, and insights on software development",
}

export default async function BlogPage() {
  const { posts, profile } = await getBlogData()

  // Get unique tags
  const allTags = posts.flatMap((post) => post.tags || [])
  const uniqueTags = [...new Set(allTags)]

  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      <div className="mx-auto max-w-6xl px-4 pt-24 pb-12">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold sm:text-5xl">
            The <span className="text-primary">Blog</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Thoughts, tutorials, and insights on software development, technology,
            and everything in between.
          </p>
        </div>

        {/* Tags */}
        {uniqueTags.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            {uniqueTags.slice(0, 10).map((tag) => (
              <Badge key={tag} variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Blog Posts Grid */}
        {posts.length > 0 ? (
          <div className="grid gap-6 px-4 sm:px-0 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogCard
                key={post.id}
                post={{
                  ...post,
                  published_at: post.created_at,
                  likesCount: post.likesCount || 0,
                  commentsCount: post.commentsCount || 0,
                }}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card/50 p-12 text-center">
            <p className="text-lg text-muted-foreground">
              No blog posts yet. Check back soon for new content!
            </p>
          </div>
        )}
      </div>

      <Footer profile={profile} />
    </main>
  )
}
