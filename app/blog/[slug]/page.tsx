import { createServerClient } from "@/lib/server"
import { notFound } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { BlogPostContent } from "@/components/blog-post-content"
import { BlogPostActions } from "@/components/blog-post-actions"
import { CommentSection } from "@/components/comment-section"
import type { Metadata } from "next"

interface PageProps {
  params: Promise<{ slug: string }>
}

async function getPostData(slug: string) {
  const supabase = await createServerClient()

  // Normalize slug by trimming whitespace and decoding
  const normalizedSlug = decodeURIComponent(slug).trim()

  // First try exact match
  let postResult = await supabase
    .from("posts")
    .select(`
      *,
      likes:post_likes(count),
      comments:post_comments(
        id,
        author_name,
        author_email,
        content,
        created_at,
        approved
      )
    `)
    .eq("slug", normalizedSlug)
    .eq("published", true)
    .single()

  // If not found, try with LIKE to handle existing posts with spaces
  if (postResult.error) {
    postResult = await supabase
      .from("posts")
      .select(`
        *,
        likes:post_likes(count),
        comments:post_comments(
          id,
          author_name,
          author_email,
          content,
          created_at,
          approved
        )
      `)
      .ilike("slug", `%${normalizedSlug.replace(/^-+|-+$/g, '')}%`)
      .eq("published", true)
      .single()
  }

  const [profileResult] = await Promise.all([
    supabase.from("profile").select("*").single(),
  ])

  // Increment view count
  if (postResult.data) {
    const currentViews = postResult.data.views_count || 0
    try {
      await supabase
        .from("posts")
        .update({ views_count: currentViews + 1 })
        .eq("id", postResult.data.id)
    } catch (err) {
      console.error("Failed to update views:", err)
    }
  }

  return {
    post: postResult.data,
    profile: profileResult.data,
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const { post } = await getPostData(slug)

  if (!post) {
    return { title: "Post Not Found" }
  }

  return {
    title: `${post.title} | Dev Blog`,
    description: post.excerpt || post.title,
    openGraph: {
      title: post.title,
      description: post.excerpt || post.title,
      type: "article",
      publishedTime: post.published_at,
      images: post.cover_image ? [post.cover_image] : [],
    },
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params
  const { post, profile } = await getPostData(slug)

  if (!post) {
    notFound()
  }

  const approvedComments = (post.comments || []).filter(
    (c: { approved: boolean }) => c.approved
  )
  const likesCount = post.likes?.[0]?.count || 0

  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      <article className="mx-auto max-w-4xl px-4 pt-24 pb-12">
        <BlogPostContent post={post} />
        <BlogPostActions
          postId={post.id}
          likesCount={likesCount}
          slug={post.slug}
          title={post.title}
        />
        <CommentSection
          postId={post.id}
          comments={approvedComments}
        />
      </article>

      <Footer profile={profile} />
    </main>
  )
}
