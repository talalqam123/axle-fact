/**
 * Script to fix GatePass collection indexes
 * Removes old gatePassNumber index and ensures correct indexes exist
 */

import mongoose from "mongoose"
import connectDB from "@/lib/mongodb"

async function fixGatePassIndexes() {
  try {
    await connectDB()
    
    const db = mongoose.connection.db
    if (!db) {
      throw new Error("Database connection not available")
    }

    const collection = db.collection("gatepasses")
    
    // Get all indexes
    const indexes = await collection.indexes()
    console.log("Current indexes:", indexes.map((idx: any) => idx.name))

    // Drop old gatePassNumber index if it exists
    try {
      await collection.dropIndex("gatePassNumber_1")
      console.log("✅ Dropped old gatePassNumber_1 index")
    } catch (error: any) {
      if (error.code === 27 || error.codeName === "IndexNotFound") {
        console.log("ℹ️  gatePassNumber_1 index not found (already removed)")
      } else {
        throw error
      }
    }

    // Drop any other gatePassNumber related indexes
    for (const index of indexes) {
      if (index.name.includes("gatePassNumber") && index.name !== "gatePassNumber_1") {
        try {
          await collection.dropIndex(index.name)
          console.log(`✅ Dropped index: ${index.name}`)
        } catch (error: any) {
          console.warn(`⚠️  Could not drop index ${index.name}:`, error.message)
        }
      }
    }

    // Ensure gatePassId index exists (should be created automatically by schema)
    // But let's verify it exists
    const updatedIndexes = await collection.indexes()
    const hasGatePassIdIndex = updatedIndexes.some(
      (idx: any) => idx.key?.gatePassId !== undefined
    )

    if (hasGatePassIdIndex) {
      console.log("✅ gatePassId index exists")
    } else {
      console.log("⚠️  gatePassId index not found - will be created on next model sync")
    }

    console.log("\n✅ Index cleanup completed!")
    console.log("Updated indexes:", updatedIndexes.map((idx: any) => idx.name))

    process.exit(0)
  } catch (error) {
    console.error("❌ Error fixing indexes:", error)
    process.exit(1)
  }
}

fixGatePassIndexes()

