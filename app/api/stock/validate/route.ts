import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import { validateStockAvailability } from "@/lib/stock-management"
import mongoose from "mongoose"

// POST - Validate stock availability before Gate Pass Out approval
export async function POST(request: NextRequest) {
  const session = await mongoose.startSession()
  
  try {
    const userSession = await getSession()
    if (!userSession) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    session.startTransaction()

    const body = await request.json()
    const { items } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Items array is required" },
        { status: 400 }
      )
    }

    // Validate stock availability
    const validation = await validateStockAvailability(
      items.map((item: any) => ({
        itemId: new mongoose.Types.ObjectId(item.itemId),
        quantity: item.quantity,
        itemName: item.itemName || "Unknown",
      })),
      session
    )

    await session.commitTransaction()

    return NextResponse.json({
      success: true,
      data: validation,
    })
  } catch (error: any) {
    await session.abortTransaction()
    console.error("Error validating stock:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  } finally {
    session.endSession()
  }
}

