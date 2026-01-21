"use client"

import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, User } from "lucide-react"

interface Post {
  title: string
  content: string
  cover_image: string | null
  published_at: string
  read_time: number | null
  tags: string[]
}

interface BlogPostContentProps {
  post: Post
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function BlogPostContent({ post }: BlogPostContentProps) {
  return (
    <div>
      {/* Cover Image */}
      {post.cover_image && (
        <div className="relative mb-8 aspect-video overflow-hidden rounded-xl bg-muted">
          <Image
            src={post.cover_image || "/placeholder.svg"}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      )}

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Title */}
      <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl text-balance">
        {post.title}
      </h1>

      {/* Meta */}
      <div className="mb-8 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-2">
          <User className="h-4 w-4" />
          Author
        </span>
        <span className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          {formatDate(post.published_at)}
        </span>
        {post.read_time && (
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {post.read_time} min read
          </span>
        )}
      </div>

      {/* Content */}
      <div 
        className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-pre:bg-muted prose-pre:border prose-pre:border-border"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />
    </div>
  )
}
