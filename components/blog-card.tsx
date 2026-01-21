"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, Share2, Calendar, Clock, FileText } from "lucide-react"
import { ShareDialog } from "./share-dialog"
import { useState, useEffect } from "react"
import { createBrowserClient } from "@/lib/client"
import { useAuth } from "@/lib/auth-context"
import { cn } from "@/lib/utils"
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

interface BlogCardProps {
  post: {
    id: string
    title: string
    slug: string
    excerpt: string | null
    cover_image: string | null
    published_at?: string
    created_at?: string
    read_time?: number | null
    tags?: string[]
    likesCount: number
    commentsCount: number
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function normalizeSlug(slug: string): string {
  return slug.trim()
}

export function BlogCard({ post }: BlogCardProps) {
  const { user } = useAuth()
  const [appUser, setAppUser] = useState<any>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [likeState, setLikeState] = useState({ count: post.likesCount, liked: false, loading: false })
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const normalizedPostSlug = normalizeSlug(post.slug)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      setAppUser(session?.user || null)
    }
    checkAuth()
  }, [])

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault()
    
    if (!appUser) {
      setShowLoginDialog(true)
      return
    }

    if (likeState.liked || likeState.loading) return

    try {
      setLikeState((prev) => ({ ...prev, loading: true }))

      const supabase = createBrowserClient()

      const { error } = await supabase.from("post_likes").insert({
        post_id: post.id,
        user_id: appUser.id,
      })

      if (!error) {
        setLikeState({
          count: likeState.count + 1,
          liked: true,
          loading: false,
        })
      }
    } catch {
      console.error("Failed to like post")
      setLikeState((prev) => ({ ...prev, loading: false }))
    }
  }

  return (
    <>
      <Link href={`/blog/${normalizedPostSlug}`} className="block">
        <Card className="group overflow-hidden border border-border/30 bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1 h-full cursor-pointer">
          <div className="relative aspect-video overflow-hidden bg-muted">
            {post.cover_image ? (
              <Image
                src={post.cover_image || "/placeholder.svg"}
                alt={post.title}
                fill
                className="object-cover transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
                <FileText className="h-12 w-12 text-muted-foreground/50" />
              </div>
            )}
          </div>

          <CardContent className="p-5">
            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-1">
                {post.tags.slice(0, 2).map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            {/* Title */}
            <h3 className="mb-2 text-lg font-bold line-clamp-2 transition-colors hover:text-primary text-foreground">
              {post.title}
            </h3>

            {/* Excerpt */}
            {post.excerpt && (
              <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                {post.excerpt}
              </p>
            )}

            {/* Meta */}
            <div className="mb-4 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {formatDate(post.published_at || post.created_at || new Date().toISOString())}
              </span>
              {post.read_time && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.read_time} min read
                </span>
              )}
            </div>

            {/* Actions */}
            <div
              className="flex items-center justify-between border-t border-border/50 pt-4 mt-4"
              onClick={(e) => e.preventDefault()}
            >
              <div className="flex items-center gap-4">
                <button
                  onClick={handleLike}
                  disabled={likeState.loading}
                  suppressHydrationWarning
                  className={cn(
                    "flex items-center gap-1 text-sm transition-colors",
                    likeState.liked
                      ? "text-red-500"
                      : "text-muted-foreground hover:text-red-500"
                  )}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      likeState.liked && "fill-red-500"
                    )}
                  />
                  {likeState.count}
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    window.location.href = `/blog/${normalizedPostSlug}`
                  }}
                  suppressHydrationWarning
                  className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <MessageCircle className="h-4 w-4" />
                  {post.commentsCount}
                </button>
              </div>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  setShareOpen(true)
                }}
                suppressHydrationWarning
                className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>
          </CardContent>
        </Card>
      </Link>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={post.title}
        url={`/blog/${normalizedPostSlug}`}
      />

      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign in required</AlertDialogTitle>
            <AlertDialogDescription>
              Please sign in to like this post.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction asChild>
              <Link href="/auth/login">Sign In</Link>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
