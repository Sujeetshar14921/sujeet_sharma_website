"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { Check, X, Trash2, MessageSquare, Loader2 } from "lucide-react"
import { createBrowserClient } from "@/lib/client"

interface Comment {
  id: string
  post_id?: string
  project_id?: string
  author_name: string
  author_email: string
  content: string
  approved: boolean
  created_at: string
  posts?: { title: string } | null
  projects?: { title: string } | null
}

export default function CommentsAdminPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    const supabase = createBrowserClient()
    const { data: blogComments } = await supabase
      .from("post_comments")
      .select("*")
      .order("created_at", { ascending: false })
    
    const { data: projectComments } = await supabase
      .from("project_comments")
      .select("*")
      .order("created_at", { ascending: false })
    
    const allComments = [
      ...(blogComments || []),
      ...(projectComments || [])
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    
    setComments(allComments as Comment[])
    setLoading(false)
  }

  const handleApprove = async (id: string, approve: boolean) => {
    const supabase = createBrowserClient()
    const comment = comments.find((c) => c.id === id)
    const table = comment?.post_id ? "post_comments" : "project_comments"
    await supabase.from(table).update({ approved: approve }).eq("id", id)
    setComments(comments.map((c) => (c.id === id ? { ...c, approved: approve } : c)))
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    const comment = comments.find((c) => c.id === deleteId)
    const table = comment?.post_id ? "post_comments" : "project_comments"
    await supabase.from(table).delete().eq("id", deleteId)
    setComments(comments.filter((c) => c.id !== deleteId))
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

  const pendingComments = comments.filter((c) => !c.approved)
  const approvedComments = comments.filter((c) => c.approved)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 sm:px-0">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Comments</h2>
        <p className="text-muted-foreground">
          Moderate and manage blog post comments
        </p>
      </div>

      {/* Pending Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-secondary" />
            Pending Approval ({pendingComments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingComments.length > 0 ? (
            <div className="space-y-4">
              {pendingComments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border border-secondary/50 bg-secondary/5 p-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{comment.author_name}</span>
                        <span className="text-sm text-muted-foreground">
                          {comment.author_email}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        On: {comment.posts?.title || comment.projects?.title || "Unknown"}
                      </p>
                      <p className="mt-2">{comment.content}</p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {formatDate(comment.created_at)}
                      </p>
                    </div>
                    <div className="flex gap-2 w-full lg:w-auto flex-col lg:flex-row">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 border-green-500 text-green-500 hover:bg-green-500 hover:text-white bg-transparent w-full lg:w-auto"
                        onClick={() => handleApprove(comment.id, true)}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground bg-transparent w-full lg:w-auto"
                        onClick={() => setDeleteId(comment.id)}
                      >
                        <X className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No pending comments
            </div>
          )}
        </CardContent>
      </Card>

      {/* Approved Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-green-500" />
            Approved ({approvedComments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {approvedComments.length > 0 ? (
            <div className="space-y-4">
              {approvedComments.map((comment) => (
                <div
                  key={comment.id}
                  className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 rounded-lg border border-border p-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{comment.author_name}</span>
                      <Badge variant="outline" className="text-green-500">
                        Approved
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      On: {comment.posts?.title || comment.projects?.title || "Unknown"}
                    </p>
                    <p className="mt-2 text-sm">{comment.content}</p>
                  </div>
                  <div className="flex gap-2 lg:flex-none">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteId(comment.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              No approved comments
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Comment</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this comment? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
