import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Item from "@/models/Item"

// GET - Fetch current stock levels for all items
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const lowStockOnly = searchParams.get("lowStockOnly") === "true"

    // Build query
    const query: any = { userId: session.user.id }

    if (category) {
      query.category = category
    }

    // Fetch items with stock information
    let items = await Item.find(query)
      .select("name category unit stockQuantity reorderLevel minStockLevel price status")
      .sort({ name: 1 })
      .lean()

    // Filter low stock items if requested
    if (lowStockOnly) {
      items = items.filter(
        (item: any) => item.stockQuantity <= item.reorderLevel
      )
    }

    // Calculate stock statistics
    const stats = {
      totalItems: items.length,
      lowStockItems: items.filter((item: any) => item.stockQuantity <= item.reorderLevel).length,
      outOfStockItems: items.filter((item: any) => item.stockQuantity === 0).length,
      totalStockValue: items.reduce(
        (sum: number, item: any) => sum + item.stockQuantity * item.price,
        0
      ),
    }

    // Add stock status to each item
    const itemsWithStatus = items.map((item: any) => ({
      ...item,
      stockStatus:
        item.stockQuantity === 0
          ? "Out of Stock"
          : item.stockQuantity <= item.minStockLevel
          ? "Critical"
          : item.stockQuantity <= item.reorderLevel
          ? "Low Stock"
          : "Normal",
    }))

    return NextResponse.json({
      success: true,
      data: itemsWithStatus,
      stats,
    })
  } catch (error) {
    console.error("Error fetching stock levels:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}






