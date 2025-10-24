import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Item from "@/models/Item"
import Activity from "@/models/Activity"

// GET - Fetch all items with optional search and pagination
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const category = searchParams.get("category")
    const status = searchParams.get("status")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ]
    }

    if (category) {
      query.category = category
    }

    if (status) {
      query.status = status
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [items, total] = await Promise.all([
      Item.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Item.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: items,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching items:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new item
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { name, category, price, description, status } = body

    // Validate required fields
    if (!name || !category || price === undefined || !description) {
      return NextResponse.json({ success: false, error: "Missing required fields: name, category, price, and description are required." }, { status: 400 })
    }

    // Create item
    const item = await Item.create({
      name,
      category,
      price,
      description,
      status: status || "Active",
      userId: session.user.id,
    })

    // Log activity
    try {
      await Activity.create({
        action: "New item created",
        client: item.name,
        type: "item",
        userId: session.user.id,
        metadata: { itemId: item._id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: item,
        message: "Item created successfully",
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Error creating item:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
