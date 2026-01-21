"use client"

import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/client"

export default function ClientDebugPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createBrowserClient()

      const result = await supabase.from("profile").select("*")
      
      setData({
        data: result.data,
        error: result.error,
        count: result.data?.length || 0,
      })
      setLoading(false)
    }

    fetchData()
  }, [])

  if (loading) return <div className="p-8">Loading...</div>

  return (
    <div className="p-8 space-y-4 bg-background min-h-screen">
      <h1 className="text-3xl font-bold text-primary">🔍 Client-Side Debug</h1>
      
      <div className="bg-slate-900 p-4 rounded text-white font-mono text-sm overflow-auto max-h-96">
        <h2 className="text-lg font-bold mb-2">Profile Data (Client-side fetch)</h2>
        {data.error ? (
          <p className="text-red-400">❌ Error: {JSON.stringify(data.error, null, 2)}</p>
        ) : (
          <>
            <p className="text-green-400">✓ Rows: {data.count}</p>
            <pre>{JSON.stringify(data.data, null, 2)}</pre>
          </>
        )}
      </div>
    </div>
  )
}
