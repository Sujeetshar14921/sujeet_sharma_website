"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Heart, Share2 } from "lucide-react"
import { ShareDialog } from "./share-dialog"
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
import { cn } from "@/lib/utils"
import Link from "next/link"

// Generate UUID v4 for browser
function generateUUID(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

interface BlogPostActionsProps {
  postId: string
  likesCount: number
  slug: string
  title: string
}

export function BlogPostActions({ postId, likesCount: initialLikes, slug, title }: BlogPostActionsProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [hasLiked, setHasLiked] = useState(false)
  const [isLiking, setIsLiking] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [showLoginDialog, setShowLoginDialog] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user || null)
      setIsAuthChecking(false)
    }
    checkAuth()
  }, [])

  const handleLike = async () => {
    if (!user) {
      setShowLoginDialog(true)
      return
    }

    if (hasLiked || isLiking) return

    setIsLiking(true)
    try {
      const supabase = createBrowserClient()
      
      // Get a unique identifier for the visitor
      const visitorId = localStorage.getItem("visitor_id") || generateUUID()
      localStorage.setItem("visitor_id", visitorId)

      const { error } = await supabase.from("post_likes").insert({
        post_id: postId,
        visitor_id: visitorId,
      })

      if (error) {
        console.error("Failed to like post:", error.message)
        throw error
      }
      
      setLikes((prev) => prev + 1)
      setHasLiked(true)
    } catch (err) {
      console.error("Like operation error:", err instanceof Error ? err.message : String(err))
      alert("Failed to like post. Please try again.")
    } finally {
      setIsLiking(false)
    }
  }

  return (
    <>
      <div className="my-8 flex items-center justify-center gap-4 border-y border-border py-6">
        <Button
          variant="outline"
          size="lg"
          className={cn(
            "gap-2",
            hasLiked && "border-red-500 text-red-500"
          )}
          onClick={handleLike}
          disabled={hasLiked || isLiking}
        >
          <Heart className={cn("h-5 w-5", hasLiked && "fill-red-500")} />
          {likes} {likes === 1 ? "Like" : "Likes"}
        </Button>

        <Button
          variant="outline"
          size="lg"
          className="gap-2 bg-transparent"
          onClick={() => setShareOpen(true)}
        >
          <Share2 className="h-5 w-5" />
          Share
        </Button>
      </div>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={title}
        url={`/blog/${slug}`}
      />

      {/* Login Required Dialog */}
      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Login Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to log in to like posts. Please sign in to continue.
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
