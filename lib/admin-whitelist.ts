import { createServerClient } from "./server"

export async function isEmailWhitelisted(email: string): Promise<boolean> {
  const supabase = await createServerClient()
  
  const { data, error } = await supabase
    .from("admin_whitelist")
    .select("id")
    .eq("email", email)
    .single()
  
  if (error) {
    console.error("Error checking whitelist:", error)
    return false
  }
  
  return !!data
}
