import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import ProductionNode from "@/models/ProductionNode"
import Contract from "@/models/Contract"
import Activity from "@/models/Activity"
import { generateProductionVoucherId } from "@/lib/id-generator"
import mongoose from "mongoose"

// GET - Fetch all production nodes with optional filters and pagination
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
    const process = searchParams.get("process")
    const contractId = searchParams.get("contractId")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { voucherId: { $regex: search, $options: "i" } },
        { contractNumber: { $regex: search, $options: "i" } },
        { remarks: { $regex: search, $options: "i" } },
      ]
    }

    if (process) {
      query.process = process
    }

    if (contractId) {
      query.contractId = contractId
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [productions, total] = await Promise.all([
      ProductionNode.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("contractId", "contractId clientName")
        .lean(),
      ProductionNode.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: productions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching production nodes:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new production node
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { process, contractId, rawMaterials, remarks } = body

    // Validate required fields
    if (!process || !contractId || !rawMaterials || rawMaterials.length === 0) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: process, contractId, and rawMaterials are required." },
        { status: 400 }
      )
    }

    // Validate process type
    if (!["forging", "cutting", "lap", "rang"].includes(process)) {
      return NextResponse.json(
        { success: false, error: "Invalid process. Must be one of: forging, cutting, lap, rang" },
        { status: 400 }
      )
    }

    // Fetch the contract
    const contract = await Contract.findOne({
      _id: new mongoose.Types.ObjectId(contractId),
      userId: session.user.id,
    })

    if (!contract) {
      return NextResponse.json(
        { success: false, error: "Contract not found" },
        { status: 404 }
      )
    }

    // Validate raw materials - just ensure they have valid quantities
    const errors: string[] = []
    const processedRawMaterials = rawMaterials.map((rm: any) => {
      if (!rm.rawMaterialId || !rm.issuedQty || rm.issuedQty <= 0) {
        errors.push(`Invalid raw material data for ${rm.rawMaterialName || "unknown"}`)
        return null
      }

      return {
        rawMaterialId: new mongoose.Types.ObjectId(rm.rawMaterialId),
        rawMaterialName: rm.rawMaterialName,
        issuedQty: rm.issuedQty,
        unit: rm.unit,
      }
    })

    // If there are validation errors, return them
    if (errors.length > 0) {
      return NextResponse.json(
        { success: false, error: errors.join("; ") },
        { status: 400 }
      )
    }

    // Filter out null items (those that failed validation)
    const validRawMaterials = processedRawMaterials.filter((rm: any) => rm !== null)

    if (validRawMaterials.length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid raw materials to process" },
        { status: 400 }
      )
    }

    // Generate voucher ID
    const voucherId = await generateProductionVoucherId(process)

    // Create production node
    const productionNode = await ProductionNode.create({
      voucherId,
      process,
      contractId: contract._id,
      contractNumber: contract.contractId,
      rawMaterials: validRawMaterials,
      remarks,
      userId: session.user.id,
      createdBy: session.user.name,
    })

    // Log activity
    try {
      await Activity.create({
        action: `Production node ${voucherId} created for ${process}`,
        client: contract.clientName,
        type: "production",
        userId: session.user.id,
        metadata: { 
          productionNodeId: productionNode._id, 
          voucherId,
          process,
          contractId: contract._id,
          contractNumber: contract.contractId,
          rawMaterialCount: validRawMaterials.length,
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: productionNode,
        message: "Production node created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating production node:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
