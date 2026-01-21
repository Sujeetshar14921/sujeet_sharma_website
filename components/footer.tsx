import Link from "next/link"
import { Github, Linkedin, Mail, MapPin, Phone, Award, Briefcase, Code } from "lucide-react"

interface Profile {
  full_name: string
  github_url: string | null
  linkedin_url: string | null
  twitter_url: string | null
  email: string | null
  phone?: string | null
  location?: string | null
}

interface FooterProps {
  profile: Profile | null
}

export function Footer({ profile }: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="w-full border-t border-border bg-card/50">
      <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12 py-16">
        {/* Main Footer Grid */}
        <div className="grid gap-12 md:grid-cols-4">
          {/* About Section */}
          <div className="space-y-4">
            <div>
              <Link href="/" className="flex items-center">
                <span className="text-lg font-bold tracking-tight">
                  <span className="text-primary">SUJEET</span>
                  <span className="text-secondary ml-1">SHARMA</span>
                </span>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Full-Stack Software Engineer specializing in modern web technologies, scalable architecture, and innovative solutions for enterprise applications.
            </p>
            <div className="flex gap-3">
              {profile?.github_url && (
                <Link
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  title="GitHub Profile"
                >
                  <Github className="h-5 w-5" />
                </Link>
              )}
              {profile?.linkedin_url && (
                <Link
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  title="LinkedIn Profile"
                >
                  <Linkedin className="h-5 w-5" />
                </Link>
              )}
              {profile?.email && (
                <Link
                  href={`mailto:${profile.email}`}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  title="Email"
                >
                  <Mail className="h-5 w-5" />
                </Link>
              )}
            </div>
          </div>

          {/* Expertise */}
          <div>
            <h4 className="mb-4 flex items-center gap-2 font-semibold">
              <Code className="h-5 w-5 text-primary" />
              Expertise
            </h4>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#projects">Full-Stack Development</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#skills">Web Technologies</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#projects">Cloud Architecture</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/blog">Technical Writing</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#about">Best Practices</Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="mb-4 flex items-center gap-2 font-semibold">
              <Briefcase className="h-5 w-5 text-primary" />
              Resources
            </h4>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#about">About Me</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#projects">Featured Projects</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/blog">Technical Blog</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/#contact">Get in Touch</Link>
              </li>
              <li className="text-sm text-muted-foreground hover:text-primary transition-colors">
                <Link href="/admin/profile">Credentials</Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="mb-4 flex items-center gap-2 font-semibold">
              <Award className="h-5 w-5 text-primary" />
              Get in Touch
            </h4>
            <div className="space-y-3">
              {profile?.email && (
                <div className="flex items-start gap-2">
                  <Mail className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <a href={`mailto:${profile.email}`} className="text-sm text-muted-foreground hover:text-primary transition-colors break-all">
                    {profile.email}
                  </a>
                </div>
              )}
              {profile?.phone && (
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <a href={`tel:${profile.phone}`} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {profile.phone}
                  </a>
                </div>
              )}
              {profile?.location && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    {profile.location}
                  </p>
                </div>
              )}
              {!profile?.phone && !profile?.location && (
                <p className="text-sm text-muted-foreground">
                  Available for opportunities and collaborations
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-12 border-t border-border" />

        {/* Bottom Section */}
        <div className="grid gap-6 md:grid-cols-2 items-center">
          <div>
            <p className="text-xs text-muted-foreground">
              © {currentYear} {profile?.full_name || "Software Engineer"}. All rights reserved. | Privacy Focused | Open Source Enthusiast
            </p>
          </div>
          <div className="md:text-right">
            <p className="text-xs text-muted-foreground">
              Built with <span className="text-primary font-semibold">Next.js</span> • <span className="text-secondary font-semibold">TypeScript</span> • <span className="text-primary font-semibold">Supabase</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
