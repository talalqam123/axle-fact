import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import ProductionNode from "@/models/ProductionNode"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single production node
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

    const productionNode = await ProductionNode.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })
      .populate("contractId", "contractId clientName")
      .lean()

    if (!productionNode) {
      return NextResponse.json(
        { success: false, error: "Production node not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: productionNode,
    })
  } catch (error) {
    console.error("Error fetching production node:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete production node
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

    const productionNode = await ProductionNode.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!productionNode) {
      return NextResponse.json(
        { success: false, error: "Production node not found" },
        { status: 404 }
      )
    }

    await ProductionNode.deleteOne({ _id: new mongoose.Types.ObjectId(params.id) })

    // Log activity
    try {
      await Activity.create({
        action: `Production node ${productionNode.voucherId} deleted`,
        client: productionNode.contractNumber,
        type: "production",
        userId: session.user.id,
        metadata: { 
          voucherId: productionNode.voucherId,
          process: productionNode.process,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: "Production node deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting production node:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}




