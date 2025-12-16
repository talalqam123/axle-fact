import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Inventory from "@/models/Inventory"

// GET - Fetch inventory movements with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const itemId = searchParams.get("itemId")
    const transactionType = searchParams.get("transactionType")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    // Build query
    const query: any = { userId: session.user.id }

    if (itemId) {
      query.itemId = itemId
    }

    if (transactionType) {
      query.transactionType = transactionType
    }

    if (startDate || endDate) {
      query.date = {}
      if (startDate) {
        query.date.$gte = new Date(startDate)
      }
      if (endDate) {
        query.date.$lte = new Date(endDate)
      }
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [movements, total] = await Promise.all([
      Inventory.find(query)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("itemId", "name unit")
        .lean(),
      Inventory.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: movements,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching inventory movements:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}






