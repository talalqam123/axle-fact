import { type NextRequest, NextResponse } from "next/server"
import { createSession, type User } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import UserModel from "@/models/User"
import Settings from "@/models/Settings"
import Activity from "@/models/Activity"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role } = await request.json()

    // Validate input
    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, error: "Email, password, and name are required" },
        { status: 400 },
      )
    }

    // Validate email format
    const emailRegex = /^\S+@\S+\.\S+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ success: false, error: "Invalid email format" }, { status: 400 })
    }

    // Validate password length
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Password must be at least 6 characters" },
        { status: 400 },
      )
    }

    // Connect to database
    await connectDB()

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email: email.toLowerCase() })

    if (existingUser) {
      return NextResponse.json({ success: false, error: "User already exists with this email" }, { status: 409 })
    }

    // Create new user
    const newUser = await UserModel.create({
      email: email.toLowerCase(),
      password,
      name,
      role: role || "user",
    })

    // Create default settings for the user
    await Settings.create({
      userId: newUser._id,
    })

    // Log activity
    try {
      await Activity.create({
        action: "New user registered",
        client: newUser.name,
        type: "user",
        userId: newUser._id,
        metadata: { email: newUser.email },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    // Create session
    const sessionUser: User = {
      id: newUser._id.toString(),
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    }

    await createSession(sessionUser)

    return NextResponse.json(
      {
        success: true,
        user: sessionUser,
        message: "User registered successfully",
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Registration error:", error)

    // Handle validation errors
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
