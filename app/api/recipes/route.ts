import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import ItemRecipe from "@/models/ItemRecipe"
import Activity from "@/models/Activity"

// GET - Fetch all item recipes with optional search and pagination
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
    const status = searchParams.get("status")
    const itemId = searchParams.get("itemId")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { itemName: { $regex: search, $options: "i" } },
        { notes: { $regex: search, $options: "i" } },
      ]
    }

    if (status) {
      query.status = status
    }

    if (itemId) {
      query.itemId = itemId
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [recipes, total] = await Promise.all([
      ItemRecipe.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("itemId", "name unit")
        .lean(),
      ItemRecipe.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: recipes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching item recipes:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new item recipe
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { itemId, itemName, rawMaterials, notes, status } = body

    // Validate required fields
    if (!itemId || !itemName || !rawMaterials || rawMaterials.length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Missing required fields: itemId, itemName, and rawMaterials are required." 
        },
        { status: 400 }
      )
    }

    // Check if recipe already exists for this item
    const existingRecipe = await ItemRecipe.findOne({
      itemId,
      userId: session.user.id,
      status: "Active",
    })

    if (existingRecipe) {
      return NextResponse.json(
        { 
          success: false, 
          error: `An active recipe already exists for ${itemName}. Please deactivate it first or edit the existing recipe.` 
        },
        { status: 400 }
      )
    }

    // Create recipe
    const recipe = await ItemRecipe.create({
      itemId,
      itemName,
      rawMaterials,
      notes,
      status: status || "Active",
      userId: session.user.id,
      createdBy: session.user.name,
    })

    // Log activity
    try {
      await Activity.create({
        action: `Item recipe for ${itemName} created`,
        client: itemName,
        type: "recipe",
        userId: session.user.id,
        metadata: { 
          recipeId: recipe._id, 
          itemId,
          itemName,
          rawMaterialCount: rawMaterials.length,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: recipe,
        message: "Item recipe created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating item recipe:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "An active recipe for this item already exists" },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

