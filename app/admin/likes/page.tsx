"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, Loader2, Trash2 } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Like {
  id: string
  post_id?: string
  project_id?: string
  visitor_id: string
  created_at: string
  posts?: { title: string } | null
  projects?: { title: string } | null
}

export default function LikesAdminPage() {
  const [likes, setLikes] = useState<Like[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    fetchLikes()
  }, [])

  const fetchLikes = async () => {
    const supabase = createBrowserClient()
    
    const { data: blogLikes } = await supabase
      .from("post_likes")
      .select("*")
      .order("created_at", { ascending: false })
    
    const { data: projectLikes } = await supabase
      .from("project_likes")
      .select("*")
      .order("created_at", { ascending: false })
    
    const allLikes = [
      ...(blogLikes || []),
      ...(projectLikes || [])
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    
    setLikes(allLikes as Like[])
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    const like = likes.find((l) => l.id === deleteId)
    const table = like?.post_id ? "post_likes" : "project_likes"
    await supabase.from(table).delete().eq("id", deleteId)
    setLikes(likes.filter((l) => l.id !== deleteId))
    setDeleteId(null)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const blogLikes = likes.filter((l) => l.post_id)
  const projectLikes = likes.filter((l) => l.project_id)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Likes</h2>
        <p className="text-muted-foreground">
          Track likes on your blog posts and projects
        </p>
      </div>

      {/* Blog Likes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Blog Post Likes ({blogLikes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {blogLikes.length > 0 ? (
            <div className="space-y-2">
              {blogLikes.map((like) => (
                <div
                  key={like.id}
                  className="flex items-center justify-between rounded-lg border border-border/50 p-4"
                >
                  <div className="flex-1">
                    <p className="font-medium">{like.posts?.title || "Unknown Post"}</p>
                    <p className="text-xs text-muted-foreground">
                      Visitor: {like.visitor_id ? like.visitor_id.substring(0, 8) + "..." : "Unknown"} • {formatDate(like.created_at)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteId(like.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No blog post likes yet
            </div>
          )}
        </CardContent>
      </Card>

      {/* Project Likes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Project Likes ({projectLikes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {projectLikes.length > 0 ? (
            <div className="space-y-2">
              {projectLikes.map((like) => (
                <div
                  key={like.id}
                  className="flex items-center justify-between rounded-lg border border-border/50 p-4"
                >
                  <div className="flex-1">
                    <p className="font-medium">{like.projects?.title || "Unknown Project"}</p>
                    <p className="text-xs text-muted-foreground">
                      Visitor: {like.visitor_id ? like.visitor_id.substring(0, 8) + "..." : "Unknown"} • {formatDate(like.created_at)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleteId(like.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No project likes yet
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Like</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this like? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
