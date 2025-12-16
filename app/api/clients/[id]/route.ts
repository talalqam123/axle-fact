import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Client from "@/models/Client"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single client
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid client ID" }, { status: 400 })
    }

    const client = await Client.findOne({ _id: id, userId: session.user.id }).lean()

    if (!client) {
      return NextResponse.json({ success: false, error: "Client not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: client,
    })
  } catch (error) {
    console.error("Error fetching client:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update client
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid client ID" }, { status: 400 })
    }

    const body = await request.json()
    const { name, email, phone, category, type, location, revenue, status } = body

    // Find and update client
    const client = await Client.findOneAndUpdate(
      { _id: id, userId: session.user.id },
      {
        $set: {
          ...(name && { name }),
          ...(email && { email: email.toLowerCase() }),
          ...(phone && { phone }),
          ...(category && { category }),
          ...(type && { type }),
          ...(location && { location }),
          ...(revenue !== undefined && { revenue }),
          ...(status && { status }),
        },
      },
      { new: true, runValidators: true },
    )

    if (!client) {
      return NextResponse.json({ success: false, error: "Client not found" }, { status: 404 })
    }

    // Log activity
    try {
      await Activity.create({
        action: "Client updated",
        client: client.name,
        type: "client",
        userId: session.user.id,
        metadata: { clientId: client._id },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: client,
      message: "Client updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating client:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete client
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { id } = await params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: "Invalid client ID" }, { status: 400 })
    }

    const client = await Client.findOne({ _id: id, userId: session.user.id })

    if (!client) {
      return NextResponse.json({ success: false, error: "Client not found" }, { status: 404 })
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if client is used in any contracts
    const Contract = (await import("@/models/Contract")).default
    const contractCount = await Contract.countDocuments({
      clientId: id,
      userId: session.user.id
    })

    if (contractCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete client "${client.name}". This client is referenced in ${contractCount} contract(s). Please delete or reassign those contracts first.`
        },
        { status: 400 }
      )
    }

    // Check if client is used in any gate passes
    const GatePass = (await import("@/models/GatePass")).default
    const gatePassCount = await GatePass.countDocuments({
      clientId: id,
      userId: session.user.id
    })

    if (gatePassCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete client "${client.name}". This client is referenced in ${gatePassCount} gate pass(es). Please delete those gate passes first.`
        },
        { status: 400 }
      )
    }

    // All checks passed - safe to delete
    await Client.findOneAndDelete({ _id: id, userId: session.user.id })

    // Log activity
    try {
      await Activity.create({
        action: "Client deleted",
        client: client.name,
        type: "client",
        userId: session.user.id,
        metadata: {
          clientId: id
        },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Client "${client.name}" deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting client:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}