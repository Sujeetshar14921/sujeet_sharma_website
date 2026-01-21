"use client"

import React from "react"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Mail, MapPin, Send, Loader2, CheckCircle } from "lucide-react"
import { createBrowserClient } from "@/lib/client"

interface Profile {
  email: string | null
  location: string | null
}

interface ContactSectionProps {
  profile: Profile | null
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)

    try {
      const supabase = createBrowserClient()
      const { error: submitError } = await supabase
        .from("contact_messages")
        .insert([formData])

      if (submitError) throw submitError

      setSubmitted(true)
      setFormData({ name: "", email: "", subject: "", message: "" })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section id="contact" className="py-12 md:py-20 px-4 bg-muted/30">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 md:mb-12 text-center">
          <h2 className="mb-3 md:mb-4 text-2xl md:text-4xl font-bold">
            Get In <span className="text-primary">Touch</span>
          </h2>
          <p className="mx-auto max-w-2xl text-sm md:text-base text-muted-foreground">
            Have a project in mind or want to chat? Feel free to reach out!
          </p>
        </div>

        <div className="grid gap-6 md:gap-8 lg:grid-cols-2">
          {/* Contact Info */}
          <div className="space-y-3 md:space-y-6">
            <Card className="border-border/50 bg-card/50">
              <CardContent className="flex items-center gap-3 md:gap-4 p-4 md:p-6">
                <div className="flex h-10 md:h-12 w-10 md:w-12 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                  <Mail className="h-5 md:h-6 w-5 md:w-6 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground">Email</p>
                  <p className="font-medium text-sm md:text-base truncate">
                    {profile?.email || "contact@example.com"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50">
              <CardContent className="flex items-center gap-3 md:gap-4 p-4 md:p-6">
                <div className="flex h-10 md:h-12 w-10 md:w-12 items-center justify-center rounded-lg bg-secondary/10 flex-shrink-0">
                  <MapPin className="h-5 md:h-6 w-5 md:w-6 text-secondary" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs md:text-sm text-muted-foreground">Location</p>
                  <p className="font-medium text-sm md:text-base">
                    {profile?.location || "Remote"}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-border/50 bg-card/50 p-4 md:p-6">
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                I&apos;m always interested in hearing about new projects and opportunities.
                Whether you have a question or just want to say hi, I&apos;ll try my best
                to get back to you!
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <Card className="border-border/50 bg-card/50">
            <CardContent className="p-4 md:p-6">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-8 md:py-12 text-center">
                  <CheckCircle className="mb-3 md:mb-4 h-12 md:h-16 w-12 md:w-16 text-green-500" />
                  <h3 className="mb-2 text-lg md:text-xl font-semibold">Message Sent!</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">
                    Thank you for reaching out. I&apos;ll get back to you soon.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-3 md:mt-4 bg-transparent text-sm"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4" suppressHydrationWarning>
                  <div className="grid gap-3 md:gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 md:space-y-2">
                      <Label htmlFor="name" className="text-xs md:text-sm">Name</Label>
                      <Input
                        id="name"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                        suppressHydrationWarning
                        className="text-sm h-9 md:h-10"
                      />
                    </div>
                    <div className="space-y-1.5 md:space-y-2">
                      <Label htmlFor="email" className="text-xs md:text-sm">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        required
                        suppressHydrationWarning
                        className="text-sm h-9 md:h-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="subject" className="text-xs md:text-sm">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="What's this about?"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      required
                      suppressHydrationWarning
                      className="text-sm h-9 md:h-10"
                    />
                  </div>

                  <div className="space-y-1.5 md:space-y-2">
                    <Label htmlFor="message" className="text-xs md:text-sm">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Your message..."
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      required
                      suppressHydrationWarning
                      className="text-sm"
                    />
                  </div>

                  {error && (
                    <p className="text-xs md:text-sm text-destructive">{error}</p>
                  )}

                  <Button
                    type="submit"
                    className="w-full gap-2 text-sm h-9 md:h-10"
                    disabled={isSubmitting}
                    suppressHydrationWarning
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
