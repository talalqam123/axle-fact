import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import RawMaterial from "@/models/RawMaterial"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single raw material
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid raw material ID" }, { status: 400 })
    }

    const rawMaterial = await RawMaterial.findOne({ _id: id, userId: session.user.id }).lean()

    if (!rawMaterial) {
      return NextResponse.json({ success: false, error: "Raw material not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: rawMaterial,
    })
  } catch (error) {
    console.error("Error fetching raw material:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update raw material
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid raw material ID" }, { status: 400 })
    }

    const body = await request.json()
    const { name, category, price, description, status } = body

    // Find and update raw material
    const rawMaterial = await RawMaterial.findOneAndUpdate(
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

    if (!rawMaterial) {
      return NextResponse.json({ success: false, error: "Raw material not found" }, { status: 404 })
    }

    // Log activity
    try {
      await Activity.create({
        action: "Raw material updated",
        client: rawMaterial.name,
        type: "raw-material",
        userId: session.user.id,
        metadata: { rawMaterialId: rawMaterial._id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: rawMaterial,
      message: "Raw material updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating raw material:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete raw material
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid raw material ID" }, { status: 400 })
    }

    const rawMaterial = await RawMaterial.findOne({ _id: id, userId: session.user.id })

    if (!rawMaterial) {
      return NextResponse.json({ success: false, error: "Raw material not found" }, { status: 404 })
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if raw material is used in any item recipes
    const ItemRecipe = (await import("@/models/ItemRecipe")).default
    const recipesWithRawMaterial = await ItemRecipe.countDocuments({
      userId: session.user.id,
      "rawMaterials.rawMaterialId": id
    })

    if (recipesWithRawMaterial > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete raw material "${rawMaterial.name}". This raw material is used in ${recipesWithRawMaterial} item recipe(s). Please remove it from those recipes first.`
        },
        { status: 400 }
      )
    }

    // Check if raw material is used in any production nodes
    const ProductionNode = (await import("@/models/ProductionNode")).default
    const productionNodesWithRawMaterial = await ProductionNode.countDocuments({
      userId: session.user.id,
      "rawMaterials.rawMaterialId": id
    })

    if (productionNodesWithRawMaterial > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete raw material "${rawMaterial.name}". This raw material is used in ${productionNodesWithRawMaterial} production node(s). Please delete those production records first.`
        },
        { status: 400 }
      )
    }

    // Check if raw material is used in any gate passes
    const GatePass = (await import("@/models/GatePass")).default
    const gatePassesWithRawMaterial = await GatePass.countDocuments({
      userId: session.user.id,
      "items.itemId": id,
      "items.itemType": "rawMaterial"
    })

    if (gatePassesWithRawMaterial > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete raw material "${rawMaterial.name}". This raw material is used in ${gatePassesWithRawMaterial} gate pass(es). Please remove it from those gate passes first.`
        },
        { status: 400 }
      )
    }

    // Check if raw material has inventory transactions
    const Inventory = (await import("@/models/Inventory")).default
    const inventoryCount = await Inventory.countDocuments({
      userId: session.user.id,
      itemId: id
    })

    if (inventoryCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete raw material "${rawMaterial.name}". This raw material has ${inventoryCount} inventory transaction(s). Raw materials with inventory history cannot be deleted.`
        },
        { status: 400 }
      )
    }

    // All checks passed - safe to delete
    await RawMaterial.findOneAndDelete({ _id: id, userId: session.user.id })

    // Log activity
    try {
      await Activity.create({
        action: "Raw material deleted",
        client: rawMaterial.name,
        type: "raw-material",
        userId: session.user.id,
        metadata: { rawMaterialId: id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Raw material "${rawMaterial.name}" deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting raw material:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}





