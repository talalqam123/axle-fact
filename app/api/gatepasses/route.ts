import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import GatePass from "@/models/GatePass"
import Contract from "@/models/Contract"
import Item from "@/models/Item"
import Inventory from "@/models/Inventory"
import Activity from "@/models/Activity"
import { generateGatePassId } from "@/lib/id-generator"
import mongoose from "mongoose"

// GET - Fetch all gate passes with optional search and pagination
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
    const type = searchParams.get("type")
    const status = searchParams.get("status")
    const clientId = searchParams.get("clientId")
    const contractId = searchParams.get("contractId")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { gatePassId: { $regex: search, $options: "i" } },
        { clientName: { $regex: search, $options: "i" } },
        { vehicleNo: { $regex: search, $options: "i" } },
        { driverName: { $regex: search, $options: "i" } },
      ]
    }

    if (type) {
      query.type = type
    }

    if (status) {
      query.status = status
    }

    if (clientId) {
      query.clientId = clientId
    }

    if (contractId) {
      query.contractId = contractId
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [gatePasses, total] = await Promise.all([
      GatePass.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      GatePass.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: gatePasses,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching gate passes:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new gate pass with inventory updates
export async function POST(request: NextRequest) {
  const session1 = await mongoose.startSession()
  
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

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

    // Validate required fields
    if (!type || !clientId || !clientName || !items || items.length === 0 || !purpose) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: type, clientId, clientName, items, and purpose are required." },
        { status: 400 }
      )
    }

    // Start transaction
    session1.startTransaction()

    // Generate gate pass ID
    const gatePassId = await generateGatePassId()

    // Get contract number if contractId is provided
    let contractNumber: string | undefined
    if (contractId) {
      const contract = await Contract.findById(contractId).session(session1)
      if (contract) {
        contractNumber = contract.contractId
      }
    }

    // Create gate pass
    const gatePass = await GatePass.create(
      [
        {
          gatePassId,
          type,
          date: date ? new Date(date) : new Date(),
          clientId,
          clientName,
          contractId: contractId || undefined,
          contractNumber,
          items,
          vehicleNo,
          driverName,
          purpose,
          approvedBy,
          status: status || "Draft",
          remarks,
          userId: session.user.id,
          createdBy: session.user.name,
        },
      ],
      { session: session1 }
    )

    // If status is Approved, update inventory and contract
    if (status === "Approved") {
      await processGatePassApproval(gatePass[0], session.user.id, session1)
    }

    await session1.commitTransaction()

    // Log activity
    try {
      await Activity.create({
        action: `Gate Pass ${gatePassId} created (${type})`,
        client: clientName,
        type: "gatepass",
        userId: session.user.id,
        metadata: { gatePassId: gatePass[0]._id, gatePassNumber: gatePassId, type },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: gatePass[0],
        message: "Gate pass created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    await session1.abortTransaction()
    console.error("Error creating gate pass:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  } finally {
    session1.endSession()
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

