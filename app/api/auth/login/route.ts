import { type NextRequest, NextResponse } from "next/server"
import { createSession, type User } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import UserModel from "@/models/User"
import Activity from "@/models/Activity"

export async function POST(request: NextRequest) {
  try {
    const { email, password, twoFactorCode } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required" },
        { status: 400 },
      )
    }

    // Connect to database
    await connectDB()

    // Find user by email
    const user = await UserModel.findOne({ email: email.toLowerCase() })

    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      return NextResponse.json({ success: false, error: "Invalid credentials" }, { status: 401 })
    }

    // Simulate 2FA validation (if code is provided)
    if (twoFactorCode && twoFactorCode !== "123456") {
      return NextResponse.json({ success: false, error: "Invalid 2FA code" }, { status: 401 })
    }

    // Create session
    const sessionUser: User = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    }

    await createSession(sessionUser)

    // Log activity
    try {
      await Activity.create({
        action: "User logged in",
        client: user.name,
        type: "user",
        userId: user._id,
        metadata: { email: user.email },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      user: sessionUser,
      message: "Login successful",
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}