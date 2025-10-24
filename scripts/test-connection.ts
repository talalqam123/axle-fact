/**
 * MongoDB Connection Test Script
 * Run this to verify your database connection
 */

import { config } from "dotenv"
import { resolve } from "path"
import mongoose from "mongoose"

// Load environment variables from .env.local
config({ path: resolve(process.cwd(), ".env.local") })

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neoerp"

async function testConnection() {
  console.log("🔍 Testing MongoDB Connection...\n")
  console.log("📍 Connection URI:", MONGODB_URI.replace(/:[^:@]+@/, ":****@"))
  console.log("")

  try {
    console.log("⏳ Attempting to connect...")
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    })

    console.log("✅ Successfully connected to MongoDB!")
    console.log("📊 Connection details:")
    console.log("   - Host:", mongoose.connection.host)
    console.log("   - Database:", mongoose.connection.name)
    console.log("   - Ready state:", mongoose.connection.readyState === 1 ? "Connected" : "Disconnected")

    await mongoose.connection.close()
    console.log("\n✅ Connection test passed! You're ready to run 'npm run seed'")
    process.exit(0)
  } catch (error: any) {
    console.error("\n❌ Connection failed!")
    console.error("\n📋 Error details:")
    console.error("   - Type:", error.name)
    console.error("   - Message:", error.message)

    console.error("\n🔧 Troubleshooting steps:\n")

    if (error.message.includes("ECONNREFUSED")) {
      console.error("   1. Local MongoDB is not running")
      console.error("      → Install MongoDB: https://www.mongodb.com/try/download/community")
      console.error("      → Or use MongoDB Atlas (cloud)")
    } else if (error.message.includes("authentication failed")) {
      console.error("   1. Check your MongoDB credentials")
      console.error("      → Verify username and password in .env.local")
      console.error("      → In Atlas: Database Access → Edit User → Reset Password")
    } else if (error.message.includes("network") || error.message.includes("timeout")) {
      console.error("   1. Check your network connection")
      console.error("   2. In MongoDB Atlas:")
      console.error("      → Go to Network Access")
      console.error("      → Click 'Add IP Address'")
      console.error("      → Add your current IP or 0.0.0.0/0 (allow all)")
    } else if (error.message.includes("bad auth")) {
      console.error("   1. Database user not found or wrong credentials")
      console.error("      → In Atlas: Database Access → Add New Database User")
    }

    console.error("\n   3. Verify your MONGODB_URI in .env.local")
    console.error("   4. Wait 1-2 minutes if cluster was just created")
    console.error("   5. Check MongoDB Atlas cluster status (should be green)")

    process.exit(1)
  }
}

testConnection()
