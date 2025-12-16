import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import ItemRecipe from "@/models/ItemRecipe"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single item recipe
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const recipe = await ItemRecipe.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })
      .populate("itemId", "name unit price")
      .populate("rawMaterials.rawMaterialId", "name unit price")
      .lean()

    if (!recipe) {
      return NextResponse.json(
        { success: false, error: "Item recipe not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: recipe,
    })
  } catch (error) {
    console.error("Error fetching item recipe:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update item recipe
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { rawMaterials, notes, status } = body

    // Validate required fields
    if (!rawMaterials || rawMaterials.length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Missing required fields: rawMaterials are required." 
        },
        { status: 400 }
      )
    }

    const recipe = await ItemRecipe.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!recipe) {
      return NextResponse.json(
        { success: false, error: "Item recipe not found" },
        { status: 404 }
      )
    }

    // Update recipe
    recipe.rawMaterials = rawMaterials
    recipe.notes = notes
    if (status !== undefined) {
      recipe.status = status
    }

    await recipe.save()

    // Log activity
    try {
      await Activity.create({
        action: `Item recipe for ${recipe.itemName} updated`,
        client: recipe.itemName,
        type: "recipe",
        userId: session.user.id,
        metadata: { 
          recipeId: recipe._id, 
          itemId: recipe.itemId,
          itemName: recipe.itemName,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: recipe,
      message: "Item recipe updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating item recipe:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete item recipe
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const recipe = await ItemRecipe.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!recipe) {
      return NextResponse.json(
        { success: false, error: "Item recipe not found" },
        { status: 404 }
      )
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if the item (finished product) has any production nodes
    // Production nodes use recipes to determine raw materials needed
    const ProductionNode = (await import("@/models/ProductionNode")).default
    const Contract = (await import("@/models/Contract")).default

    // Find all contracts that contain this item
    const contractsWithItem = await Contract.find({
      userId: session.user.id,
      "items.itemId": recipe.itemId
    }).select("_id contractId")

    if (contractsWithItem.length > 0) {
      const contractIds = contractsWithItem.map(c => c._id)

      // Check if any of these contracts have production nodes
      const productionNodeCount = await ProductionNode.countDocuments({
        userId: session.user.id,
        contractId: { $in: contractIds }
      })

      if (productionNodeCount > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Cannot delete recipe for "${recipe.itemName}". This item is used in ${productionNodeCount} production node(s). Please delete those production records first.`
          },
          { status: 400 }
        )
      }
    }

    // All checks passed - safe to delete
    await ItemRecipe.deleteOne({ _id: new mongoose.Types.ObjectId(params.id) })

    // Log activity
    try {
      await Activity.create({
        action: `Item recipe for ${recipe.itemName} deleted`,
        client: recipe.itemName,
        type: "recipe",
        userId: session.user.id,
        metadata: {
          itemId: recipe.itemId,
          itemName: recipe.itemName,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Recipe for "${recipe.itemName}" deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting item recipe:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

