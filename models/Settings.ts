import mongoose, { Schema, Document, Model } from "mongoose"

export interface ISettings extends Document {
  _id: string
  userId: mongoose.Types.ObjectId
  theme: "light" | "dark" | "system"
  accentColor: string
  notifications: boolean
  autoSave: boolean
  twoFactor: boolean
  language: string
  timezone: string
  dateFormat: string
  createdAt: Date
  updatedAt: Date
}

const SettingsSchema = new Schema<ISettings>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    theme: {
      type: String,
      enum: ["light", "dark", "system"],
      default: "dark",
    },
    accentColor: {
      type: String,
      default: "from-purple-500 to-pink-500",
    },
    notifications: {
      type: Boolean,
      default: true,
    },
    autoSave: {
      type: Boolean,
      default: true,
    },
    twoFactor: {
      type: Boolean,
      default: false,
    },
    language: {
      type: String,
      default: "en",
    },
    timezone: {
      type: String,
      default: "UTC",
    },
    dateFormat: {
      type: String,
      default: "MM/DD/YYYY",
    },
  },
  {
    timestamps: true,
  },
)

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Settings
}

const Settings: Model<ISettings> = mongoose.models.Settings || mongoose.model<ISettings>("Settings", SettingsSchema)

export default Settings
