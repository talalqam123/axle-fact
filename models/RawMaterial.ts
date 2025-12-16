import mongoose, { Schema, Document, Model } from "mongoose"

export interface IRawMaterial extends Document {
  _id: string
  name: string
  category: "Software" | "Hardware" | "Services"
  price: number
  unit: string
  stockQuantity: number
  reorderLevel: number
  minStockLevel: number
  status: "Active" | "Inactive"
  description: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const RawMaterialSchema = new Schema<IRawMaterial>(
  {
    name: {
      type: String,
      required: [true, "Raw material name is required"],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: ["Software", "Hardware", "Services"],
      required: [true, "Category is required"],
      index: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      trim: true,
      default: "pieces",
    },
    stockQuantity: {
      type: Number,
      default: 0,
      min: [0, "Stock quantity cannot be negative"],
    },
    reorderLevel: {
      type: Number,
      default: 10,
      min: [0, "Reorder level cannot be negative"],
    },
    minStockLevel: {
      type: Number,
      default: 5,
      min: [0, "Minimum stock level cannot be negative"],
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
)

// Compound indexes for efficient queries
RawMaterialSchema.index({ name: "text", description: "text" })
RawMaterialSchema.index({ userId: 1, status: 1 })
RawMaterialSchema.index({ userId: 1, category: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.RawMaterial
}

const RawMaterial: Model<IRawMaterial> = mongoose.models.RawMaterial || mongoose.model<IRawMaterial>("RawMaterial", RawMaterialSchema)

export default RawMaterial





