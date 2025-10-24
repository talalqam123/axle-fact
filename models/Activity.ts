import mongoose, { Schema, Document, Model } from "mongoose"

export interface IActivity extends Document {
  _id: string
  action: string
  client: string
  type: "client" | "invoice" | "payment" | "system" | "user" | "item" | "contract" | "gatepass"
  userId: mongoose.Types.ObjectId
  metadata?: Record<string, any>
  createdAt: Date
}

const ActivitySchema = new Schema<IActivity>(
  {
    action: {
      type: String,
      required: [true, "Action is required"],
      trim: true,
    },
    client: {
      type: String,
      required: [true, "Client/source is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["client", "invoice", "payment", "system", "user", "item", "contract", "gatepass"],
      required: [true, "Type is required"],
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
)

// Index for efficient recent activity queries
ActivitySchema.index({ userId: 1, createdAt: -1 })
ActivitySchema.index({ type: 1, createdAt: -1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Activity
}

const Activity: Model<IActivity> = mongoose.models.Activity || mongoose.model<IActivity>("Activity", ActivitySchema)

export default Activity
