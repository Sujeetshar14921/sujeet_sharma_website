import { createServerClient } from "@/lib/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  FileText,
  Eye,
  Heart,
  MessageSquare,
  Mail,
  FolderOpen,
  TrendingUp,
} from "lucide-react"
import Link from "next/link"

async function getDashboardStats() {
  const supabase = await createServerClient()

  const [
    postsResult,
    projectsResult,
    likesResult,
    commentsResult,
    messagesResult,
  ] = await Promise.all([
    supabase.from("posts").select("id, published, views_count", { count: "exact" }),
    supabase.from("projects").select("id", { count: "exact" }),
    supabase.from("post_likes").select("id", { count: "exact" }),
    supabase.from("post_comments").select("id, approved", { count: "exact" }),
    supabase.from("contact_messages").select("id, read", { count: "exact" }),
  ])

  const totalViews = (postsResult.data || []).reduce((sum, post) => sum + (post.views_count || 0), 0)
  const approvedComments = (commentsResult.data || []).filter(c => c.approved === true).length
  const pendingComments = (commentsResult.data || []).filter(c => c.approved !== true).length
  const unreadMessages = (messagesResult.data || []).filter(m => !m.read).length
  const publishedPosts = (postsResult.data || []).filter(p => p.published === true).length

  return {
    totalPosts: postsResult.count || 0,
    publishedPosts,
    totalProjects: projectsResult.count || 0,
    totalLikes: likesResult.count || 0,
    totalComments: commentsResult.count || 0,
    approvedComments,
    pendingComments,
    totalMessages: messagesResult.count || 0,
    unreadMessages,
    totalViews,
  }
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats()

  const statCards = [
    {
      title: "Total Posts",
      value: stats.totalPosts,
      subtitle: `${stats.publishedPosts} published`,
      icon: FileText,
      href: "/admin/posts",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Total Views",
      value: stats.totalViews,
      subtitle: "All time views",
      icon: Eye,
      href: "/admin/posts",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Total Likes",
      value: stats.totalLikes,
      subtitle: "Likes on posts & projects",
      icon: Heart,
      href: "/admin/likes",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
    },
    {
      title: "Approved Comments",
      value: stats.approvedComments,
      subtitle: `${stats.pendingComments} pending approval`,
      icon: MessageSquare,
      href: "/admin/comments",
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      title: "Pending Comments",
      value: stats.pendingComments,
      subtitle: "Awaiting your approval",
      icon: MessageSquare,
      href: "/admin/comments",
      color: "text-yellow-500",
      bgColor: "bg-yellow-500/10",
    },
    {
      title: "Messages",
      value: stats.totalMessages,
      subtitle: `${stats.unreadMessages} unread`,
      icon: Mail,
      href: "/admin/messages",
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Projects",
      value: stats.totalProjects,
      subtitle: "Portfolio projects",
      icon: FolderOpen,
      href: "/admin/projects",
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Overview of your portfolio and blog statistics
        </p>
      </div>

      <div className="grid gap-4 px-4 sm:px-0 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Link key={stat.title} href={stat.href}>
              <Card className="transition-all hover:border-primary/50 hover:shadow-md">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div className={`rounded-lg p-2 ${stat.bgColor}`}>
                    <Icon className={`h-4 w-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 px-4 sm:px-0 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/admin/posts/new"
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
            >
              <FileText className="h-5 w-5 text-primary" />
              <span className="font-medium">New Blog Post</span>
            </Link>
            <Link
              href="/admin/projects"
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
            >
              <FolderOpen className="h-5 w-5 text-orange-500" />
              <span className="font-medium">Add Project</span>
            </Link>
            <Link
              href="/admin/comments"
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
            >
              <MessageSquare className="h-5 w-5 text-secondary" />
              <span className="font-medium">Moderate Comments</span>
            </Link>
            <Link
              href="/admin/messages"
              className="flex items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:bg-muted"
            >
              <Mail className="h-5 w-5 text-purple-500" />
              <span className="font-medium">View Messages</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
