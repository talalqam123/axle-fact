import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { generateProductionVoucherId } from "@/lib/id-generator"

// GET - Generate production voucher ID
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const process = searchParams.get("process") as "forging" | "cutting" | "lap" | "rang" | null

    if (!process || !["forging", "cutting", "lap", "rang"].includes(process)) {
      return NextResponse.json(
        { success: false, error: "Invalid process. Must be one of: forging, cutting, lap, rang" },
        { status: 400 }
      )
    }

    const voucherId = await generateProductionVoucherId(process)

    return NextResponse.json({
      success: true,
      data: { voucherId },
    })
  } catch (error) {
    console.error("Error generating voucher ID:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}




