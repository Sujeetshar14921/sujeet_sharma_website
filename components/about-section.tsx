"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { GraduationCap, Briefcase, Calendar, FileText, X, Download } from "lucide-react"
import Image from "next/image"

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

interface AboutSectionProps {
  education: Education[]
  experience: Experience[]
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
}

function isPDF(url: string): boolean {
  return url.toLowerCase().endsWith('.pdf') || url.includes('pdf')
}

function getFileName(url: string): string {
  try {
    const urlObj = new URL(url)
    const path = urlObj.pathname
    return path.split('/').pop() || 'Document'
  } catch {
    return 'Document'
  }
}

export function AboutSection({ education, experience }: AboutSectionProps) {
  const [selectedImage, setSelectedImage] = useState<{ url: string; title: string } | null>(null)
  return (
    <section id="about" className="py-12 md:py-20 px-4">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 md:mb-12 text-center">
          <h2 className="mb-3 md:mb-4 text-2xl md:text-4xl font-bold">
            About <span className="text-primary">Me</span>
          </h2>
          <p className="mx-auto max-w-2xl text-sm md:text-base text-muted-foreground">
            My educational background and professional journey
          </p>
        </div>

        <div className="grid gap-8 md:gap-12 lg:grid-cols-2">
          {/* Education */}
          <div>
            <div className="mb-4 md:mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold">Education</h3>
            </div>

            {/* Mobile: Horizontal scroll, Desktop: Vertical timeline */}
            {education.length > 0 ? (
              <>
                {/* Mobile scrollable cards */}
                <div className="block lg:hidden overflow-x-auto overflow-y-hidden scrollbar-hide snap-x snap-mandatory">
                  <div className="flex flex-nowrap gap-4 pb-2 px-4">
                    {education.map((edu) => (
                      <div key={edu.id} className="flex-none shrink-0 w-full sm:w-96 md:w-80 snap-center">
                        <Card className="h-full border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                          <CardContent className="p-4 flex flex-col h-full">
                          <div>
                            <h4 className="font-semibold text-foreground text-sm md:text-base">{edu.degree}</h4>
                            <p className="text-xs md:text-sm font-medium text-primary mt-1">{edu.institution}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{edu.field_of_study}</p>
                            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {formatDate(edu.start_date)} - {edu.end_date ? formatDate(edu.end_date) : "Present"}
                            </div>
                            {edu.description && (
                              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{edu.description}</p>
                            )}
                          </div>
                          
                          {/* Education Documents - Mobile */}
                          {(edu.marksheet_url || edu.certificate_url) && (
                            <div className="mt-3 flex gap-2 flex-wrap">
                              {edu.marksheet_url && (
                                <button
                                  suppressHydrationWarning
                                  onClick={() => setSelectedImage({ url: edu.marksheet_url!, title: "Marksheet" })}
                                  className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-primary/50 transition-all cursor-pointer flex-1 min-w-15"
                                >
                                  <div className="relative h-16 w-full">
                                    <Image
                                      src={edu.marksheet_url}
                                      alt="Marksheet"
                                      fill
                                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                                      sizes="80px"
                                    />
                                  </div>
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <FileText className="h-3 w-3 text-white" />
                                  </div>
                                </button>
                              )}
                              {edu.certificate_url && (
                                isPDF(edu.certificate_url) ? (
                                  <a
                                    href={edu.certificate_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group inline-flex items-center gap-1 rounded-lg border border-border/50 bg-muted hover:bg-muted/80 hover:border-primary/50 transition-all p-2 cursor-pointer text-xs flex-1"
                                  >
                                    <FileText className="h-3 w-3 text-primary" />
                                    <span className="truncate">Cert</span>
                                  </a>
                                ) : (
                                  <button
                                    onClick={() => setSelectedImage({ url: edu.certificate_url!, title: "Certificate" })}
                                    className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-primary/50 transition-all cursor-pointer flex-1 min-w-15"
                                  >
                                    <div className="relative h-16 w-full">
                                      <Image
                                        src={edu.certificate_url}
                                        alt="Certificate"
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                        sizes="80px"
                                      />
                                    </div>
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                      <FileText className="h-3 w-3 text-white" />
                                    </div>
                                  </button>
                                )
                              )}
                            </div>
                          )}
                        </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop timeline */}
                <div className="hidden lg:block relative space-y-6">
                  <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
                  {education.map((edu) => (
                    <Card key={edu.id} className="relative ml-8 border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 hover:border-primary/50">
                      <div className="absolute -left-6.25 top-6 h-4 w-4 rounded-full border-2 border-primary bg-primary/10 shadow-md" />
                      <CardContent className="p-5">
                        <h4 className="font-semibold text-foreground text-base">{edu.degree}</h4>
                        <p className="text-sm font-medium text-primary mt-1">{edu.institution}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{edu.field_of_study}</p>
                        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(edu.start_date)} - {edu.end_date ? formatDate(edu.end_date) : "Present"}
                        </div>
                        {edu.description && (
                          <p className="mt-2 text-sm text-muted-foreground">{edu.description}</p>
                        )}
                        
                        {/* Education Documents */}
                        {(edu.marksheet_url || edu.certificate_url) && (
                          <div className="mt-4 grid gap-3 grid-cols-2">
                            {edu.marksheet_url && (
                              <button
                                suppressHydrationWarning
                                onClick={() => setSelectedImage({ url: edu.marksheet_url!, title: "Marksheet" })}
                                className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-primary/50 transition-all cursor-pointer"
                              >
                                <div className="relative h-24 w-full">
                                  <Image
                                    src={edu.marksheet_url}
                                    alt="Marksheet"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    sizes="150px"
                                  />
                                </div>
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                                  <FileText className="h-4 w-4 text-white" />
                                  <span className="text-xs text-white font-medium">Marksheet</span>
                                </div>
                              </button>
                            )}
                            {edu.certificate_url && (
                              isPDF(edu.certificate_url) ? (
                                <a
                                  href={edu.certificate_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group inline-flex items-center gap-2 rounded-lg border border-border/50 bg-muted hover:bg-muted/80 hover:border-primary/50 transition-all p-3 cursor-pointer"
                                >
                                  <FileText className="h-5 w-5 text-primary" />
                                  <div className="text-left">
                                    <p className="text-sm font-medium text-foreground">Certificate</p>
                                    <p className="text-xs text-muted-foreground">PDF</p>
                                  </div>
                                  <Download className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors ml-auto" />
                                </a>
                              ) : (
                                <button
                                  onClick={() => setSelectedImage({ url: edu.certificate_url!, title: "Certificate" })}
                                  className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-primary/50 transition-all cursor-pointer"
                                >
                                  <div className="relative h-24 w-full">
                                    <Image
                                      src={edu.certificate_url}
                                      alt="Certificate"
                                      fill
                                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                                      sizes="150px"
                                    />
                                  </div>
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                                    <FileText className="h-4 w-4 text-white" />
                                    <span className="text-xs text-white font-medium">Certificate</span>
                                  </div>
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            ) : (
              <Card className="border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md">
                <CardContent className="p-5">
                  <p className="text-muted-foreground">Education details will appear here once added via admin panel.</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Experience */}
          <div>
            <div className="mb-4 md:mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary/10">
                <Briefcase className="h-5 w-5 text-secondary" />
              </div>
              <h3 className="text-lg md:text-xl font-semibold">Experience</h3>
            </div>

            {/* Mobile: Horizontal scroll, Desktop: Vertical timeline */}
            {experience.length > 0 ? (
              <>
                {/* Mobile scrollable cards */}
                <div className="block lg:hidden overflow-x-auto overflow-y-hidden scrollbar-hide snap-x snap-mandatory">
                  <div className="flex flex-nowrap gap-4 pb-2 px-4">
                    {experience.map((exp) => (
                      <div key={exp.id} className="flex-none shrink-0 w-full sm:w-96 md:w-80 snap-center">
                        <Card className="h-full border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 hover:border-secondary/50">
                          <CardContent className="p-4 flex flex-col h-full">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-semibold text-foreground text-sm md:text-base">{exp.position}</h4>
                                <p className="text-xs md:text-sm font-medium text-secondary mt-0.5">{exp.company}</p>
                              </div>
                              {exp.is_current && (
                                <Badge variant="secondary" className="text-xs shrink-0">Current</Badge>
                              )}
                            </div>
                            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {formatDate(exp.start_date)} - {exp.end_date ? formatDate(exp.end_date) : "Present"}
                            </div>
                            {exp.description && (
                              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{exp.description}</p>
                            )}
                            {exp.technologies.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1">
                                {exp.technologies.slice(0, 2).map((tech) => (
                                  <Badge key={tech} variant="outline" className="text-xs">
                                    {tech}
                                  </Badge>
                                ))}
                                {exp.technologies.length > 2 && (
                                  <Badge variant="outline" className="text-xs">+{exp.technologies.length - 2}</Badge>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Certificate - Mobile */}
                          {exp.certificate_url && (
                            <div className="mt-3">
                              {isPDF(exp.certificate_url) ? (
                                <a
                                  href={exp.certificate_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="group inline-flex items-center gap-1 rounded-lg border border-border/50 bg-muted hover:bg-muted/80 hover:border-secondary/50 transition-all p-2 cursor-pointer text-xs w-full justify-center"
                                >
                                  <FileText className="h-3 w-3 text-secondary" />
                                  <span className="truncate">Certificate</span>
                                </a>
                              ) : (
                                <button
                                  suppressHydrationWarning
                                  onClick={() => setSelectedImage({ url: exp.certificate_url!, title: "Certificate" })}
                                  className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-secondary/50 transition-all cursor-pointer w-full"
                                >
                                  <div className="relative h-20 w-full">
                                    <Image
                                      src={exp.certificate_url}
                                      alt="Certificate"
                                      fill
                                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                                      sizes="100px"
                                    />
                                  </div>
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <FileText className="h-3 w-3 text-white" />
                                  </div>
                                </button>
                              )}
                            </div>
                          )}
                        </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Desktop timeline */}
                <div className="hidden lg:block relative space-y-6">
                  <div className="absolute left-4 top-2 bottom-2 w-px bg-border" />
                  {experience.map((exp) => (
                    <Card key={exp.id} className="relative ml-8 border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md hover:shadow-lg transition-all duration-300 hover:border-secondary/50">
                      <div className="absolute -left-6.25 top-6 h-4 w-4 rounded-full border-2 border-secondary bg-secondary/10 shadow-md" />
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-semibold text-foreground text-base">{exp.position}</h4>
                            <p className="text-sm font-medium text-secondary mt-0.5">{exp.company}</p>
                          </div>
                          {exp.is_current && (
                            <Badge variant="secondary" className="text-xs">Current</Badge>
                          )}
                        </div>
                        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {formatDate(exp.start_date)} - {exp.end_date ? formatDate(exp.end_date) : "Present"}
                        </div>
                        {exp.description && (
                          <p className="mt-2 text-sm text-muted-foreground">{exp.description}</p>
                        )}
                        {exp.technologies.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {exp.technologies.map((tech) => (
                              <Badge key={tech} variant="outline" className="text-xs">
                                {tech}
                              </Badge>
                            ))}
                          </div>
                        )}
                        
                        {/* Certificate */}
                        {exp.certificate_url && (
                          <div className="mt-4">
                            {isPDF(exp.certificate_url) ? (
                              <a
                                href={exp.certificate_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-2 rounded-lg border border-border/50 bg-muted hover:bg-muted/80 hover:border-secondary/50 transition-all p-3 cursor-pointer"
                              >
                                <FileText className="h-5 w-5 text-secondary" />
                                <div className="text-left">
                                  <p className="text-sm font-medium text-foreground">Certificate</p>
                                  <p className="text-xs text-muted-foreground">PDF</p>
                                </div>
                                <Download className="h-4 w-4 text-muted-foreground group-hover:text-secondary transition-colors ml-auto" />
                              </a>
                            ) : (
                              <button
                                suppressHydrationWarning
                                onClick={() => setSelectedImage({ url: exp.certificate_url!, title: "Certificate" })}
                                className="group relative overflow-hidden rounded-lg border border-border/50 bg-muted hover:border-secondary/50 transition-all inline-block cursor-pointer"
                              >
                                <div className="relative h-28 w-32">
                                  <Image
                                    src={exp.certificate_url}
                                    alt="Certificate"
                                    fill
                                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    sizes="150px"
                                  />
                                </div>
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                                  <FileText className="h-4 w-4 text-white" />
                                  <span className="text-xs text-white font-medium">Certificate</span>
                                </div>
                              </button>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </>
            ) : (
              <Card className="border border-border/30 bg-linear-to-br from-card/80 to-card/40 backdrop-blur-sm shadow-md">
                <CardContent className="p-5">
                  <p className="text-muted-foreground">Experience details will appear here once added via admin panel.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
            <div className="relative h-96 w-full bg-black rounded-lg overflow-hidden">
              <Image
                src={selectedImage.url}
                alt={selectedImage.title}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 700px"
              />
            </div>
            <p className="text-center text-white text-sm mt-3">{selectedImage.title}</p>
          </div>
        </div>
      )}
    </section>
  )
}
