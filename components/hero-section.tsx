"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ArrowDown, Github, Linkedin, Mail, Twitter } from "lucide-react"
import Link from "next/link"
import "./hero-animation.css"

interface Profile {
  full_name: string
  title: string
  bio: string
  avatar_url: string | null
  github_url: string | null
  linkedin_url: string | null
  twitter_url: string | null
  email: string | null
  resume_url: string | null
}

interface HeroSectionProps {
  profile: Profile | null
}

export function HeroSection({ profile }: HeroSectionProps) {
  const [displayText, setDisplayText] = useState("")
  const fullText = profile?.title || "Full-Stack Software Engineer"

  useEffect(() => {
    let index = 0
    const timer = setInterval(() => {
      if (index <= fullText.length) {
        setDisplayText(fullText.slice(0, index))
        index++
      } else {
        clearInterval(timer)
      }
    }, 50)
    return () => clearInterval(timer)
  }, [fullText])

  return (
    <section className="relative flex min-h-screen items-center justify-center px-4 sm:px-6 md:px-8 pt-16 sm:pt-20 md:pt-24 pb-12 sm:pb-16 md:pb-20 overflow-hidden bg-background">
      {/* Enhanced background - Static, no animation */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Gradient orbs - Static positions */}
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-linear-to-br from-primary/45 via-primary/25 to-transparent blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-linear-to-tr from-secondary/45 via-secondary/25 to-transparent blur-3xl" />
        <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-linear-to-r from-accent/40 via-accent/20 to-transparent blur-3xl" />
        
        {/* Additional orbs with vibrant colors */}
        <div className="absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-linear-to-l from-primary/35 via-transparent to-transparent blur-2xl" />
        <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-linear-to-t from-secondary/30 via-secondary/15 to-transparent blur-3xl" />
        
        {/* Grid background - Static */}
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(68,68,68,.12)_25%,rgba(68,68,68,.12)_50%,transparent_50%,transparent_75%,rgba(68,68,68,.12)_75%,rgba(68,68,68,.12))] bg-size-[60px_60px] opacity-60" />
        
        {/* Radial gradient overlay */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-background/40" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {/* Profile Photo */}
        {profile?.avatar_url && (
          <div className="mb-8 flex justify-center">
            <div className="relative h-32 w-32 sm:h-40 sm:w-40">
              <div className="absolute inset-0 rounded-full bg-linear-to-r from-primary to-secondary p-1">
                <div className="h-full w-full rounded-full bg-background overflow-hidden">
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mb-6 md:mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 sm:px-4 py-2 text-xs sm:text-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
          </span>
          <span className="text-xs sm:text-sm text-muted-foreground">Available for new opportunities</span>
        </div>

        <h1 className="mb-6 md:mb-8 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-tight sm:leading-tight">
          Hi, I&apos;m{" "}
          <span className="block bg-linear-to-r from-primary to-secondary bg-clip-text text-transparent">
            {profile?.full_name || "Developer"}
          </span>
        </h1>

        <div className="mb-8 md:mb-10 h-7 sm:h-8 md:h-10 font-mono text-base sm:text-lg md:text-2xl text-muted-foreground">
          <span className="text-primary">{">"}</span> {displayText}
          <span className="animate-pulse text-secondary">|</span>
        </div>

        <p className="mx-auto mb-10 md:mb-12 max-w-2xl text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
          {profile?.bio ||
            "Passionate about building scalable web applications and creating elegant solutions to complex problems. Let's build something amazing together."}
        </p>

        <div className="mb-16 md:mb-20 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Button asChild size="lg" className="gap-2 w-full sm:w-auto">
            <Link href="#projects">
              View My Work
              <ArrowDown className="h-4 w-4" />
            </Link>
          </Button>
          {profile?.resume_url && (
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href={profile.resume_url} target="_blank">
                Download Resume
              </Link>
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {profile?.github_url && (
            <Link
              href={profile.github_url}
              target="_blank"
              className="rounded-full border border-border p-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Github className="h-5 w-5" />
            </Link>
          )}
          {profile?.linkedin_url && (
            <Link
              href={profile.linkedin_url}
              target="_blank"
              className="rounded-full border border-border p-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Linkedin className="h-5 w-5" />
            </Link>
          )}
          {profile?.twitter_url && (
            <Link
              href={profile.twitter_url}
              target="_blank"
              className="rounded-full border border-border p-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Twitter className="h-5 w-5" />
            </Link>
          )}
          {profile?.email && (
            <Link
              href={`mailto:${profile.email}`}
              className="rounded-full border border-border p-3 text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Mail className="h-5 w-5" />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
