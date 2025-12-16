import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import GatePass from "@/models/GatePass"

// GET - Generate printable gate pass data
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

    // Calculate totals
    const totalQuantity = gatePass.items.reduce((sum: number, item: any) => sum + item.quantity, 0)
    const totalAmount = gatePass.items.reduce(
      (sum: number, item: any) => sum + item.quantity * item.rate,
      0
    )

    const printData = {
      ...gatePass,
      totalQuantity,
      totalAmount,
      printDate: new Date().toISOString(),
      companyName: "AxleFactory ERP",
      companyAddress: "Manufacturing Unit, Industrial Area",
      companyPhone: "+1-234-567-8900",
    }

    return NextResponse.json({
      success: true,
      data: printData,
    })
  } catch (error) {
    console.error("Error generating print data:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}






