import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import GatePass from "@/models/GatePass"
import Contract from "@/models/Contract"
import Item from "@/models/Item"
import Inventory from "@/models/Inventory"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single gate pass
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

    const gatePass = await GatePass.findOne({
      _id: id,
      userId: session.user.id,
    }).lean()

    if (!gatePass) {
      return NextResponse.json({ success: false, error: "Gate pass not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: gatePass,
    })
  } catch (error) {
    console.error("Error fetching gate pass:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update gate pass
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session1 = await mongoose.startSession()
  
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()
    const { id } = await params
    const body = await request.json()

    const {
      type,
      date,
      clientId,
      clientName,
      contractId,
      items,
      vehicleNo,
      driverName,
      purpose,
      approvedBy,
      status,
      remarks,
    } = body

    // Start transaction
    session1.startTransaction()

    // Find existing gate pass
    const existingGatePass = await GatePass.findOne({
      _id: id,
      userId: session.user.id,
    }).session(session1)

    if (!existingGatePass) {
      await session1.abortTransaction()
      return NextResponse.json({ success: false, error: "Gate pass not found" }, { status: 404 })
    }

    const wasApproved = existingGatePass.status === "Approved"
    const isNowApproved = status === "Approved"

    // Get contract number if contractId is provided
    let contractNumber: string | undefined = existingGatePass.contractNumber
    if (contractId && contractId !== existingGatePass.contractId?.toString()) {
      const contract = await Contract.findById(contractId).session(session1)
      if (contract) {
        contractNumber = contract.contractId
      }
    }

    // Update gate pass
    existingGatePass.type = type || existingGatePass.type
    existingGatePass.date = date ? new Date(date) : existingGatePass.date
    existingGatePass.clientId = clientId || existingGatePass.clientId
    existingGatePass.clientName = clientName || existingGatePass.clientName
    existingGatePass.contractId = contractId || existingGatePass.contractId
    existingGatePass.contractNumber = contractNumber
    existingGatePass.items = items || existingGatePass.items
    existingGatePass.vehicleNo = vehicleNo !== undefined ? vehicleNo : existingGatePass.vehicleNo
    existingGatePass.driverName = driverName !== undefined ? driverName : existingGatePass.driverName
    existingGatePass.purpose = purpose || existingGatePass.purpose
    existingGatePass.approvedBy = approvedBy !== undefined ? approvedBy : existingGatePass.approvedBy
    existingGatePass.status = status || existingGatePass.status
    existingGatePass.remarks = remarks !== undefined ? remarks : existingGatePass.remarks

    await existingGatePass.save({ session: session1 })

    // If status changed to Approved, update inventory and contract
    if (!wasApproved && isNowApproved) {
      await processGatePassApproval(existingGatePass, session.user.id, session1)
    }

    await session1.commitTransaction()

    // Log activity
    try {
      await Activity.create({
        action: `Gate Pass ${existingGatePass.gatePassId} updated`,
        client: existingGatePass.clientName,
        type: "gatepass",
        userId: session.user.id,
        metadata: {
          gatePassId: existingGatePass._id,
          gatePassNumber: existingGatePass.gatePassId,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: existingGatePass,
      message: "Gate pass updated successfully",
    })
  } catch (error: any) {
    await session1.abortTransaction()
    console.error("Error updating gate pass:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  } finally {
    session1.endSession()
  }
}

// DELETE - Delete gate pass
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

    const gatePass = await GatePass.findOne({
      _id: id,
      userId: session.user.id,
    })

    if (!gatePass) {
      return NextResponse.json({ success: false, error: "Gate pass not found" }, { status: 404 })
    }

    // Check if gate pass is approved - prevent deletion
    if (gatePass.status === "Approved") {
      return NextResponse.json(
        { success: false, error: "Cannot delete approved gate pass. Please reject it first." },
        { status: 400 }
      )
    }

    await gatePass.deleteOne()

    // Log activity
    try {
      await Activity.create({
        action: `Gate Pass ${gatePass.gatePassId} deleted`,
        client: gatePass.clientName,
        type: "gatepass",
        userId: session.user.id,
        metadata: { gatePassNumber: gatePass.gatePassId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: "Gate pass deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting gate pass:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// Helper function to process gate pass approval
async function processGatePassApproval(
  gatePass: any,
  userId: string,
  session: mongoose.ClientSession
) {
  for (const item of gatePass.items) {
    // Update inventory
    const itemDoc = await Item.findById(item.itemId).session(session)
    if (!itemDoc) continue

    const currentStock = itemDoc.stockQuantity || 0
    const newBalance =
      gatePass.type === "IN"
        ? currentStock + item.quantity
        : Math.max(0, currentStock - item.quantity)

    // Create inventory transaction
    await Inventory.create(
      [
        {
          itemId: item.itemId,
          transactionType: gatePass.type,
          quantity: item.quantity,
          balance: newBalance,
          reference: gatePass.gatePassId,
          referenceType: "gatepass",
          remarks: `${gatePass.type} - ${gatePass.clientName}`,
          date: gatePass.date,
          userId,
        },
      ],
      { session }
    )

    // Update item stock quantity
    await Item.findByIdAndUpdate(
      item.itemId,
      { stockQuantity: newBalance },
      { session }
    )

    // If linked to contract and type is OUT, update delivered quantity
    if (gatePass.contractId && gatePass.type === "OUT") {
      const contract = await Contract.findById(gatePass.contractId).session(session)
      if (contract) {
        const contractItem = contract.items.find(
          (ci: any) => ci.itemId.toString() === item.itemId.toString()
        )

        if (contractItem) {
          contractItem.deliveredQty += item.quantity
          contractItem.remainingQty = Math.max(
            0,
            contractItem.quantity - contractItem.deliveredQty
          )

          // Check if all items are fully delivered
          const allDelivered = contract.items.every(
            (ci: any) => ci.remainingQty === 0
          )

          if (allDelivered && contract.status === "Active") {
            contract.status = "Completed"
          }

          await contract.save({ session })
        }
      }
    }
  }
}

