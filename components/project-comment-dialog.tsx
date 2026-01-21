"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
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
import { createBrowserClient } from "@/lib/client"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"
import Link from "next/link"

interface ProjectCommentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projectId: string
  projectTitle: string
  onCommentAdded?: () => void
}

export function ProjectCommentDialog({
  open,
  onOpenChange,
  projectId,
  projectTitle,
  onCommentAdded,
}: ProjectCommentDialogProps) {
  const { user } = useAuth()
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [showLoginDialog, setShowLoginDialog] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) {
      setShowLoginDialog(true)
      return
    }

    if (!content.trim()) return

    setLoading(true)
    try {
      const supabase = createBrowserClient()
      const { error } = await supabase.from("project_comments").insert({
        project_id: projectId,
        user_id: user.id,
        author_name: user.user_metadata?.full_name || user.email,
        author_email: user.email,
        content,
        user_type: user.user_metadata?.role || "visitor",
        approved: false,
      })

      if (!error) {
        setSubmitted(true)
        setContent("")
        setTimeout(() => {
          setSubmitted(false)
          onOpenChange(false)
        }, 2000)
        onCommentAdded?.()
      }
    } catch {
      console.error("Failed to add comment")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Comment on "{projectTitle}"</DialogTitle>
          </DialogHeader>

        {submitted ? (
          <div className="py-8 text-center">
            <p className="text-sm text-muted-foreground">
              Thank you! Your comment has been submitted and is awaiting approval.
            </p>
          </div>
        ) : !user ? (
          <div className="py-8 text-center">
            <p className="mb-4 text-sm text-muted-foreground">Login to leave a comment on this project.</p>
            <Link href="/auth/login">
              <Button>Sign in to Comment</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="content">Write your comment</Label>
              <Textarea
                id="content"
                placeholder="Share your thoughts about this project..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={loading}
                rows={4}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !content.trim()}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>

    {/* Login Required Dialog */}
    <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Login Required</AlertDialogTitle>
          <AlertDialogDescription>
            You need to log in to comment on projects. Please sign in to continue.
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
  </>
  )
}
