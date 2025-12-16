import mongoose, { Schema, Document, Model } from "mongoose"

export interface IRecipeRawMaterial {
  rawMaterialId: mongoose.Types.ObjectId
  rawMaterialName: string
}

export interface IItemRecipe extends Document {
  _id: string
  itemId: mongoose.Types.ObjectId
  itemName: string
  rawMaterials: IRecipeRawMaterial[]
  notes?: string
  status: "Active" | "Inactive"
  userId: mongoose.Types.ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

const RecipeRawMaterialSchema = new Schema<IRecipeRawMaterial>({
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
}, { _id: false })

const ItemRecipeSchema = new Schema<IItemRecipe>(
  {
    itemId: {
      type: Schema.Types.ObjectId,
      ref: "Item",
      required: [true, "Item is required"],
      index: true,
    },
    itemName: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
      index: true,
    },
    rawMaterials: {
      type: [RecipeRawMaterialSchema],
      required: [true, "At least one raw material is required"],
      validate: {
        validator: function(rawMaterials: IRecipeRawMaterial[]) {
          return rawMaterials && rawMaterials.length > 0
        },
        message: "Recipe must have at least one raw material",
      },
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true,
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
ItemRecipeSchema.index({ itemName: "text", notes: "text" })
ItemRecipeSchema.index({ userId: 1, status: 1 })
ItemRecipeSchema.index({ userId: 1, itemId: 1 })

// Ensure only one active recipe per item per user
ItemRecipeSchema.index({ userId: 1, itemId: 1, status: 1 }, { unique: true })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.ItemRecipe
}

const ItemRecipe: Model<IItemRecipe> = mongoose.models.ItemRecipe || mongoose.model<IItemRecipe>("ItemRecipe", ItemRecipeSchema)

export default ItemRecipe

