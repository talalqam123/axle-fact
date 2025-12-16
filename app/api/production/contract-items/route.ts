import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Contract from "@/models/Contract"
import ItemRecipe from "@/models/ItemRecipe"
import ProductionNode from "@/models/ProductionNode"
import mongoose from "mongoose"

// GET - Fetch raw materials from contract items' recipes with issued quantities per process
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const contractId = searchParams.get("contractId")
    const process = searchParams.get("process") as "forging" | "cutting" | "lap" | "rang" | null

    if (!contractId) {
      return NextResponse.json(
        { success: false, error: "Contract ID is required" },
        { status: 400 }
      )
    }

    if (!process || !["forging", "cutting", "lap", "rang"].includes(process)) {
      return NextResponse.json(
        { success: false, error: "Invalid process. Must be one of: forging, cutting, lap, rang" },
        { status: 400 }
      )
    }

    // Fetch the contract
    const contract = await Contract.findOne({
      _id: new mongoose.Types.ObjectId(contractId),
      userId: session.user.id,
    }).lean()

    if (!contract) {
      return NextResponse.json(
        { success: false, error: "Contract not found" },
        { status: 404 }
      )
    }

    // Get all item IDs from the contract
    const contractItemIds = contract.items.map(item => item.itemId)

    // Fetch recipes for all contract items
    const recipes = await ItemRecipe.find({
      itemId: { $in: contractItemIds },
      status: "Active",
      userId: session.user.id,
    }).lean()

    // Build a map of raw materials with their contract item info
    const rawMaterialsMap: Record<string, any> = {}
    
    recipes.forEach(recipe => {
      // Find the contract item for this recipe
      const contractItem = contract.items.find(
        ci => ci.itemId.toString() === recipe.itemId.toString()
      )

      if (contractItem) {
        // Add each raw material from the recipe
        recipe.rawMaterials.forEach(rm => {
          const rmIdStr = rm.rawMaterialId.toString()
          
          if (!rawMaterialsMap[rmIdStr]) {
            rawMaterialsMap[rmIdStr] = {
              rawMaterialId: rm.rawMaterialId,
              rawMaterialName: rm.rawMaterialName,
              usedInItems: [],
            }
          }

          // Track which contract items use this raw material
          rawMaterialsMap[rmIdStr].usedInItems.push({
            itemId: contractItem.itemId,
            itemName: contractItem.itemName,
            itemQty: contractItem.quantity,
          })
        })
      }
    })

    // Fetch all production nodes for this contract and process
    const productionNodes = await ProductionNode.find({
      contractId: new mongoose.Types.ObjectId(contractId),
      process,
      userId: session.user.id,
    }).lean()

    // Calculate issued quantities per raw material
    const issuedQuantities: Record<string, number> = {}
    
    productionNodes.forEach(node => {
      node.rawMaterials.forEach(rm => {
        const rmIdStr = rm.rawMaterialId.toString()
        issuedQuantities[rmIdStr] = (issuedQuantities[rmIdStr] || 0) + rm.issuedQty
      })
    })

    // Build the result array
    const rawMaterialsArray = Object.values(rawMaterialsMap).map((rm: any) => {
      const issuedQty = issuedQuantities[rm.rawMaterialId.toString()] || 0

      return {
        rawMaterialId: rm.rawMaterialId,
        rawMaterialName: rm.rawMaterialName,
        usedInItems: rm.usedInItems,
        issuedQty,
      }
    })

    // Check if any contract items don't have recipes
    const itemsWithoutRecipes = contract.items.filter(item => {
      return !recipes.some(recipe => recipe.itemId.toString() === item.itemId.toString())
    })

    return NextResponse.json({
      success: true,
      data: {
        contractId: contract._id,
        contractNumber: contract.contractId,
        rawMaterials: rawMaterialsArray,
        itemsWithoutRecipes: itemsWithoutRecipes.map(item => ({
          itemId: item.itemId,
          itemName: item.itemName,
        })),
      },
    })
  } catch (error) {
    console.error("Error fetching contract raw materials:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
