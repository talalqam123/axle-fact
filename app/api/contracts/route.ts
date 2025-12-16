import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Contract from "@/models/Contract"
import Activity from "@/models/Activity"
import { generateContractId } from "@/lib/id-generator"

// GET - Fetch all contracts with optional search and pagination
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
    const clientId = searchParams.get("clientId")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { contractId: { $regex: search, $options: "i" } },
        { clientName: { $regex: search, $options: "i" } },
        { remarks: { $regex: search, $options: "i" } },
      ]
    }

    if (status) {
      query.status = status
    }

    if (clientId) {
      query.clientId = clientId
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [contracts, total] = await Promise.all([
      Contract.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Contract.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: contracts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching contracts:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new contract
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { clientId, clientName, startDate, endDate, paymentTerms, items, remarks, status } = body

    // Validate required fields
    if (!clientId || !clientName || !startDate || !paymentTerms || !items || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: clientId, clientName, startDate, paymentTerms, and items are required." },
        { status: 400 }
      )
    }

    // Generate contract ID
    const contractId = await generateContractId()

    // Calculate total amount and set remaining quantities
    let totalAmount = 0
    const processedItems = items.map((item: any) => {
      const itemTotal = item.quantity * item.rate
      totalAmount += itemTotal
      return {
        ...item,
        remainingQty: item.quantity,
        deliveredQty: 0,
      }
    })

    // Create contract
    const contract = await Contract.create({
      contractId,
      clientId,
      clientName,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      paymentTerms,
      items: processedItems,
      totalAmount,
      remarks,
      status: status || "Draft",
      userId: session.user.id,
      createdBy: session.user.name,
    })

    // Log activity
    try {
      await Activity.create({
        action: `Contract ${contractId} created`,
        client: clientName,
        type: "contract",
        userId: session.user.id,
        metadata: { contractId: contract._id, contractNumber: contractId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: contract,
        message: "Contract created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating contract:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}






