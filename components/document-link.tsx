"use client"

import { FileText, Download, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface DocumentLinkProps {
  url: string | null
  label: string
  type?: "pdf" | "image" | "auto"
}

export function DocumentLink({ url, label, type = "auto" }: DocumentLinkProps) {
  if (!url) return null

  const isPdf = url.toLowerCase().includes(".pdf")
  const isImage = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url)

  const documentType = 
    type === "auto" 
      ? (isPdf ? "pdf" : isImage ? "image" : "file")
      : type

  return (
    <div className="mt-2 flex items-center gap-2">
      <FileText className="h-4 w-4 text-primary" />
      <span className="text-sm text-muted-foreground">{label}:</span>
      <div className="flex gap-2">
        {documentType === "pdf" ? (
          <Link href={url} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 h-8">
              <Download className="h-3 w-3" />
              Download
            </Button>
          </Link>
        ) : documentType === "image" ? (
          <>
            <Link href={url} target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="gap-2 h-8">
                <Eye className="h-3 w-3" />
                View
              </Button>
            </Link>
            <Link href={url} download>
              <Button variant="ghost" size="sm" className="gap-2 h-8">
                <Download className="h-3 w-3" />
                Download
              </Button>
            </Link>
          </>
        ) : (
          <Link href={url} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 h-8">
              <Download className="h-3 w-3" />
              Open
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
