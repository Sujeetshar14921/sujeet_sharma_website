"use client"

import React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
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
import { Plus, Pencil, Trash2, GraduationCap, Loader2, Calendar } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { FileUpload } from "@/components/file-upload"

interface Education {
  id: string
  institution: string
  degree: string
  field_of_study: string
  start_date: string
  end_date: string | null
  description: string | null
  marksheet_url: string | null
  certificate_url: string | null
}

interface FormData {
  institution: string
  degree: string
  field_of_study: string
  start_date: string
  end_date: string | null
  description: string | null
  marksheet_url: string | null
  certificate_url: string | null
}

const emptyEducation: FormData = {
  institution: "",
  degree: "",
  field_of_study: "",
  start_date: "",
  end_date: null,
  description: null,
  marksheet_url: null,
  certificate_url: null,
}

export default function EducationAdminPage() {
  const [education, setEducation] = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(emptyEducation)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [profileId, setProfileId] = useState<string | null>(null)

  useEffect(() => {
    fetchProfileId()
    fetchEducation()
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

  const fetchEducation = async () => {
    const supabase = createBrowserClient()
    const { data } = await supabase
      .from("education")
      .select("*")
      .order("start_date", { ascending: false })
    setEducation(data || [])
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
      const eduData = {
        profile_id: profileId,
        institution: formData.institution,
        degree: formData.degree,
        field_of_study: formData.field_of_study,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        description: formData.description || null,
        marksheet_url: formData.marksheet_url || null,
        certificate_url: formData.certificate_url || null,
      }

      console.log("Submitting education data:", eduData)

      if (editingId) {
        const { error } = await supabase.from("education").update(eduData).eq("id", editingId)
        if (error) throw error
        setMessage({ type: "success", text: "Education updated successfully!" })
      } else {
        const { error } = await supabase.from("education").insert(eduData)
        if (error) throw error
        setMessage({ type: "success", text: "Education added successfully!" })
      }

      await fetchEducation()
      setTimeout(() => {
        setDialogOpen(false)
        setFormData(emptyEducation)
        setEditingId(null)
      }, 500)
    } catch (err) {
      let errorMessage = "Failed to save education"
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (typeof err === "object" && err !== null && "message" in err) {
        errorMessage = String((err as any).message)
      } else if (typeof err === "string") {
        errorMessage = err
      }
      console.error("Education error:", errorMessage)
      setMessage({ type: "error", text: errorMessage })
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (edu: Education) => {
    setFormData({
      institution: edu.institution,
      degree: edu.degree,
      field_of_study: edu.field_of_study,
      start_date: edu.start_date,
      end_date: edu.end_date,
      description: edu.description,
      marksheet_url: edu.marksheet_url,
      certificate_url: edu.certificate_url,
    })
    setEditingId(edu.id)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    await supabase.from("education").delete().eq("id", deleteId)
    setEducation(education.filter((e) => e.id !== deleteId))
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
          <h2 className="text-2xl font-bold tracking-tight">Education</h2>
          <p className="text-muted-foreground">Manage your educational background</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setFormData(emptyEducation)
            setEditingId(null)
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Education
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Education" : "Add Education"}</DialogTitle>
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="institution">Institution</Label>
                <Input
                  id="institution"
                  value={formData.institution}
                  onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                  placeholder="University Name"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="degree">Degree</Label>
                  <Input
                    id="degree"
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    placeholder="Bachelor's, Master's, etc."
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="field_of_study">Field of Study</Label>
                  <Input
                    id="field_of_study"
                    value={formData.field_of_study}
                    onChange={(e) => setFormData({ ...formData, field_of_study: e.target.value })}
                    placeholder="Computer Science"
                    required
                  />
                </div>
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
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date (optional)</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date || ""}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description || ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <FileUpload
                label="Marksheet"
                bucket="portfolio"
                currentUrl={formData.marksheet_url}
                onUploadSuccess={(url) => setFormData({ ...formData, marksheet_url: url })}
                accept="application/pdf,image/*"
                maxSizeMB={10}
                description="Upload your marksheet (PDF or Image)"
              />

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
            <GraduationCap className="h-5 w-5" />
            Education History ({education.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {education.length > 0 ? (
            <div className="space-y-4">
              {education.map((edu) => (
                <div
                  key={edu.id}
                  className="flex items-start justify-between gap-4 rounded-lg border border-border p-4"
                >
                  <div>
                    <h3 className="font-medium">{edu.degree} in {edu.field_of_study}</h3>
                    <p className="text-sm text-primary">{edu.institution}</p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {formatDate(edu.start_date)} - {edu.end_date ? formatDate(edu.end_date) : "Present"}
                    </p>
                    {edu.description && (
                      <p className="mt-2 text-sm text-muted-foreground">{edu.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(edu)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      onClick={() => setDeleteId(edu.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <GraduationCap className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No education entries yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Education</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this education entry?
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
