"use client"

import React, { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, X, Loader2 } from "lucide-react"
import { uploadFileToSupabase, deleteFileFromSupabase, getFilePathFromUrl } from "@/lib/upload"

interface FileUploadProps {
  label: string
  bucket: string
  currentUrl?: string | null
  onUploadSuccess: (url: string) => void
  accept?: string
  maxSizeMB?: number
  description?: string
}

export function FileUpload({
  label,
  bucket,
  currentUrl,
  onUploadSuccess,
  accept = "image/*",
  maxSizeMB = 5,
  description,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [preview, setPreview] = useState<string | null>(currentUrl || null)
  const [error, setError] = useState<string | null>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset error
    setError(null)

    // Validate file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size must be less than ${maxSizeMB}MB`)
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)

    // Upload to Supabase
    setIsLoading(true)
    try {
      // Delete old file if exists
      if (currentUrl) {
        const oldFilePath = getFilePathFromUrl(currentUrl, bucket)
        if (oldFilePath) {
          await deleteFileFromSupabase(bucket, oldFilePath)
        }
      }

      const timestamp = Date.now()
      const fileName = `${timestamp}-${file.name}`
      const filePath = `${label.toLowerCase().replace(/\s+/g, "-")}/${fileName}`

      const url = await uploadFileToSupabase({
        bucket,
        path: filePath,
        file,
      })

      console.log("File uploaded successfully:", { filePath, url, label })

      if (url) {
        onUploadSuccess(url)
        setError(null)
      } else {
        setError("Failed to upload file")
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Upload failed"
      console.error("Upload error:", errorMsg)
      setError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemove = async () => {
    if (!currentUrl) return

    setIsLoading(true)
    try {
      const filePath = getFilePathFromUrl(currentUrl, bucket)
      if (filePath) {
        const success = await deleteFileFromSupabase(bucket, filePath)
        if (success) {
          setPreview(null)
          onUploadSuccess("")
          setError(null)
        } else {
          setError("Failed to delete file")
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}

      <div className="flex gap-4">
        <div className="flex-1">
          <div className="relative">
            <Input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              disabled={isLoading}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => inputRef.current?.click()}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Choose File
                </>
              )}
            </Button>
          </div>
        </div>

        {preview && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleRemove}
            disabled={isLoading}
            className="text-destructive hover:text-destructive"
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {preview && (
        <div className="relative h-32 w-32 overflow-hidden rounded-lg border border-border">
          <img
            src={preview}
            alt="Preview"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
