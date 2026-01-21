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
import { Plus, Pencil, Trash2, Briefcase, Loader2, Calendar } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { FileUpload } from "@/components/file-upload"

interface Experience {
  id: string
  company: string
  position: string
  start_date: string
  end_date: string | null
  is_current: boolean
  description: string | null
  technologies: string[]
  certificate_url: string | null
}

interface FormData {
  company: string
  position: string
  start_date: string
  end_date: string | null
  is_current: boolean
  description: string | null
  technologies: string
  certificate_url: string | null
}

const emptyExperience: FormData = {
  company: "",
  position: "",
  start_date: "",
  end_date: null,
  is_current: false,
  description: null,
  technologies: "",
  certificate_url: null,
}

export default function ExperienceAdminPage() {
  const [experience, setExperience] = useState<Experience[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(emptyExperience)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [profileId, setProfileId] = useState<string | null>(null)

  useEffect(() => {
    fetchProfileId()
    fetchExperience()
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

  const fetchExperience = async () => {
    const supabase = createBrowserClient()
    const { data } = await supabase
      .from("experience")
      .select("*")
      .order("start_date", { ascending: false })
    setExperience(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      if (!profileId) {
        setMessage({ type: "error", text: "Profile not found. Please refresh the page." })
        setSaving(false)
        return
      }

      const supabase = createBrowserClient()
      const expData = {
        profile_id: profileId,
        company: formData.company,
        position: formData.position,
        start_date: formData.start_date,
        end_date: formData.is_current ? null : formData.end_date || null,
        is_current: formData.is_current,
        description: formData.description || null,
        certificate_url: formData.certificate_url || null,
      }

      // Only include technologies if it's not empty
      if (formData.technologies && formData.technologies.trim()) {
        (expData as any).technologies = formData.technologies.split(",").map((t) => t.trim())
      }

      console.log("Submitting experience data:", expData)

      if (editingId) {
        const { error } = await supabase.from("experience").update(expData).eq("id", editingId)
        if (error) throw error
        setMessage({ type: "success", text: "Experience updated successfully!" })
      } else {
        const { error } = await supabase.from("experience").insert(expData)
        if (error) throw error
        setMessage({ type: "success", text: "Experience added successfully!" })
      }

      await fetchExperience()
      setTimeout(() => {
        setDialogOpen(false)
        setFormData(emptyExperience)
        setEditingId(null)
      }, 500)
    } catch (err) {
      let errorMessage = "Failed to save experience"
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (typeof err === "object" && err !== null && "message" in err) {
        errorMessage = String((err as any).message)
      } else if (typeof err === "string") {
        errorMessage = err
      }
      console.error("Experience error:", errorMessage)
      setMessage({ type: "error", text: errorMessage })
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (exp: Experience) => {
    setFormData({
      company: exp.company,
      position: exp.position,
      start_date: exp.start_date,
      end_date: exp.end_date,
      is_current: exp.is_current,
      description: exp.description,
      technologies: exp.technologies.join(", "),
      certificate_url: exp.certificate_url,
    })
    setEditingId(exp.id)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    await supabase.from("experience").delete().eq("id", deleteId)
    setExperience(experience.filter((e) => e.id !== deleteId))
    setDeleteId(null)
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", year: "numeric" })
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
          <h2 className="text-2xl font-bold tracking-tight">Experience</h2>
          <p className="text-muted-foreground">Manage your work experience</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setFormData(emptyExperience)
            setEditingId(null)
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Experience
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Experience" : "Add Experience"}</DialogTitle>
            </DialogHeader>
            {message && (
              <div
                className={`rounded-md p-3 text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {message.text}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4" suppressHydrationWarning>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">Company</Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    required
                    suppressHydrationWarning
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    required
                    suppressHydrationWarning
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="is_current"
                  checked={formData.is_current}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_current: checked })}
                />
                <Label htmlFor="is_current">Currently working here</Label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    suppressHydrationWarning
                  />
                </div>
                {!formData.is_current && (
                  <div className="space-y-2">
                    <Label htmlFor="end_date">End Date</Label>
                    <Input
                      id="end_date"
                      type="date"
                      value={formData.end_date || ""}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      suppressHydrationWarning
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="technologies">Technologies (comma separated)</Label>
                <Input
                  id="technologies"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, Node.js, PostgreSQL"
                  suppressHydrationWarning
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  suppressHydrationWarning
                />
              </div>

              <FileUpload
                label="Certificate"
                bucket="portfolio"
                currentUrl={formData.certificate_url}
                onUploadSuccess={(url) => setFormData({ ...formData, certificate_url: url })}
                accept="application/pdf,image/*"
                maxSizeMB={10}
                description="Upload your certificate (PDF or Image)"
              />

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
            <Briefcase className="h-5 w-5" />
            Work Experience ({experience.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {experience.length > 0 ? (
            <div className="space-y-4">
              {experience.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-start justify-between gap-4 rounded-lg border border-border p-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{exp.position}</h3>
                      {exp.is_current && <Badge variant="secondary">Current</Badge>}
                    </div>
                    <p className="text-sm text-secondary">{exp.company}</p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(exp.start_date)} - {exp.end_date ? formatDate(exp.end_date) : "Present"}
                    </p>
                    {exp.description && (
                      <p className="mt-2 text-sm text-muted-foreground">{exp.description}</p>
                    )}
                    {exp.technologies.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {exp.technologies.map((tech) => (
                          <Badge key={tech} variant="outline" className="text-xs">
                            {tech}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(exp)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => setDeleteId(exp.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Briefcase className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No experience entries yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Experience</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this experience entry?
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
