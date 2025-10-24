import mongoose, { Schema, Document, Model } from "mongoose"

export interface IClient extends Document {
  _id: string
  name: string
  email: string
  phone: string
  category: "Enterprise" | "SMB" | "Startup"
  type: string
  status: "Active" | "Pending" | "Inactive"
  revenue: number
  location: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const ClientSchema = new Schema<IClient>(
  {
    name: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
      index: true,
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: ["Enterprise", "SMB", "Startup"],
      required: [true, "Category is required"],
      index: true,
    },
    type: {
      type: String,
      required: [true, "Type is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Pending", "Inactive"],
      default: "Active",
      index: true,
    },
    revenue: {
      type: Number,
      default: 0,
      min: [0, "Revenue cannot be negative"],
    },
    location: {
      type: String,
      required: [true, "Location is required"],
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
ClientSchema.index({ name: "text", email: "text", type: "text" })
ClientSchema.index({ userId: 1, status: 1 })
ClientSchema.index({ userId: 1, category: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Client
}

const Client: Model<IClient> = mongoose.models.Client || mongoose.model<IClient>("Client", ClientSchema)

export default Client
