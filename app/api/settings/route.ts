import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Settings from "@/models/Settings"

// GET - Fetch user settings
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    let settings = await Settings.findOne({ userId: session.user.id }).lean()

    // Create default settings if none exist
    if (!settings) {
      settings = await Settings.create({ userId: session.user.id })
    }

    return NextResponse.json({
      success: true,
      data: settings,
    })
  } catch (error) {
    console.error("Error fetching settings:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update user settings
export async function PUT(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { theme, accentColor, notifications, autoSave, twoFactor, language, timezone, dateFormat } = body

    // Update settings
    const settings = await Settings.findOneAndUpdate(
      { userId: session.user.id },
      {
        $set: {
          ...(theme && { theme }),
          ...(accentColor && { accentColor }),
          ...(notifications !== undefined && { notifications }),
          ...(autoSave !== undefined && { autoSave }),
          ...(twoFactor !== undefined && { twoFactor }),
          ...(language && { language }),
          ...(timezone && { timezone }),
          ...(dateFormat && { dateFormat }),
        },
      },
      { new: true, upsert: true, runValidators: true },
    )

    return NextResponse.json({
      success: true,
      data: settings,
      message: "Settings updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating settings:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
