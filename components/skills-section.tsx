"use client"

import Image from "next/image"
import { useState, useRef } from "react"

interface Skill {
  id: string
  name: string
  category: string
  proficiency: number
  logo_url?: string | null
  link_url?: string | null
}

interface SkillsSectionProps {
  skills: Skill[]
}

const categoryColors: Record<string, string> = {
  frontend: "border-blue-500/30 hover:shadow-blue-500/20",
  backend: "border-purple-500/30 hover:shadow-purple-500/20",
  database: "border-green-500/30 hover:shadow-green-500/20",
  devops: "border-orange-500/30 hover:shadow-orange-500/20",
  tools: "border-pink-500/30 hover:shadow-pink-500/20",
  other: "border-gray-500/30 hover:shadow-gray-500/20",
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const [scrollPosition, setScrollPosition] = useState<Record<string, number>>({})
  const scrollContainerRef = useRef<Record<string, HTMLDivElement | null>>({})
  const touchStartRef = useRef<Record<string, number>>({})

  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category.toLowerCase()
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

  const categoryLabels: Record<string, string> = {
    frontend: "Frontend",
    backend: "Backend",
    database: "Database",
    devops: "DevOps",
    tools: "Tools",
    other: "Other",
  }

  // Handle touch start for swipe
  const handleTouchStart = (category: string, e: React.TouchEvent) => {
    touchStartRef.current[category] = e.touches[0].clientX
  }

  // Handle touch end for swipe
  const handleTouchEnd = (category: string, e: React.TouchEvent) => {
    const touchEnd = e.changedTouches[0].clientX
    const touchStart = touchStartRef.current[category]
    const diff = touchStart - touchEnd

    // If swipe is significant (more than 50px), scroll
    if (Math.abs(diff) > 50) {
      const container = scrollContainerRef.current[category]
      if (container) {
        const scrollAmount = 200
        container.scrollBy({
          left: diff > 0 ? scrollAmount : -scrollAmount,
          behavior: "smooth",
        })
      }
    }
  }

  return (
    <section id="skills" className="py-12 md:py-20 px-4 bg-muted/30">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 md:mb-12 text-center">
          <h2 className="mb-3 md:mb-4 text-2xl md:text-4xl font-bold">
            Technical <span className="text-primary">Skills</span>
          </h2>
          <p className="mx-auto max-w-2xl text-sm md:text-base text-muted-foreground">
            Technologies and tools I work with
          </p>
        </div>

        {Object.keys(groupedSkills).length > 0 ? (
          <div className="space-y-6 md:space-y-8">
            {Object.entries(groupedSkills).map(([category, categorySkills]) => {
              const borderColor = categoryColors[category] || categoryColors.other
              return (
                <div key={category}>
                  <h3 className="mb-4 md:mb-6 text-base md:text-lg font-semibold capitalize text-foreground">
                    {categoryLabels[category] || category}
                  </h3>
                  {/* Swipeable container for mobile */}
                  <div
                    ref={(el) => {
                      if (el) scrollContainerRef.current[category] = el
                    }}
                    onTouchStart={(e) => handleTouchStart(category, e)}
                    onTouchEnd={(e) => handleTouchEnd(category, e)}
                    className="overflow-x-auto overflow-y-hidden scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0"
                    style={{
                      scrollBehavior: "smooth",
                    }}
                  >
                    <div className="flex flex-nowrap gap-3 sm:gap-4 md:gap-6 overflow-x-auto pb-2 scroll-smooth scrollbar-hide">
                      {categorySkills.map((skill) => (
                        <a
                          key={skill.id}
                          href={skill.link_url || "#"}
                          target={skill.link_url ? "_blank" : undefined}
                          rel={skill.link_url ? "noopener noreferrer" : undefined}
                          className="flex flex-col items-center justify-center text-center p-3 sm:p-4 rounded-lg bg-linear-to-br from-card/60 to-card/30 border border-border/30 shadow-md transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/50 cursor-pointer group w-28 sm:w-32 md:w-40"
                        >
                        {/* Circular Logo with Ring */}
                        <div className="relative w-16 sm:w-20 h-16 sm:h-20 mb-2 sm:mb-3 rounded-full overflow-hidden bg-muted border-4 border-primary/40 shadow-lg group-hover:shadow-xl group-hover:border-primary/70 transition-all">
                          {skill.logo_url ? (
                            <Image
                              src={skill.logo_url}
                              alt={skill.name}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-muted-foreground bg-linear-to-br from-muted to-muted-foreground/20">
                              {skill.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>

                        {/* Skill Name */}
                        <h4 className="font-semibold text-xs sm:text-sm mb-1 sm:mb-2 text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {skill.name}
                        </h4>

                        {/* Proficiency Percentage */}
                        <div className="text-base sm:text-lg font-bold text-primary">
                          {skill.proficiency}%
                        </div>
                      </a>
                    ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="rounded-lg border border-border/50 bg-card/50 p-12 text-center">
            <p className="text-muted-foreground">
              Skills will appear here once added via the admin panel.
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
