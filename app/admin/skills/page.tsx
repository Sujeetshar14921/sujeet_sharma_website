"use client"

import React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { Plus, Pencil, Trash2, Code2, Loader2, Image as ImageIcon } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { FileUpload } from "@/components/file-upload"

interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
  logo_url?: string | null
  link_url?: string | null
}

const categories = ["frontend", "backend", "database", "devops", "tools", "other"]

const emptySkill = {
  name: "",
  category: "frontend",
  proficiency: 80,
  logo_url: "",
  link_url: "",
}

export default function SkillsAdminPage() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState(emptySkill)
  const [profileId, setProfileId] = useState<string | null>(null)

  useEffect(() => {
    fetchProfileId()
    fetchSkills()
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

  const fetchSkills = async () => {
    const supabase = createBrowserClient()
    const { data } = await supabase
      .from("skills")
      .select("*")
      .order("category", { ascending: true })
      .order("proficiency", { ascending: false })
    setSkills(data || [])
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (!profileId) {
        console.error("Profile ID not found")
        setSaving(false)
        return
      }

      const supabase = createBrowserClient()
      const skillData = {
        profile_id: profileId,
        name: formData.name,
        category: formData.category,
        proficiency: formData.proficiency,
        logo_url: formData.logo_url || null,
        link_url: formData.link_url || null,
      }

      if (editingId) {
        await supabase.from("skills").update(skillData).eq("id", editingId)
      } else {
        await supabase.from("skills").insert(skillData)
      }

      await fetchSkills()
      setDialogOpen(false)
      setFormData(emptySkill)
      setEditingId(null)
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (skill: Skill) => {
    setFormData({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency,
      logo_url: skill.logo_url || "",
      link_url: skill.link_url || "",
    })
    setEditingId(skill.id)
    setDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const supabase = createBrowserClient()
    await supabase.from("skills").delete().eq("id", deleteId)
    setSkills(skills.filter((s) => s.id !== deleteId))
    setDeleteId(null)
  }

  const groupedSkills = skills.reduce((acc, skill) => {
    if (!acc[skill.category]) {
      acc[skill.category] = []
    }
    acc[skill.category].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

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
          <h2 className="text-2xl font-bold tracking-tight">Skills</h2>
          <p className="text-muted-foreground">Manage your technical skills</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setFormData(emptySkill)
            setEditingId(null)
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Skill" : "Add Skill"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Skill Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="React, TypeScript, etc."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat} className="capitalize">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proficiency">Proficiency ({formData.proficiency}%)</Label>
                <Input
                  id="proficiency"
                  type="range"
                  min="0"
                  max="100"
                  value={formData.proficiency}
                  onChange={(e) => setFormData({ ...formData, proficiency: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Logo Image</Label>
                <FileUpload
                  label="Skill Logo"
                  bucket="portfolio"
                  currentUrl={formData.logo_url}
                  onUploadSuccess={(url) => setFormData({ ...formData, logo_url: url })}
                  accept="image/*"
                  maxSizeMB={2}
                  description="Upload a logo image for this skill"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="link_url">Documentation/Website Link</Label>
                <Input
                  id="link_url"
                  type="url"
                  value={formData.link_url}
                  onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                  placeholder="https://example.com or https://docs.example.com"
                />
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
            <Code2 className="h-5 w-5" />
            All Skills ({skills.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {skills.length > 0 ? (
            <div className="space-y-6 px-4 sm:px-0">
              {Object.entries(groupedSkills).map(([category, categorySkills]) => (
                <div key={category}>
                  <h3 className="mb-3 text-sm font-medium capitalize text-muted-foreground">
                    {category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {categorySkills.map((skill) => (
                      <div
                        key={skill.id}
                        className="group flex items-center gap-2 rounded-lg border border-border px-3 py-2 transition-colors hover:border-primary/50"
                      >
                        <Badge variant="outline">{skill.name}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {skill.proficiency}%
                        </span>
                        <div className="hidden gap-1 group-hover:flex">
                          <button
                            onClick={() => handleEdit(skill)}
                            className="text-muted-foreground hover:text-primary"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => setDeleteId(skill.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <Code2 className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No skills added yet</p>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Skill</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this skill?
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
