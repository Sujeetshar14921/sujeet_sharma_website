import { createBrowserClient } from "@/lib/client"
import { createServerClient } from "@/lib/server"

interface UploadOptions {
  bucket: string
  path: string
  file: File
}

export async function uploadFileToSupabase({
  bucket,
  path,
  file,
}: UploadOptions): Promise<string | null> {
  const supabase = createBrowserClient()

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, { upsert: true })

  if (error) {
    console.error("Upload error:", error)
    return null
  }

  const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(data.path)

  return publicUrl.publicUrl
}

export async function deleteFileFromSupabase(bucket: string, path: string): Promise<boolean> {
  const supabase = createBrowserClient()

  const { error } = await supabase.storage.from(bucket).remove([path])

  if (error) {
    console.error("Delete error:", error)
    return false
  }

  return true
}

export function getFilePathFromUrl(url: string, bucket: string): string | null {
  try {
    const bucketPath = `/storage/v1/object/public/${bucket}/`
    const index = url.indexOf(bucketPath)
    if (index !== -1) {
      return url.substring(index + bucketPath.length)
    }
    return null
  } catch {
    return null
  }
}
