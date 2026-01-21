"use client"

import React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import { Plus, Pencil, Trash2, FolderOpen, Loader2, ExternalLink, Github } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { FileUpload } from "@/components/file-upload"

interface Project {
  id: string
  title: string
  description: string
  image_url: string | null
  live_url: string | null
  github_url: string | null
  technologies: string[]
  is_featured: boolean
  display_order: number
}

const emptyProject = {
  title: "",
  description: "",
  image_url: "",
  live_url: "",
  github_url: "",
  technologies: "",
  is_featured: false,
  display_order: 0,
}

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileId, setProfileId] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(emptyProject)

  useEffect(() => {
    fetchProfileId()
    fetchProjects()
  }, [])

  const fetchProfileId = async () => {
    const supabase = createBrowserClient()
    try {
      // Try to fetch existing profile
      const { data } = await supabase.from("profile").select("id").limit(1)
      if (data && data.length > 0) {
        setProfileId(data[0].id)
      } else {
        // Create new profile if none exists
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const { data: newProfile } = await supabase
            .from("profile")
            .insert({ user_id: user.id, full_name: "", title: "" })
            .select("id")
            .single()
          if (newProfile) setProfileId(newProfile.id)
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err)
    }
  }

  const fetchProjects = async () => {
    const supabase = createBrowserClient()
    const { data } = await supabase
      .from("projects")
      .select("*")
      .order("display_order", { ascending: true })
    setProjects(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (!profileId) {
        alert("Profile not found. Please refresh the page.")
        setSaving(false)
        return
      }

      const supabase = createBrowserClient()
      const projectData = {
        profile_id: profileId,
        title: formData.title,
        description: formData.description,
        image_url: formData.image_url || null,
        live_url: formData.live_url || null,
        github_url: formData.github_url || null,
        technologies: formData.technologies ? formData.technologies.split(",").map((t) => t.trim()) : [],
        is_featured: formData.is_featured,
        display_order: formData.display_order,
      }

      if (editingId) {
        await supabase.from("projects").update(projectData).eq("id", editingId)
      } else {
        await supabase.from("projects").insert(projectData)
      }

      await fetchProjects()
      setDialogOpen(false)
      setFormData(emptyProject)
      setEditingId(null)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (project: Project) => {
    setFormData({
      title: project.title,
      description: project.description,
      image_url: project.image_url || "",
      live_url: project.live_url || "",
      github_url: project.github_url || "",
      technologies: project.technologies.join(", "),
      is_featured: project.is_featured,
      display_order: project.display_order,
    })
    setEditingId(project.id)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    await supabase.from("projects").delete().eq("id", deleteId)
    setProjects(projects.filter((p) => p.id !== deleteId))
    setDeleteId(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6 px-4 sm:px-0">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Projects</h2>
          <p className="text-muted-foreground">Manage your portfolio projects</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setFormData(emptyProject)
            setEditingId(null)
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Project
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Project" : "Add New Project"}</DialogTitle>
              <DialogDescription>
                {editingId ? "Update your project details below" : "Add a new project to your portfolio"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="display_order">Display Order</Label>
                  <Input
                    id="display_order"
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="technologies">Technologies (comma separated)</Label>
                <Input
                  id="technologies"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, TypeScript, Node.js"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="live_url">Live URL</Label>
                  <Input
                    id="live_url"
                    value={formData.live_url}
                    onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="github_url">GitHub URL</Label>
                  <Input
                    id="github_url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    placeholder="https://github.com/..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_url">Project Image</Label>
                <FileUpload
                  label="Project Image"
                  bucket="portfolio"
                  currentUrl={formData.image_url}
                  onUploadSuccess={(url) => setFormData({ ...formData, image_url: url })}
                  accept="image/*"
                  maxSizeMB={5}
                  description="Upload a screenshot or thumbnail for your project"
                />
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="is_featured"
                  checked={formData.is_featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_featured: checked })}
                />
                <Label htmlFor="is_featured">Featured Project</Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {editingId ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            All Projects ({projects.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {projects.length > 0 ? (
            <div className="space-y-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{project.title}</h3>
                      {project.is_featured && (
                        <Badge variant="secondary">Featured</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                      {project.description}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <Badge key={tech} variant="outline" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {project.live_url && (
                      <Button variant="ghost" size="icon" asChild>
                        <a href={project.live_url} target="_blank" rel="noreferrer">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    {project.github_url && (
                      <Button variant="ghost" size="icon" asChild>
                        <a href={project.github_url} target="_blank" rel="noreferrer">
                          <Github className="h-4 w-4" />
                        </a>
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(project)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => setDeleteId(project.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <FolderOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No projects yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this project? This action cannot be undone.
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
