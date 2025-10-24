import mongoose, { Schema, Document, Model } from "mongoose"

export interface IGatePassItem {
  itemId: mongoose.Types.ObjectId
  itemName: string
  quantity: number
  rate: number
  unit: string
}

export interface IGatePass extends Document {
  _id: string
  gatePassId: string
  type: "IN" | "OUT"
  date: Date
  clientId: mongoose.Types.ObjectId
  clientName: string
  contractId?: mongoose.Types.ObjectId
  contractNumber?: string
  items: IGatePassItem[]
  vehicleNo?: string
  driverName?: string
  purpose: string
  approvedBy?: string
  status: "Draft" | "Approved" | "Completed" | "Rejected"
  remarks?: string
  userId: mongoose.Types.ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

const GatePassItemSchema = new Schema<IGatePassItem>({
  itemId: {
    type: Schema.Types.ObjectId,
    ref: "Item",
    required: [true, "Item is required"],
  },
  itemName: {
    type: String,
    required: [true, "Item name is required"],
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
}, { _id: false })

const GatePassSchema = new Schema<IGatePass>(
  {
    gatePassId: {
      type: String,
      required: [true, "Gate Pass ID is required"],
      unique: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["IN", "OUT"],
      required: [true, "Type is required"],
      index: true,
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
      index: true,
    },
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
    contractId: {
      type: Schema.Types.ObjectId,
      ref: "Contract",
      index: true,
    },
    contractNumber: {
      type: String,
      trim: true,
    },
    items: {
      type: [GatePassItemSchema],
      required: [true, "At least one item is required"],
      validate: {
        validator: function(items: IGatePassItem[]) {
          return items && items.length > 0
        },
        message: "Gate pass must have at least one item",
      },
    },
    vehicleNo: {
      type: String,
      trim: true,
    },
    driverName: {
      type: String,
      trim: true,
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
    },
    approvedBy: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Approved", "Completed", "Rejected"],
      default: "Draft",
      index: true,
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
GatePassSchema.index({ gatePassId: "text" })
GatePassSchema.index({ userId: 1, status: 1 })
GatePassSchema.index({ userId: 1, date: -1 })
GatePassSchema.index({ clientId: 1, type: 1 })
GatePassSchema.index({ contractId: 1 })
GatePassSchema.index({ type: 1, date: -1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.GatePass
}

const GatePass: Model<IGatePass> = mongoose.models.GatePass || mongoose.model<IGatePass>("GatePass", GatePassSchema)

export default GatePass

