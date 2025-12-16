import mongoose, { Schema, Document, Model } from "mongoose"

export interface IProductionRawMaterial {
  rawMaterialId: mongoose.Types.ObjectId
  rawMaterialName: string
  issuedQty: number
  unit?: string
}

export interface IProductionNode extends Document {
  _id: string
  voucherId: string
  process: "forging" | "cutting" | "lap" | "rang"
  contractId: mongoose.Types.ObjectId
  contractNumber: string
  rawMaterials: IProductionRawMaterial[]
  remarks?: string
  userId: mongoose.Types.ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

const ProductionRawMaterialSchema = new Schema<IProductionRawMaterial>({
  rawMaterialId: {
    type: Schema.Types.ObjectId,
    ref: "RawMaterial",
    required: [true, "Raw material is required"],
  },
  rawMaterialName: {
    type: String,
    required: [true, "Raw material name is required"],
    trim: true,
  },
  issuedQty: {
    type: Number,
    required: [true, "Issued quantity is required"],
    min: [0, "Issued quantity cannot be negative"],
  },
  unit: {
    type: String,
    trim: true,
  },
}, { _id: false })

const ProductionNodeSchema = new Schema<IProductionNode>(
  {
    voucherId: {
      type: String,
      required: [true, "Voucher ID is required"],
      unique: true,
      trim: true,
      index: true,
    },
    process: {
      type: String,
      enum: ["forging", "cutting", "lap", "rang"],
      required: [true, "Process is required"],
      index: true,
    },
    contractId: {
      type: Schema.Types.ObjectId,
      ref: "Contract",
      required: [true, "Contract is required"],
      index: true,
    },
    contractNumber: {
      type: String,
      required: [true, "Contract number is required"],
      trim: true,
      index: true,
    },
    rawMaterials: {
      type: [ProductionRawMaterialSchema],
      required: [true, "At least one raw material is required"],
      validate: {
        validator: function(rawMaterials: IProductionRawMaterial[]) {
          return rawMaterials && rawMaterials.length > 0
        },
        message: "Production node must have at least one raw material",
      },
    },
    remarks: {
      type: String,
      trim: true,
    },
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
  },
)

// Compound indexes for efficient queries
ProductionNodeSchema.index({ voucherId: "text" })
ProductionNodeSchema.index({ userId: 1, process: 1 })
ProductionNodeSchema.index({ userId: 1, createdAt: -1 })
ProductionNodeSchema.index({ contractId: 1, process: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.ProductionNode
}

const ProductionNode: Model<IProductionNode> = mongoose.models.ProductionNode || mongoose.model<IProductionNode>("ProductionNode", ProductionNodeSchema)

export default ProductionNode


