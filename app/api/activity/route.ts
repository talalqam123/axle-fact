import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Activity from "@/models/Activity"

// GET - Fetch recent activities with pagination
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "20")
    const type = searchParams.get("type")

    // Build query
    const query: any = { userId: session.user.id }
    if (type) {
      query.type = type
    }

    // Fetch activities
    const activities = await Activity.find(query).sort({ createdAt: -1 }).limit(limit).lean()

    // Format activities with relative time
    const formattedActivities = activities.map((activity) => {
      const now = new Date()
      const createdAt = new Date(activity.createdAt)
      const diffMinutes = Math.floor((now.getTime() - createdAt.getTime()) / 60000)

      let timeAgo: string
      if (diffMinutes < 1) timeAgo = "Just now"
      else if (diffMinutes < 60) timeAgo = `${diffMinutes} min ago`
      else if (diffMinutes < 1440) timeAgo = `${Math.floor(diffMinutes / 60)} hr ago`
      else timeAgo = `${Math.floor(diffMinutes / 1440)} day ago`

      return {
        id: activity._id,
        action: activity.action,
        client: activity.client,
        time: timeAgo,
        type: activity.type,
        metadata: activity.metadata,
        createdAt: activity.createdAt,
      }
    })

    return NextResponse.json({
      success: true,
      data: formattedActivities,
    })
  } catch (error) {
    console.error("Error fetching activities:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
