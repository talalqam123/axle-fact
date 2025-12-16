import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import mongoose from "mongoose"

// POST - Fix GatePass indexes (remove old gatePassNumber index)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const db = mongoose.connection.db
    if (!db) {
      return NextResponse.json({ success: false, error: "Database connection not available" }, { status: 500 })
    }

    const collection = db.collection("gatepasses")
    
    // Get all indexes before cleanup
    const indexesBefore = await collection.indexes()
    const indexNamesBefore = indexesBefore.map((idx: any) => idx.name)

    const results: string[] = []
    const errors: string[] = []

    // Drop old gatePassNumber index if it exists
    try {
      await collection.dropIndex("gatePassNumber_1")
      results.push("✅ Dropped gatePassNumber_1 index")
    } catch (error: any) {
      if (error.code === 27 || error.codeName === "IndexNotFound") {
        results.push("ℹ️  gatePassNumber_1 index not found (already removed)")
      } else {
        errors.push(`Error dropping gatePassNumber_1: ${error.message}`)
      }
    }

    // Drop any other gatePassNumber related indexes
    for (const index of indexesBefore) {
      if (index.name.includes("gatePassNumber") && index.name !== "gatePassNumber_1") {
        try {
          await collection.dropIndex(index.name)
          results.push(`✅ Dropped index: ${index.name}`)
        } catch (error: any) {
          errors.push(`Could not drop index ${index.name}: ${error.message}`)
        }
      }
    }

    // Get indexes after cleanup
    const indexesAfter = await collection.indexes()
    const indexNamesAfter = indexesAfter.map((idx: any) => idx.name)

    return NextResponse.json({
      success: true,
      message: "Index cleanup completed",
      results,
      errors: errors.length > 0 ? errors : undefined,
      indexesBefore: indexNamesBefore,
      indexesAfter: indexNamesAfter,
    })
  } catch (error: any) {
    console.error("Error fixing indexes:", error)
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 }
    )
  }
}

