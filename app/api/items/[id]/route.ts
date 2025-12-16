import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Item from "@/models/Item"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single item
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid item ID" }, { status: 400 })
    }

    const item = await Item.findOne({ _id: id, userId: session.user.id }).lean()

    if (!item) {
      return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: item,
    })
  } catch (error) {
    console.error("Error fetching item:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update item
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid item ID" }, { status: 400 })
    }

    const body = await request.json()
    const { name, category, price, description, status } = body

    // Find and update item
    const item = await Item.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      {
        $set: {
          ...(name && { name }),
          ...(category && { category }),
          ...(price !== undefined && { price }),
          ...(description && { description }),
          ...(status && { status }),
        },
      },
      { new: true, runValidators: true },
    )

    if (!item) {
      return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 })
    }

    // Log activity
    try {
      await Activity.create({
        action: "Item updated",
        client: item.name,
        type: "item",
        userId: session.user.id,
        metadata: { itemId: item._id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: item,
      message: "Item updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating item:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete item
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid item ID" }, { status: 400 })
    }

    const item = await Item.findOne({ _id: id, userId: session.user.id })

    if (!item) {
      return NextResponse.json({ success: false, error: "Item not found" }, { status: 404 })
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if item is used in any contracts
    const Contract = (await import("@/models/Contract")).default
    const contractsWithItem = await Contract.countDocuments({
      userId: session.user.id,
      "items.itemId": id
    })

    if (contractsWithItem > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete item "${item.name}". This item is used in ${contractsWithItem} contract(s). Please remove it from those contracts first.`
        },
        { status: 400 }
      )
    }

    // Check if item is used in any gate passes
    const GatePass = (await import("@/models/GatePass")).default
    const gatePassesWithItem = await GatePass.countDocuments({
      userId: session.user.id,
      "items.itemId": id,
      "items.itemType": "item"
    })

    if (gatePassesWithItem > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete item "${item.name}". This item is used in ${gatePassesWithItem} gate pass(es). Please remove it from those gate passes first.`
        },
        { status: 400 }
      )
    }

    // Check if item has a recipe
    const ItemRecipe = (await import("@/models/ItemRecipe")).default
    const recipeCount = await ItemRecipe.countDocuments({
      userId: session.user.id,
      itemId: id
    })

    if (recipeCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete item "${item.name}". This item has ${recipeCount} recipe(s) defined. Please delete the recipe(s) first.`
        },
        { status: 400 }
      )
    }

    // Check if item has inventory transactions
    const Inventory = (await import("@/models/Inventory")).default
    const inventoryCount = await Inventory.countDocuments({
      userId: session.user.id,
      itemId: id
    })

    if (inventoryCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete item "${item.name}". This item has ${inventoryCount} inventory transaction(s). Items with inventory history cannot be deleted.`
        },
        { status: 400 }
      )
    }

    // All checks passed - safe to delete
    await Item.findOneAndDelete({ _id: id, userId: session.user.id })

    // Log activity
    try {
      await Activity.create({
        action: "Item deleted",
        client: item.name,
        type: "item",
        userId: session.user.id,
        metadata: { itemId: id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Item "${item.name}" deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting item:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}