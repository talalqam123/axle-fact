import mongoose, { Schema, Document, Model } from "mongoose"

/**
 * Gate Pass Item Interface
 * Supports both Finished Products (Items) and Raw Materials
 */
export interface IGatePassItem {
  // Item type: 'item' for finished products, 'rawMaterial' for raw materials
  itemType: "item" | "rawMaterial"
  
  // Reference to either Item or RawMaterial
  itemId: mongoose.Types.ObjectId
  
  // Item details (cached for display)
  itemName: string
  category: string
  quantity: number
  rate: number
  unit: string
  
  // Optional: Additional details
  description?: string
}

/**
 * Gate Pass Interface
 */
export interface IGatePass extends Document {
  _id: string
  gatePassId: string
  type: "IN" | "OUT"
  date: Date
  
  // Client Information
  clientId: mongoose.Types.ObjectId
  clientName: string
  
  // Contract Information (optional)
  contractId?: mongoose.Types.ObjectId
  contractNumber?: string
  
  // Items Array - Can contain both Items and Raw Materials
  items: IGatePassItem[]
  
  // Vehicle & Driver Information
  vehicleNo?: string
  driverName?: string
  
  // Purpose & Approval
  purpose: string
  approvedBy?: string
  status: "Draft" | "Approved" | "Completed" | "Rejected"
  remarks?: string
  
  // Stock Processing Tracking
  stockProcessed: boolean
  
  // User Information
  userId: mongoose.Types.ObjectId
  createdBy: string
  
  // Timestamps
  createdAt: Date
  updatedAt: Date
}

/**
 * Gate Pass Item Schema
 * Supports both Items (finished products) and Raw Materials
 */
const GatePassItemSchema = new Schema<IGatePassItem>(
  {
    itemType: {
      type: String,
      enum: ["item", "rawMaterial"],
      required: [true, "Item type is required"],
      index: true,
    },
    itemId: {
      type: Schema.Types.ObjectId,
      required: [true, "Item ID is required"],
      // Note: ref is handled dynamically in code based on itemType
      // "item" -> Item model, "rawMaterial" -> RawMaterial model
    },
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0.01, "Quantity must be greater than zero"],
    },
    rate: {
      type: Number,
      required: [true, "Rate is required"],
      min: [0, "Rate cannot be negative"],
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
)

/**
 * Gate Pass Schema
 */
const GatePassSchema = new Schema<IGatePass>(
  {
    // Gate Pass Identification
    gatePassId: {
      type: String,
      required: [true, "Gate Pass ID is required"],
      unique: true,
      trim: true,
      index: true,
      sparse: false,
    },
    
    // Gate Pass Type
    type: {
      type: String,
      enum: ["IN", "OUT"],
      required: [true, "Type is required"],
      index: true,
    },
    
    // Date
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
      index: true,
    },
    
    // Client Information
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: [true, "Client is required"],
      index: true,
    },
    clientName: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },
    
    // Contract Information (optional)
    contractId: {
      type: Schema.Types.ObjectId,
      ref: "Contract",
      index: true,
    },
    contractNumber: {
      type: String,
      trim: true,
    },
    
    // Items Array - Can contain both Items and Raw Materials
    items: {
      type: [GatePassItemSchema],
      required: [true, "At least one item is required"],
      validate: {
        validator: function (items: IGatePassItem[]) {
          return items && items.length > 0
        },
        message: "Gate pass must have at least one item",
      },
    },
    
    // Vehicle & Driver Information
    vehicleNo: {
      type: String,
      trim: true,
    },
    driverName: {
      type: String,
      trim: true,
    },
    
    // Purpose & Approval
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
    },
    approvedBy: {
      type: String,
      trim: true,
    },
    
    // Status
    status: {
      type: String,
      enum: ["Draft", "Approved", "Completed", "Rejected"],
      default: "Draft",
      index: true,
    },
    
    // Remarks
    remarks: {
      type: String,
      trim: true,
    },
    
    // Stock Processing Tracking
    stockProcessed: {
      type: Boolean,
      default: false,
      index: true,
    },
    
    // User Information
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    createdBy: {
      type: String,
      required: [true, "Created by is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
)

// Compound indexes for efficient queries
GatePassSchema.index({ gatePassId: "text" })
GatePassSchema.index({ userId: 1, status: 1 })
GatePassSchema.index({ userId: 1, date: -1 })
GatePassSchema.index({ clientId: 1, type: 1 })
GatePassSchema.index({ contractId: 1 })
GatePassSchema.index({ type: 1, date: -1 })
GatePassSchema.index({ "items.itemType": 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== "production") {
  delete mongoose.models.GatePass
}

const GatePass: Model<IGatePass> =
  mongoose.models.GatePass || mongoose.model<IGatePass>("GatePass", GatePassSchema)

// Note: If you encounter "gatePassNumber_1 duplicate key" errors,
// run the MongoDB script: scripts/fix-gatepass-indexes.mongodb.js

export default GatePass
