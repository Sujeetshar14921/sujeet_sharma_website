"use client"

import React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Loader2, Save, User } from "lucide-react"
import { createBrowserClient } from "@/lib/client"
import { FileUpload } from "@/components/file-upload"

interface Profile {
  id: string
  full_name: string
  title: string
  bio: string
  avatar_url: string | null
  email: string | null
  phone: string | null
  location: string | null
  github_url: string | null
  linkedin_url: string | null
  twitter_url: string | null
  website_url: string | null
  resume_url: string | null
}

export default function ProfileAdminPage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const supabase = createBrowserClient()
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        setMessage({ type: "error", text: "Not authenticated" })
        setLoading(false)
        return
      }

      // Fetch profile - fetch all (limit 1) instead of filtering to avoid RLS issues
      const { data, error } = await supabase
        .from("profile")
        .select("*")
        .limit(1)

      if (error) {
        throw error
      }

      if (data && data.length > 0) {
        setProfile(data[0])
      } else {
        // No profile found, create default one
        const { data: newProfile, error: createError } = await supabase
          .from("profile")
          .insert([{ user_id: user.id, full_name: "", title: "", bio: "" }])
          .select()
          .single()

        if (createError) throw createError
        setProfile(newProfile)
      }
    } catch (err) {
      let errorMessage = "Failed to load profile"
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (typeof err === "object" && err !== null && "message" in err) {
        errorMessage = String((err as any).message)
      } else if (typeof err === "string") {
        errorMessage = err
      }
      console.error("Profile fetch error:", errorMessage)
      setMessage({
        type: "error",
        text: errorMessage,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return

    setSaving(true)
    setMessage(null)

    try {
      const supabase = createBrowserClient()
      
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        throw new Error("Not authenticated")
      }

      const { error } = await supabase
        .from("profile")
        .upsert({ ...profile, user_id: user.id }, { onConflict: "id" })

      if (error) throw error
      setMessage({ type: "success", text: "Profile updated successfully!" })
    } catch (err) {
      let errorMessage = "Failed to update"
      if (err instanceof Error) {
        errorMessage = err.message
      } else if (typeof err === "object" && err !== null && "message" in err) {
        errorMessage = String((err as any).message)
      } else if (typeof err === "string") {
        errorMessage = err
      }
      console.error("Profile update error:", errorMessage)
      setMessage({ type: "error", text: errorMessage })
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: keyof Profile, value: string) => {
    if (profile) {
      setProfile({ ...profile, [field]: value })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
          <p className="text-muted-foreground">Loading...</p>
        </div>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    )
  }

  if (message?.type === "error" && !profile) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
          <p className="text-muted-foreground">
            There was an issue loading your profile
          </p>
        </div>
        <div className="rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
          <p className="font-semibold mb-2">Error Details:</p>
          <p>{message.text}</p>
          <p className="mt-3 text-xs">
            Make sure your Supabase database tables are created. See DATABASE_SETUP.md for instructions.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
        <p className="text-muted-foreground">
          Manage your personal information displayed on the portfolio
        </p>
      </div>

      <form onSubmit={handleSubmit} suppressHydrationWarning>
        <div className="grid gap-6 px-4 sm:px-0 lg:grid-cols-2">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Full Name</Label>
                <Input
                  id="full_name"
                  value={profile?.full_name || ""}
                  onChange={(e) => updateField("full_name", e.target.value)}
                  placeholder="John Doe"
                  suppressHydrationWarning
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Professional Title</Label>
                <Input
                  id="title"
                  value={profile?.title || ""}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="Full-Stack Software Engineer"
                  suppressHydrationWarning
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={profile?.bio || ""}
                  onChange={(e) => updateField("bio", e.target.value)}
                  placeholder="Tell visitors about yourself..."
                  rows={4}
                  suppressHydrationWarning
                />
              </div>

              <FileUpload
                label="Profile Photo"
                bucket="portfolio"
                currentUrl={profile?.avatar_url}
                onUploadSuccess={(url) => updateField("avatar_url", url)}
                accept="image/*"
                maxSizeMB={5}
                description="Upload a high-quality profile photo (JPG, PNG, WebP)"
              />
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile?.email || ""}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="your@email.com"
                  suppressHydrationWarning
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={profile?.phone || ""}
                  onChange={(e) => updateField("phone", e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  suppressHydrationWarning
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={profile?.location || ""}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="San Francisco, CA"
                  suppressHydrationWarning
                />
              </div>

              <FileUpload
                label="Resume"
                bucket="portfolio"
                currentUrl={profile?.resume_url}
                onUploadSuccess={(url) => updateField("resume_url", url)}
                accept="application/pdf"
                maxSizeMB={10}
                description="Upload your resume as PDF"
              />
            </CardContent>
          </Card>

          {/* Social Links */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Social Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="github_url">GitHub</Label>
                  <Input
                    id="github_url"
                    value={profile?.github_url || ""}
                    onChange={(e) => updateField("github_url", e.target.value)}
                    placeholder="https://github.com/username"
                    suppressHydrationWarning
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedin_url">LinkedIn</Label>
                  <Input
                    id="linkedin_url"
                    value={profile?.linkedin_url || ""}
                    onChange={(e) => updateField("linkedin_url", e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    suppressHydrationWarning
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitter_url">Twitter</Label>
                  <Input
                    id="twitter_url"
                    value={profile?.twitter_url || ""}
                    onChange={(e) => updateField("twitter_url", e.target.value)}
                    placeholder="https://twitter.com/username"
                    suppressHydrationWarning
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website_url">Website</Label>
                  <Input
                    id="website_url"
                    value={profile?.website_url || ""}
                    onChange={(e) => updateField("website_url", e.target.value)}
                    placeholder="https://yourwebsite.com"
                    suppressHydrationWarning
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {message && (
          <div
            className={`mt-4 rounded-lg p-3 text-sm ${
              message.type === "success"
                ? "bg-green-500/10 text-green-500"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  )
}
