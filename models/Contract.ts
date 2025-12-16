import mongoose, { Schema, Document, Model } from "mongoose"

export interface IContractItem {
  itemId: mongoose.Types.ObjectId
  itemName: string
  quantity: number
  rate: number
  unit: string
  deliveredQty: number
  remainingQty: number
}

export interface IContract extends Document {
  _id: string
  contractId: string
  clientId: mongoose.Types.ObjectId
  clientName: string
  startDate: Date
  endDate?: Date
  paymentTerms: string
  status: "Draft" | "Active" | "Completed" | "Closed"
  items: IContractItem[]
  totalAmount: number
  remarks?: string
  userId: mongoose.Types.ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

const ContractItemSchema = new Schema<IContractItem>({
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
    min: [0, "Quantity cannot be negative"],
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
  deliveredQty: {
    type: Number,
    default: 0,
    min: [0, "Delivered quantity cannot be negative"],
  },
  remainingQty: {
    type: Number,
    required: true,
    min: [0, "Remaining quantity cannot be negative"],
  },
}, { _id: false })

const ContractSchema = new Schema<IContract>(
  {
    contractId: {
      type: String,
      required: [true, "Contract ID is required"],
      unique: true,
      trim: true,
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
    startDate: {
      type: Date,
      required: [true, "Start date is required"],
      index: true,
    },
    endDate: {
      type: Date,
      index: true,
    },
    paymentTerms: {
      type: String,
      required: [true, "Payment terms are required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Draft", "Active", "Completed", "Closed"],
      default: "Draft",
      index: true,
    },
    items: {
      type: [ContractItemSchema],
      required: [true, "At least one item is required"],
      validate: {
        validator: function(items: IContractItem[]) {
          return items && items.length > 0
        },
        message: "Contract must have at least one item",
      },
    },
    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount cannot be negative"],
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
ContractSchema.index({ contractId: "text" })
ContractSchema.index({ userId: 1, status: 1 })
ContractSchema.index({ userId: 1, startDate: -1 })
ContractSchema.index({ clientId: 1, status: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Contract
}

const Contract: Model<IContract> = mongoose.models.Contract || mongoose.model<IContract>("Contract", ContractSchema)

export default Contract






