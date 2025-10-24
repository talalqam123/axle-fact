/**
 * Database Seeding Script
 * Run this to initialize your database with an admin user and sample data
 * 
 * Usage: npm run seed (add this to package.json scripts)
 * or: npx tsx scripts/seed-database.ts
 */

import { config } from "dotenv"
import { resolve } from "path"
import mongoose from "mongoose"

// Load environment variables from .env.local
config({ path: resolve(process.cwd(), ".env.local") })
import User from "../models/User"
import Client from "../models/Client"
import Item from "../models/Item"
import Settings from "../models/Settings"
import Activity from "../models/Activity"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/neoerp"

async function seedDatabase() {
  try {
    console.log("🔄 Connecting to MongoDB...")
    await mongoose.connect(MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log("🔄 Clearing existing data...")
    await Promise.all([
      User.deleteMany({}),
      Client.deleteMany({}),
      Item.deleteMany({}),
      Settings.deleteMany({}),
      Activity.deleteMany({}),
    ])
    console.log("✅ Cleared existing data")

    // Create admin user
    console.log("🔄 Creating admin user...")
    const adminUser = await User.create({
      email: "admin@neoerp.com",
      password: "password123", // Will be hashed automatically
      name: "Admin User",
      role: "administrator",
    })
    console.log("✅ Admin user created")
    console.log("   📧 Email: admin@neoerp.com")
    console.log("   🔑 Password: password123")

    // Create regular user
    console.log("🔄 Creating regular user...")
    const regularUser = await User.create({
      email: "user@neoerp.com",
      password: "password123",
      name: "Regular User",
      role: "user",
    })
    console.log("✅ Regular user created")
    console.log("   📧 Email: user@neoerp.com")
    console.log("   🔑 Password: password123")

    // Create default settings for admin
    console.log("🔄 Creating default settings...")
    await Settings.create({
      userId: adminUser._id,
      theme: "dark",
      notifications: true,
      autoSave: true,
      twoFactor: false,
    })
    console.log("✅ Settings created")

    // Create sample clients
    console.log("🔄 Creating sample clients...")
    const clients = await Client.create([
      {
        name: "TechCorp Industries",
        email: "contact@techcorp.com",
        phone: "+1 (555) 123-4567",
        category: "Enterprise",
        type: "Technology",
        status: "Active",
        revenue: 125000,
        location: "San Francisco, CA",
        userId: adminUser._id,
      },
      {
        name: "Digital Solutions Ltd",
        email: "info@digitalsolutions.com",
        phone: "+1 (555) 987-6543",
        category: "SMB",
        type: "Software",
        status: "Active",
        revenue: 85000,
        location: "New York, NY",
        userId: adminUser._id,
      },
      {
        name: "StartupXYZ",
        email: "hello@startupxyz.com",
        phone: "+1 (555) 456-7890",
        category: "Startup",
        type: "SaaS",
        status: "Pending",
        revenue: 45000,
        location: "Austin, TX",
        userId: adminUser._id,
      },
      {
        name: "Global Enterprises",
        email: "contact@globalent.com",
        phone: "+1 (555) 321-0987",
        category: "Enterprise",
        type: "Manufacturing",
        status: "Active",
        revenue: 250000,
        location: "Chicago, IL",
        userId: adminUser._id,
      },
    ])
    console.log(`✅ Created ${clients.length} sample clients`)

    // Create sample items
    console.log("🔄 Creating sample items...")
    const items = await Item.create([
      {
        name: "Premium Software License",
        category: "Software",
        price: 299.99,
        status: "Active",
        description: "Enterprise software licensing solution",
        userId: adminUser._id,
      },
      {
        name: "Cloud Storage Plan",
        category: "Services",
        price: 49.99,
        status: "Active",
        description: "Monthly cloud storage subscription",
        userId: adminUser._id,
      },
      {
        name: "Hardware Component",
        category: "Hardware",
        price: 149.99,
        status: "Active",
        description: "High-performance hardware component",
        userId: adminUser._id,
      },
      {
        name: "Consulting Hours",
        category: "Services",
        price: 125.0,
        status: "Inactive",
        description: "Professional consulting services",
        userId: adminUser._id,
      },
    ])
    console.log(`✅ Created ${items.length} sample items`)

    // Create sample activities
    console.log("🔄 Creating sample activities...")
    await Activity.create([
      {
        action: "System initialized",
        client: "System",
        type: "system",
        userId: adminUser._id,
      },
      {
        action: "Admin user created",
        client: "Admin Panel",
        type: "user",
        userId: adminUser._id,
      },
      {
        action: "Sample data seeded",
        client: "Database",
        type: "system",
        userId: adminUser._id,
      },
    ])
    console.log("✅ Sample activities created")

    console.log("\n🎉 Database seeded successfully!")
    console.log("\n📝 You can now log in with:")
    console.log("   Admin: admin@neoerp.com / password123")
    console.log("   User:  user@neoerp.com / password123")
    console.log("\n🚀 Start your server with: npm run dev")

    await mongoose.connection.close()
    console.log("\n✅ Database connection closed")
  } catch (error) {
    console.error("❌ Error seeding database:", error)
    process.exit(1)
  }
}

seedDatabase()
