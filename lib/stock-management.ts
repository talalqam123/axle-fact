import mongoose from "mongoose"
import Item from "@/models/Item"
import RawMaterial from "@/models/RawMaterial"
import Inventory from "@/models/Inventory"
import GatePass from "@/models/GatePass"
import Contract from "@/models/Contract"

/**
 * Stock Management Service
 * Handles all stock-related operations with proper validation and transaction safety
 */

export interface StockValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

/**
 * Validate stock availability before Gate Pass Out approval
 * Supports both Items (finished products) and Raw Materials
 */
export async function validateStockAvailability(
  items: Array<{ 
    itemType: "item" | "rawMaterial"
    itemId: mongoose.Types.ObjectId
    quantity: number
    itemName: string
  }>,
  session: mongoose.ClientSession
): Promise<StockValidationResult> {
  const errors: string[] = []
  const warnings: string[] = []

  for (const item of items) {
    // Get the correct model based on itemType
    let itemDoc: any = null
    
    if (item.itemType === "item") {
      itemDoc = await Item.findById(item.itemId).session(session)
    } else if (item.itemType === "rawMaterial") {
      itemDoc = await RawMaterial.findById(item.itemId).session(session)
    }
    
    if (!itemDoc) {
      errors.push(`Item "${item.itemName}" (${item.itemType}) not found`)
      continue
    }

    const currentStock = itemDoc.stockQuantity || 0
    const requestedQty = item.quantity

    if (currentStock < requestedQty) {
      errors.push(
        `Insufficient stock for "${item.itemName}". Available: ${currentStock} ${itemDoc.unit}, Requested: ${requestedQty} ${itemDoc.unit}`
      )
    }

    // Check reorder level warnings
    const newStock = currentStock - requestedQty
    if (newStock <= itemDoc.minStockLevel && newStock > 0) {
      warnings.push(
        `Stock for "${item.itemName}" will be at critical level (${newStock} ${itemDoc.unit}) after this transaction`
      )
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

/**
 * Process stock update for Gate Pass approval
 * Handles both IN and OUT operations with proper validation
 */
export async function processStockUpdate(
  gatePass: any,
  userId: string,
  session: mongoose.ClientSession
): Promise<void> {
  // Check if stock has already been processed for this gate pass
  if (gatePass.stockProcessed) {
    throw new Error(`Stock has already been processed for gate pass ${gatePass.gatePassId}`)
  }

  // For OUT type, validate stock availability first
  if (gatePass.type === "OUT") {
    const validation = await validateStockAvailability(
      gatePass.items.map((item: any) => ({
        itemType: item.itemType || "item", // Default to "item" for backward compatibility
        itemId: item.itemId,
        quantity: item.quantity,
        itemName: item.itemName,
      })),
      session
    )

    if (!validation.valid) {
      throw new Error(`Stock validation failed: ${validation.errors.join(", ")}`)
    }
  }

  // Process each item
  for (const item of gatePass.items) {
    const itemType = item.itemType || "item" // Default to "item" for backward compatibility
    
    // Get the correct model based on itemType
    let itemDoc: any = null
    
    if (itemType === "item") {
      itemDoc = await Item.findById(item.itemId).session(session)
    } else if (itemType === "rawMaterial") {
      itemDoc = await RawMaterial.findById(item.itemId).session(session)
    }
    
    if (!itemDoc) {
      throw new Error(`Item "${item.itemName}" (${itemType}) not found`)
    }

    // Calculate new balance
    const currentStock = itemDoc.stockQuantity || 0
    let newBalance: number

    if (gatePass.type === "IN") {
      newBalance = currentStock + item.quantity
    } else {
      // OUT - already validated above, but double-check
      newBalance = currentStock - item.quantity
      if (newBalance < 0) {
        throw new Error(
          `Insufficient stock for "${item.itemName}". Available: ${currentStock} ${itemDoc.unit}, Requested: ${item.quantity} ${itemDoc.unit}`
        )
      }
    }

    // Create inventory transaction record
    await Inventory.create(
      [
        {
          itemId: item.itemId,
          transactionType: gatePass.type,
          quantity: item.quantity,
          balance: newBalance,
          reference: gatePass.gatePassId,
          referenceType: "gatepass",
          remarks: `${gatePass.type} - ${gatePass.clientName} - ${gatePass.purpose}`,
          date: gatePass.date,
          userId,
        },
      ],
      { session }
    )

    // Update item stock quantity atomically (based on itemType)
    if (itemType === "item") {
      await Item.findByIdAndUpdate(
        item.itemId,
        { $set: { stockQuantity: newBalance } },
        { session }
      )
    } else if (itemType === "rawMaterial") {
      await RawMaterial.findByIdAndUpdate(
        item.itemId,
        { $set: { stockQuantity: newBalance } },
        { session }
      )
    }
  }

  // Mark gate pass as stock processed
  await GatePass.findByIdAndUpdate(
    gatePass._id,
    { $set: { stockProcessed: true } },
    { session }
  )
}

/**
 * Reverse stock update when Gate Pass status changes from Approved to Draft/Rejected
 */
export async function reverseStockUpdate(
  gatePass: any,
  userId: string,
  session: mongoose.ClientSession
): Promise<void> {
  // Only reverse if stock was previously processed
  if (!gatePass.stockProcessed) {
    return // Nothing to reverse
  }

  // Track if we need to update contract
  let contractNeedsUpdate = false
  let contract: any = null

  // If linked to contract and type was OUT, load contract once
  if (gatePass.contractId && gatePass.type === "OUT") {
    contract = await Contract.findById(gatePass.contractId).session(session)
    contractNeedsUpdate = !!contract
  }

  // Reverse each item transaction
  for (const item of gatePass.items) {
    const itemType = item.itemType || "item" // Default to "item" for backward compatibility
    
    // Get the correct model based on itemType
    let itemDoc: any = null
    
    if (itemType === "item") {
      itemDoc = await Item.findById(item.itemId).session(session)
    } else if (itemType === "rawMaterial") {
      itemDoc = await RawMaterial.findById(item.itemId).session(session)
    }
    
    if (!itemDoc) {
      console.warn(`Item "${item.itemName}" (${itemType}) not found during stock reversal`)
      continue
    }

    const currentStock = itemDoc.stockQuantity || 0
    let newBalance: number

    // Reverse the transaction
    if (gatePass.type === "IN") {
      // Was IN, now reverse (subtract)
      newBalance = currentStock - item.quantity
      if (newBalance < 0) {
        // This shouldn't happen, but handle gracefully
        console.warn(
          `Stock reversal would result in negative stock for "${item.itemName}". Setting to 0.`
        )
        newBalance = 0
      }
    } else {
      // Was OUT, now reverse (add back)
      newBalance = currentStock + item.quantity
    }

    // Create reversal inventory transaction
    await Inventory.create(
      [
        {
          itemId: item.itemId,
          transactionType: gatePass.type === "IN" ? "OUT" : "IN", // Reverse type
          quantity: item.quantity,
          balance: newBalance,
          reference: gatePass.gatePassId,
          referenceType: "gatepass",
          remarks: `REVERSAL: ${gatePass.type} - ${gatePass.clientName} - ${gatePass.purpose}`,
          date: new Date(),
          userId,
        },
      ],
      { session }
    )

    // Update item stock quantity (based on itemType)
    if (itemType === "item") {
      await Item.findByIdAndUpdate(
        item.itemId,
        { $set: { stockQuantity: newBalance } },
        { session }
      )
    } else if (itemType === "rawMaterial") {
      await RawMaterial.findByIdAndUpdate(
        item.itemId,
        { $set: { stockQuantity: newBalance } },
        { session }
      )
    }

    // If linked to contract and type was OUT, reverse delivered quantity
    if (contractNeedsUpdate && contract) {
      const contractItem = contract.items.find(
        (ci: any) => ci.itemId.toString() === item.itemId.toString()
      )

      if (contractItem) {
        contractItem.deliveredQty = Math.max(0, contractItem.deliveredQty - item.quantity)
        contractItem.remainingQty = Math.min(
          contractItem.quantity,
          contractItem.quantity - contractItem.deliveredQty
        )
      }
    }
  }

  // Update contract once after all items are processed
  if (contractNeedsUpdate && contract) {
    // Check if all items are fully delivered
    const allDelivered = contract.items.every(
      (ci: any) => ci.remainingQty === 0
    )

    if (!allDelivered && contract.status === "Completed") {
      contract.status = "Active"
    }

    await contract.save({ session })
  }

  // Mark gate pass as stock not processed
  await GatePass.findByIdAndUpdate(
    gatePass._id,
    { $set: { stockProcessed: false } },
    { session }
  )
}

/**
 * Get current stock level for an item or raw material
 */
export async function getCurrentStock(
  itemId: mongoose.Types.ObjectId,
  itemType: "item" | "rawMaterial" = "item",
  session?: mongoose.ClientSession
): Promise<number> {
  let item: any = null
  
  if (itemType === "item") {
    item = session
      ? await Item.findById(itemId).session(session).lean()
      : await Item.findById(itemId).lean()
  } else if (itemType === "rawMaterial") {
    item = session
      ? await RawMaterial.findById(itemId).session(session).lean()
      : await RawMaterial.findById(itemId).lean()
  }

  return item?.stockQuantity || 0
}

/**
 * Get stock levels for multiple items
 */
export async function getStockLevels(
  itemIds: mongoose.Types.ObjectId[],
  session?: mongoose.ClientSession
): Promise<Map<string, number>> {
  const items = session
    ? await Item.find({ _id: { $in: itemIds } }).session(session).lean()
    : await Item.find({ _id: { $in: itemIds } }).lean()

  const stockMap = new Map<string, number>()
  items.forEach((item: any) => {
    stockMap.set(item._id.toString(), item.stockQuantity || 0)
  })

  return stockMap
}

