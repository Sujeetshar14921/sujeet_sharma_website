"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { MessageCircle, Send, Loader2, CheckCircle } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import Link from "next/link"

interface Comment {
  id: string
  author_name: string
  author_email: string
  content: string
  created_at: string
}

interface CommentSectionProps {
  postId: string
  comments: Comment[]
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function CommentSection({ postId, comments: initialComments }: CommentSectionProps) {
  const [comments] = useState(initialComments)
  const [visibleCount, setVisibleCount] = useState(3)
  const [user, setUser] = useState<any>(null)
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const [content, setContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)
      setIsAuthChecking(false)
    }
    checkAuth()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setShowLoginDialog(true)
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const supabase = createBrowserClient()
      const { error: submitError } = await supabase.from("post_comments").insert({
        post_id: postId,
        author_name: user.user_metadata?.full_name || user.email,
        author_email: user.email,
        content: content,
        user_type: user.user_metadata?.role || "visitor",
      })

      if (submitError) throw submitError

      setSubmitted(true)
      setContent("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit comment")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mt-12">
      <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold">
        <MessageCircle className="h-6 w-6 text-primary" />
        Comments ({comments.length})
      </h2>

      {/* Comment Form */}
      <Card className="mb-8 border-border/50 bg-card/50">
        <CardHeader>
          <CardTitle className="text-lg">Leave a Comment</CardTitle>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="flex flex-col items-center py-6 text-center">
              <CheckCircle className="mb-3 h-12 w-12 text-green-500" />
              <p className="font-medium">Thank you for your comment!</p>
              <p className="text-sm text-muted-foreground">
                Your comment will appear after approval.
              </p>
              <Button
                variant="outline"
                className="mt-4 bg-transparent"
                onClick={() => setSubmitted(false)}
              >
                Post Another Comment
              </Button>
            </div>
          ) : !user ? (
            <div className="rounded-lg border border-dashed border-primary/30 bg-primary/5 p-6 text-center">
              <MessageCircle className="mx-auto mb-3 h-10 w-10 text-primary/50" />
              <p className="mb-3 font-medium text-foreground">Want to leave a comment?</p>
              <p className="mb-4 text-sm text-muted-foreground">Login to share your thoughts on this post.</p>
              <Link href="/auth/login">
                <Button className="gap-2">Sign in to Comment</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="content">Write your comment</Label>
                <Textarea
                  id="content"
                  placeholder="Share your thoughts..."
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setContent("")} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting || !content.trim()}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Comments List */}
      {comments.length > 0 ? (
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle className="text-lg">Comments ({comments.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="space-y-0 divide-y divide-border/30">
              <div className="max-h-125 overflow-y-auto pr-2">
                {comments.slice(0, visibleCount).map((comment) => (
                  <div key={comment.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {getInitials(comment.author_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="mb-1 flex items-center gap-2">
                          <span className="font-medium">{comment.author_name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground wrap-break-word">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {visibleCount < comments.length && (
                <div className="p-3 text-center border-t border-border/30">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setVisibleCount(comments.length)}
                    className="w-full"
                  >
                    Load All {comments.length - visibleCount} More Comments
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/50 bg-card/50">
          <CardContent className="p-8 text-center">
            <MessageCircle className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="text-muted-foreground">
              No comments yet. Be the first to share your thoughts!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Login Required Dialog */}
      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Login Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to log in to leave a comment. Please sign in to continue.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link href="/auth/login">Login</Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
