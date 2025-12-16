import mongoose, { Schema, Document, Model } from "mongoose"

export interface IInventory extends Document {
  _id: string
  itemId: mongoose.Types.ObjectId
  transactionType: "IN" | "OUT"
  quantity: number
  balance: number
  reference: string
  referenceType: "gatepass" | "adjustment" | "opening"
  remarks?: string
  date: Date
  userId: mongoose.Types.ObjectId
  createdAt: Date
}

const InventorySchema = new Schema<IInventory>(
  {
    itemId: {
      type: Schema.Types.ObjectId,
      ref: "Item",
      required: [true, "Item is required"],
      index: true,
    },
    transactionType: {
      type: String,
      enum: ["IN", "OUT"],
      required: [true, "Transaction type is required"],
      index: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    balance: {
      type: Number,
      required: [true, "Balance is required"],
      min: [0, "Balance cannot be negative"],
    },
    reference: {
      type: String,
      required: [true, "Reference is required"],
      trim: true,
    },
    referenceType: {
      type: String,
      enum: ["gatepass", "adjustment", "opening"],
      required: [true, "Reference type is required"],
      default: "gatepass",
    },
    remarks: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
)

// Compound indexes for efficient queries
InventorySchema.index({ itemId: 1, date: -1 })
InventorySchema.index({ userId: 1, date: -1 })
InventorySchema.index({ transactionType: 1, date: -1 })
InventorySchema.index({ reference: 1, referenceType: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Inventory
}

const Inventory: Model<IInventory> = mongoose.models.Inventory || mongoose.model<IInventory>("Inventory", InventorySchema)

export default Inventory






