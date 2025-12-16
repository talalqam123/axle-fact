import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Contract from "@/models/Contract"
import Activity from "@/models/Activity"

// GET - Fetch single contract
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const { id } = await params

    const contract = await Contract.findOne({
      _id: id,
      userId: session.user.id,
    }).lean()

    if (!contract) {
      return NextResponse.json({ success: false, error: "Contract not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: contract,
    })
  } catch (error) {
    console.error("Error fetching contract:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update contract
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const { id } = await params
    const body = await request.json()

    const { clientId, clientName, startDate, endDate, paymentTerms, items, remarks, status } = body

    // Find existing contract
    const existingContract = await Contract.findOne({
      _id: id,
      userId: session.user.id,
    })

    if (!existingContract) {
      return NextResponse.json({ success: false, error: "Contract not found" }, { status: 404 })
    }

    // Calculate total amount if items are provided
    let totalAmount = existingContract.totalAmount
    let processedItems = existingContract.items

    if (items && items.length > 0) {
      totalAmount = 0
      processedItems = items.map((item: any) => {
        const itemTotal = item.quantity * item.rate
        totalAmount += itemTotal
        
        // Preserve deliveredQty if it exists
        const existingItem = existingContract.items.find(
          (ei: any) => ei.itemId.toString() === item.itemId.toString()
        )
        const deliveredQty = existingItem?.deliveredQty || item.deliveredQty || 0
        
        return {
          ...item,
          deliveredQty,
          remainingQty: item.quantity - deliveredQty,
        }
      })
    }

    // Update contract
    const updatedContract = await Contract.findByIdAndUpdate(
      id,
      {
        clientId: clientId || existingContract.clientId,
        clientName: clientName || existingContract.clientName,
        startDate: startDate ? new Date(startDate) : existingContract.startDate,
        endDate: endDate ? new Date(endDate) : existingContract.endDate,
        paymentTerms: paymentTerms || existingContract.paymentTerms,
        items: processedItems,
        totalAmount,
        remarks: remarks !== undefined ? remarks : existingContract.remarks,
        status: status || existingContract.status,
      },
      { new: true, runValidators: true }
    )

    // Log activity
    try {
      await Activity.create({
        action: `Contract ${updatedContract!.contractId} updated`,
        client: updatedContract!.clientName,
        type: "contract",
        userId: session.user.id,
        metadata: { contractId: updatedContract!._id, contractNumber: updatedContract!.contractId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: updatedContract,
      message: "Contract updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating contract:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete contract
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const { id } = await params

    const contract = await Contract.findOne({
      _id: id,
      userId: session.user.id,
    })

    if (!contract) {
      return NextResponse.json({ success: false, error: "Contract not found" }, { status: 404 })
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if contract has any production nodes
    const ProductionNode = (await import("@/models/ProductionNode")).default
    const productionNodeCount = await ProductionNode.countDocuments({
      userId: session.user.id,
      contractId: id
    })

    if (productionNodeCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete contract "${contract.contractId}". This contract has ${productionNodeCount} production node(s) associated with it. Please delete those production records first.`
        },
        { status: 400 }
      )
    }

    // Check if contract has any gate passes
    const GatePass = (await import("@/models/GatePass")).default
    const gatePassCount = await GatePass.countDocuments({
      userId: session.user.id,
      contractId: id
    })

    if (gatePassCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete contract "${contract.contractId}". This contract has ${gatePassCount} gate pass(es) associated with it. Please delete those gate passes first.`
        },
        { status: 400 }
      )
    }

    // All checks passed - safe to delete
    await Contract.findOneAndDelete({
      _id: id,
      userId: session.user.id,
    })

    // Log activity
    try {
      await Activity.create({
        action: `Contract ${contract.contractId} deleted`,
        client: contract.clientName,
        type: "contract",
        userId: session.user.id,
        metadata: { contractNumber: contract.contractId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Contract "${contract.contractId}" deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting contract:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}






