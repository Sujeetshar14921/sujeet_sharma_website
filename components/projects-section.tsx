"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExternalLink, Github, Folder, Heart, MessageCircle, Share2 } from "lucide-react"
import { ShareDialog } from "./share-dialog"
import { ProjectCommentDialog } from "./project-comment-dialog"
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

interface Project {
  id: string
  title: string
  description: string
  image_url: string | null
  live_url: string | null
  github_url: string | null
  technologies: string[]
  is_featured: boolean
  likesCount?: number
  commentsCount?: number
}

interface ProjectsSectionProps {
  projects: Project[]
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const { user } = useAuth()
  const [appUser, setAppUser] = useState<any>(null)
  const [isAuthChecking, setIsAuthChecking] = useState(true)
  const [shareOpen, setShareOpen] = useState<{ [key: string]: boolean }>({})
  const [likeStates, setLikeStates] = useState<{ [key: string]: { count: number; liked: boolean; loading: boolean } }>({})
  const [commentOpen, setCommentOpen] = useState<{ [key: string]: boolean }>({})
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set())
  
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createBrowserClient()
      const { data: { session } } = await supabase.auth.getSession()
      setAppUser(session?.user || null)
      setIsAuthChecking(false)
    }
    checkAuth()
  }, [])
  
  const featuredProjects = projects.filter((p) => p.is_featured)
  const otherProjects = projects.filter((p) => !p.is_featured)

  // Initialize like states
  const initializeLikeState = (projectId: string, count: number) => {
    if (!likeStates[projectId]) {
      setLikeStates((prev) => ({
        ...prev,
        [projectId]: { count, liked: false, loading: false },
      }))
    }
  }

  const handleLike = async (projectId: string) => {
    if (!appUser) {
      setShowLoginDialog(true)
      return
    }

    const state = likeStates[projectId]
    if (state?.liked || state?.loading) return

    try {
      setLikeStates((prev) => ({
        ...prev,
        [projectId]: { ...prev[projectId], loading: true },
      }))

      const supabase = createBrowserClient()

      const { error } = await supabase.from("project_likes").insert({
        project_id: projectId,
        user_id: appUser.id,
      })

      if (!error) {
        setLikeStates((prev) => ({
          ...prev,
          [projectId]: {
            count: prev[projectId].count + 1,
            liked: true,
            loading: false,
          },
        }))
      }
    } catch {
      console.error("Failed to like project")
      setLikeStates((prev) => ({
        ...prev,
        [projectId]: { ...prev[projectId], loading: false },
      }))
    }
  }

  const handleCommentClick = (projectId: string) => {
    if (!user) {
      setShowLoginDialog(true)
      return
    }
    setCommentOpen({ ...commentOpen, [projectId]: !commentOpen[projectId] })
  }

  return (
    <section id="projects" className="py-20 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">
            Featured <span className="text-primary">Projects</span>
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            A selection of projects I&apos;ve worked on
          </p>
        </div>

        {projects.length > 0 ? (
          <>
            {/* Featured Projects */}
            {featuredProjects.length > 0 && (
              <>
                {/* Mobile: Horizontal scroll */}
                <div className="block md:hidden overflow-x-auto overflow-y-hidden scrollbar-hide snap-x snap-mandatory mb-12">
                  <div className="flex flex-nowrap gap-4 pb-2 px-4">
                    {featuredProjects.map((project) => (
                      <div key={project.id} className="flex-none shrink-0 w-full sm:w-96 snap-center">
                        <Card
                          className="group h-full overflow-hidden border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1"
                        >
                          <div className="relative aspect-video overflow-hidden bg-muted">
                            {project.image_url && !failedImages.has(project.id) ? (
                              <>
                                <Image
                                  src={project.image_url}
                                  alt={project.title}
                                  fill
                                  className="object-cover transition-transform group-hover:scale-105"
                                  priority={false}
                                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                  onError={() => setFailedImages(prev => new Set(prev).add(project.id))}
                                />
                              </>
                            ) : (
                              <div className="flex h-full items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
                                <Folder className="h-16 w-16 text-muted-foreground/50" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-linear-to-t from-background/80 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                          </div>
                          <CardContent className="p-5 flex flex-col h-full">
                            <h3 className="mb-2 text-lg font-bold text-foreground">{project.title}</h3>
                            <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                              {project.description}
                            </p>
                            <div className="mb-4 flex flex-wrap gap-2">
                              {project.technologies.slice(0, 4).map((tech) => (
                                <Badge key={tech} variant="secondary" className="text-xs bg-primary/10 text-primary border-0">
                                  {tech}
                                </Badge>
                              ))}
                              {project.technologies.length > 4 && (
                                <Badge variant="outline" className="text-xs">
                                  +{project.technologies.length - 4}
                                </Badge>
                              )}
                            </div>
                            <div className="flex gap-2 pt-2 pb-4 border-b border-border/50">
                              {project.live_url && (
                                <Button asChild size="sm" variant="default" className="text-xs">
                                  <Link href={project.live_url} target="_blank">
                                    <ExternalLink className="mr-1 h-3 w-3" />
                                    Live Demo
                                  </Link>
                                </Button>
                              )}
                              {project.github_url && (
                                <Button asChild size="sm" variant="outline">
                                  <Link href={project.github_url} target="_blank">
                                    <Github className="mr-1 h-3 w-3" />
                                    Code
                                  </Link>
                                </Button>
                              )}
                            </div>
                            {/* Engagement Actions */}
                            <div className="flex items-center justify-between pt-4">
                              <div className="flex items-center gap-4">
                                <button
                                  onClick={() => {
                                    initializeLikeState(project.id, project.likesCount || 0)
                                    handleLike(project.id)
                                  }}
                                  suppressHydrationWarning
                                  className={cn(
                                    "flex items-center gap-1 text-sm transition-colors",
                                    likeStates[project.id]?.liked
                                      ? "text-red-500"
                                      : "text-muted-foreground hover:text-red-500"
                                  )}
                                  disabled={likeStates[project.id]?.loading}
                                >
                                  <Heart
                                    className={cn(
                                      "h-4 w-4",
                                      likeStates[project.id]?.liked && "fill-red-500"
                                    )}
                                  />
                                  {likeStates[project.id]?.count ?? project.likesCount ?? 0}
                                </button>
                                <button
                                  onClick={() => handleCommentClick(project.id)}
                                  suppressHydrationWarning
                                  className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                                >
                                  <MessageCircle className="h-4 w-4" />
                                  {project.commentsCount || 0}
                                </button>
                              </div>
                              <button
                                onClick={() => setShareOpen({ ...shareOpen, [project.id]: true })}
                                suppressHydrationWarning
                                className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                              >
                                <Share2 className="h-4 w-4" />
                                Share
                              </button>
                            </div>
                          </CardContent>
                        </Card>
                        <ShareDialog
                          open={shareOpen[project.id] || false}
                          onOpenChange={(open) => setShareOpen({ ...shareOpen, [project.id]: open })}
                          title={project.title}
                          url={`/projects/${project.id}`}
                        />
                        <ProjectCommentDialog
                          open={commentOpen[project.id] || false}
                          onOpenChange={(open) => setCommentOpen({ ...commentOpen, [project.id]: open })}
                          projectId={project.id}
                          projectTitle={project.title}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop: Featured Projects Grid */}
                <div className="hidden md:grid mb-12 gap-6 px-4 sm:px-0 md:grid-cols-2 lg:grid-cols-3">
                  {featuredProjects.map((project) => (
                    <div key={project.id}>
                      <Card
                        className="group overflow-hidden border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md transition-all duration-300 hover:shadow-xl hover:border-primary/50 hover:-translate-y-1"
                      >
                        <div className="relative aspect-video overflow-hidden bg-muted">
                          {project.image_url && !failedImages.has(project.id) ? (
                            <>
                              <Image
                                src={project.image_url}
                                alt={project.title}
                                fill
                                className="object-cover transition-transform group-hover:scale-105"
                                priority={false}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                onError={() => setFailedImages(prev => new Set(prev).add(project.id))}
                              />
                            </>
                          ) : (
                            <div className="flex h-full items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
                              <Folder className="h-16 w-16 text-muted-foreground/50" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-linear-to-t from-background/80 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                        </div>
                        <CardContent className="p-5">
                          <h3 className="mb-2 text-lg font-bold text-foreground">{project.title}</h3>
                          <p className="mb-4 text-sm text-muted-foreground line-clamp-2">
                            {project.description}
                          </p>
                          <div className="mb-4 flex flex-wrap gap-2">
                            {project.technologies.slice(0, 4).map((tech) => (
                              <Badge key={tech} variant="secondary" className="text-xs bg-primary/10 text-primary border-0">
                                {tech}
                              </Badge>
                            ))}
                            {project.technologies.length > 4 && (
                              <Badge variant="outline" className="text-xs">
                                +{project.technologies.length - 4}
                              </Badge>
                            )}
                          </div>
                          {/* Engagement Actions */}
                          <div className="flex items-center justify-between pt-4">
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => {
                                  initializeLikeState(project.id, project.likesCount || 0)
                                  handleLike(project.id)
                                }}
                                suppressHydrationWarning
                                className={cn(
                                  "flex items-center gap-1 text-sm transition-colors",
                                  likeStates[project.id]?.liked
                                    ? "text-red-500"
                                    : "text-muted-foreground hover:text-red-500"
                                )}
                                disabled={likeStates[project.id]?.loading}
                              >
                                <Heart
                                  className={cn(
                                    "h-4 w-4",
                                    likeStates[project.id]?.liked && "fill-red-500"
                                  )}
                                />
                                {likeStates[project.id]?.count ?? project.likesCount ?? 0}
                              </button>
                              <button
                                onClick={() => handleCommentClick(project.id)}
                                suppressHydrationWarning
                                className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                              >
                                <MessageCircle className="h-4 w-4" />
                                {project.commentsCount || 0}
                              </button>
                            </div>
                            <button
                              onClick={() => setShareOpen({ ...shareOpen, [project.id]: true })}
                              suppressHydrationWarning
                              className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                            >
                              <Share2 className="h-4 w-4" />
                              Share
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                      <ShareDialog
                        open={shareOpen[project.id] || false}
                        onOpenChange={(open) => setShareOpen({ ...shareOpen, [project.id]: open })}
                        title={project.title}
                        url={`/projects/${project.id}`}
                      />
                      <ProjectCommentDialog
                        open={commentOpen[project.id] || false}
                        onOpenChange={(open) => setCommentOpen({ ...commentOpen, [project.id]: open })}
                        projectId={project.id}
                        projectTitle={project.title}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <Card className="border-border/50 bg-card/50">
            <CardContent className="p-6 text-center">
              <Folder className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">
                Projects will appear here once added via the admin panel.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Other Projects */}
        {otherProjects.length > 0 && (
          <>
            <h3 className="mb-6 text-xl font-semibold">Other Projects</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherProjects.map((project) => (
                <div key={project.id}>
                  <Card
                    className="group h-full border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md transition-all duration-300 hover:shadow-lg hover:border-primary/50 flex flex-col"
                  >
                    <CardContent className="p-5 flex-1 flex flex-col">
                      <div className="mb-3 flex items-start justify-between">
                        <Folder className="h-8 w-8 text-primary" />
                        <div className="flex gap-2">
                          {project.github_url && (
                            <Link
                              href={project.github_url}
                              target="_blank"
                              className="text-muted-foreground hover:text-primary"
                            >
                              <Github className="h-4 w-4" />
                            </Link>
                          )}
                          {project.live_url && (
                            <Link
                              href={project.live_url}
                              target="_blank"
                              className="text-muted-foreground hover:text-primary"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                      <h4 className="mb-2 font-bold text-foreground">{project.title}</h4>
                      <p className="mb-3 text-sm text-muted-foreground line-clamp-2 flex-1">
                        {project.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="text-xs text-muted-foreground"
                          >
                            {tech}
                            {project.technologies.indexOf(tech) < Math.min(2, project.technologies.length - 1) && " • "}
                          </span>
                        ))}
                      </div>
                      {/* Engagement Actions */}
                      <div className="flex items-center justify-between border-t border-border/50 pt-3 mt-4">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              initializeLikeState(project.id, project.likesCount || 0)
                              handleLike(project.id)
                            }}
                            className={cn(
                              "flex items-center gap-1 text-xs transition-colors",
                              likeStates[project.id]?.liked
                                ? "text-red-500"
                                : "text-muted-foreground hover:text-red-500"
                            )}
                            disabled={likeStates[project.id]?.loading}
                          >
                            <Heart
                              className={cn(
                                "h-3 w-3",
                                likeStates[project.id]?.liked && "fill-red-500"
                              )}
                            />
                            {likeStates[project.id]?.count ?? project.likesCount ?? 0}
                          </button>
                          <button
                            onClick={() => handleCommentClick(project.id)}
                            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                          >
                            <MessageCircle className="h-3 w-3" />
                            {project.commentsCount || 0}
                          </button>
                        </div>
                        <button
                          onClick={() => setShareOpen({ ...shareOpen, [project.id]: true })}
                          className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                        >
                          <Share2 className="h-3 w-3" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                  <ShareDialog
                    open={shareOpen[project.id] || false}
                    onOpenChange={(open) => setShareOpen({ ...shareOpen, [project.id]: open })}
                    title={project.title}
                    url={`/projects/${project.id}`}
                  />
                  <ProjectCommentDialog
                    open={commentOpen[project.id] || false}
                    onOpenChange={(open) => setCommentOpen({ ...commentOpen, [project.id]: open })}
                    projectId={project.id}
                    projectTitle={project.title}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Login Required Dialog */}
      <AlertDialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Login Required</AlertDialogTitle>
            <AlertDialogDescription>
              You need to log in to like projects. Please sign in to continue.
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
