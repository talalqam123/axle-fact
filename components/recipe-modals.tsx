"use client"

import { useState, useEffect } from "react"
import { Loader2, Plus, Trash2, Package, ShoppingBag } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/toast-system"

// Add Recipe Modal
interface AddRecipeModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

interface RawMaterialInput {
  rawMaterialId: string
  rawMaterialName: string
}

export function AddRecipeModal({ open, onClose, onSuccess }: AddRecipeModalProps) {
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<any[]>([])
  const [rawMaterials, setRawMaterials] = useState<any[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)
  const [rawMaterialsLoading, setRawMaterialsLoading] = useState(false)
  
  // Form state
  const [itemId, setItemId] = useState("")
  const [itemName, setItemName] = useState("")
  const [rawMaterialInputs, setRawMaterialInputs] = useState<RawMaterialInput[]>([])
  const [notes, setNotes] = useState("")

  // Fetch items (finished products)
  const fetchItems = async () => {
    try {
      setItemsLoading(true)
      const response = await fetch("/api/items?status=Active&limit=200")
      const data = await response.json()

      if (data.success) {
        setItems(data.data)
      } else {
        toast.error("Error", "Failed to load items")
      }
    } catch (error) {
      console.error("Error fetching items:", error)
      toast.error("Error", "Failed to load items")
    } finally {
      setItemsLoading(false)
    }
  }

  // Fetch raw materials
  const fetchRawMaterials = async () => {
    try {
      setRawMaterialsLoading(true)
      const response = await fetch("/api/raw-materials?status=Active&limit=200")
      const data = await response.json()

      if (data.success) {
        setRawMaterials(data.data)
      } else {
        toast.error("Error", "Failed to load raw materials")
      }
    } catch (error) {
      console.error("Error fetching raw materials:", error)
      toast.error("Error", "Failed to load raw materials")
    } finally {
      setRawMaterialsLoading(false)
    }
  }

  // Handle item selection
  const handleItemChange = (value: string) => {
    const selectedItem = items.find(i => i._id === value)
    if (selectedItem) {
      setItemId(value)
      setItemName(selectedItem.name)
    }
  }

  // Add raw material row
  const addRawMaterial = () => {
    setRawMaterialInputs([
      ...rawMaterialInputs,
      { rawMaterialId: "", rawMaterialName: "" }
    ])
  }

  // Remove raw material row
  const removeRawMaterial = (index: number) => {
    setRawMaterialInputs(rawMaterialInputs.filter((_, i) => i !== index))
  }

  // Update raw material
  const updateRawMaterial = (index: number, value: string) => {
    const updated = [...rawMaterialInputs]
    const selectedRM = rawMaterials.find(rm => rm._id === value)
    if (selectedRM) {
      updated[index] = {
        rawMaterialId: value,
        rawMaterialName: selectedRM.name,
      }
      setRawMaterialInputs(updated)
    }
  }

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!itemId || rawMaterialInputs.length === 0) {
      toast.error("Error", "Please select an item and add at least one raw material")
      return
    }

    // Validate raw materials
    const invalidRMs = rawMaterialInputs.filter(rm => !rm.rawMaterialId)

    if (invalidRMs.length > 0) {
      toast.error("Error", "Please select all raw materials")
      return
    }

    try {
      setLoading(true)
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itemId,
          itemName,
          rawMaterials: rawMaterialInputs,
          notes,
          status: "Active",
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Success", `Recipe for ${itemName} created successfully`)
        onSuccess()
        resetForm()
      } else {
        toast.error("Error", data.error || "Failed to create recipe")
      }
    } catch (error) {
      console.error("Error creating recipe:", error)
      toast.error("Error", "Failed to create recipe")
    } finally {
      setLoading(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setItemId("")
    setItemName("")
    setRawMaterialInputs([])
    setNotes("")
  }

  // Load data on mount
  useEffect(() => {
    if (open) {
      fetchItems()
      fetchRawMaterials()
    } else {
      resetForm()
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" />
            New Item Recipe
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Item Selection */}
          <div className="space-y-2">
            <Label htmlFor="item" className="text-purple-200">
              Finished Product (Item) *
            </Label>
            <Select value={itemId} onValueChange={handleItemChange}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder={itemsLoading ? "Loading items..." : "Select item"} />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                {items.map(item => (
                  <SelectItem key={item._id} value={item._id} className="text-white">
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Raw Materials */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-purple-200">Raw Materials Required *</Label>
              <Button
                type="button"
                size="sm"
                onClick={addRawMaterial}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Material
              </Button>
            </div>

            {rawMaterialInputs.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/20 rounded-lg">
                <ShoppingBag className="h-12 w-12 text-purple-300 mx-auto mb-2" />
                <p className="text-purple-200">No raw materials added yet</p>
                <p className="text-sm text-purple-300">Click "Add Material" to get started</p>
              </div>
            ) : (
              <div className="border border-white/20 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5 bg-white/5">
                      <TableHead className="text-purple-200">Raw Material *</TableHead>
                      <TableHead className="text-purple-200 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rawMaterialInputs.map((rm, index) => (
                      <TableRow key={index} className="border-white/20 hover:bg-white/5">
                        <TableCell>
                          <Select
                            value={rm.rawMaterialId}
                            onValueChange={(value) => updateRawMaterial(index, value)}
                          >
                            <SelectTrigger className="bg-white/5 border-white/20 text-white">
                              <SelectValue placeholder="Select raw material" />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-800 border-white/20">
                              {rawMaterials.map(rawMat => (
                                <SelectItem key={rawMat._id} value={rawMat._id} className="text-white">
                                  {rawMat.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRawMaterial(index)}
                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-purple-200">
              Notes (Optional)
            </Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              placeholder="Additional notes about this recipe..."
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-white/20 text-white hover:bg-white/10"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              disabled={loading || !itemId || rawMaterialInputs.length === 0}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Recipe"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Edit Recipe Modal
interface EditRecipeModalProps {
  open: boolean
  onClose: () => void
  recipe: any
  onSuccess: () => void
}

export function EditRecipeModal({ open, onClose, recipe, onSuccess }: EditRecipeModalProps) {
  const [loading, setLoading] = useState(false)
  const [rawMaterials, setRawMaterials] = useState<any[]>([])
  const [rawMaterialsLoading, setRawMaterialsLoading] = useState(false)
  
  // Form state
  const [rawMaterialInputs, setRawMaterialInputs] = useState<RawMaterialInput[]>(recipe?.rawMaterials || [])
  const [notes, setNotes] = useState(recipe?.notes || "")
  const [status, setStatus] = useState(recipe?.status || "Active")

  // Fetch raw materials
  const fetchRawMaterials = async () => {
    try {
      setRawMaterialsLoading(true)
      const response = await fetch("/api/raw-materials?status=Active&limit=200")
      const data = await response.json()

      if (data.success) {
        setRawMaterials(data.data)
      }
    } catch (error) {
      console.error("Error fetching raw materials:", error)
    } finally {
      setRawMaterialsLoading(false)
    }
  }

  // Add raw material row
  const addRawMaterial = () => {
    setRawMaterialInputs([
      ...rawMaterialInputs,
      { rawMaterialId: "", rawMaterialName: "" }
    ])
  }

  // Remove raw material row
  const removeRawMaterial = (index: number) => {
    setRawMaterialInputs(rawMaterialInputs.filter((_, i) => i !== index))
  }

  // Update raw material
  const updateRawMaterial = (index: number, value: string) => {
    const updated = [...rawMaterialInputs]
    const selectedRM = rawMaterials.find(rm => rm._id === value)
    if (selectedRM) {
      updated[index] = {
        rawMaterialId: value,
        rawMaterialName: selectedRM.name,
      }
      setRawMaterialInputs(updated)
    }
  }

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (rawMaterialInputs.length === 0) {
      toast.error("Error", "Please add at least one raw material")
      return
    }

    // Validate raw materials
    const invalidRMs = rawMaterialInputs.filter(rm => !rm.rawMaterialId)

    if (invalidRMs.length > 0) {
      toast.error("Error", "Please select all raw materials")
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/recipes/${recipe._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rawMaterials: rawMaterialInputs,
          notes,
          status,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Success", `Recipe updated successfully`)
        onSuccess()
      } else {
        toast.error("Error", data.error || "Failed to update recipe")
      }
    } catch (error) {
      console.error("Error updating recipe:", error)
      toast.error("Error", "Failed to update recipe")
    } finally {
      setLoading(false)
    }
  }

  // Load data on mount
  useEffect(() => {
    if (open && recipe) {
      fetchRawMaterials()
      setRawMaterialInputs(recipe.rawMaterials)
      setNotes(recipe.notes || "")
      setStatus(recipe.status)
    }
  }, [open, recipe])

  if (!recipe) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" />
            Edit Recipe: {recipe.itemName}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status" className="text-purple-200">
              Status *
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="Active" className="text-white">Active</SelectItem>
                <SelectItem value="Inactive" className="text-white">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Raw Materials */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-purple-200">Raw Materials Required *</Label>
              <Button
                type="button"
                size="sm"
                onClick={addRawMaterial}
                className="bg-cyan-600 hover:bg-cyan-700"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Material
              </Button>
            </div>

            <div className="border border-white/20 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/20 hover:bg-white/5 bg-white/5">
                    <TableHead className="text-purple-200">Raw Material *</TableHead>
                    <TableHead className="text-purple-200 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rawMaterialInputs.map((rm, index) => (
                    <TableRow key={index} className="border-white/20 hover:bg-white/5">
                      <TableCell>
                        <Select
                          value={rm.rawMaterialId.toString()}
                          onValueChange={(value) => updateRawMaterial(index, value)}
                        >
                          <SelectTrigger className="bg-white/5 border-white/20 text-white">
                            <SelectValue placeholder="Select raw material" />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-white/20">
                            {rawMaterials.map(rawMat => (
                              <SelectItem key={rawMat._id} value={rawMat._id} className="text-white">
                                {rawMat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRawMaterial(index)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="text-purple-200">
              Notes
            </Label>
            <Input
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              placeholder="Additional notes..."
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-white/20 text-white hover:bg-white/10"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              disabled={loading || rawMaterialInputs.length === 0}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Recipe"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// View Recipe Modal
interface ViewRecipeModalProps {
  open: boolean
  onClose: () => void
  recipe: any
}

export function ViewRecipeModal({ open, onClose, recipe }: ViewRecipeModalProps) {
  if (!recipe) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" />
            Recipe Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Item Info */}
          <div>
            <Label className="text-purple-200">Finished Product</Label>
            <p className="text-white font-medium mt-1">{recipe.itemName}</p>
          </div>

          {/* Status */}
          <div>
            <Label className="text-purple-200">Status</Label>
            <div className="mt-1">
              <Badge
                className={
                  recipe.status === "Active"
                    ? "bg-green-500 text-white"
                    : "bg-red-500 text-white"
                }
              >
                {recipe.status}
              </Badge>
            </div>
          </div>

          {/* Raw Materials */}
          <div>
            <Label className="text-purple-200">Raw Materials Required</Label>
            <div className="border border-white/20 rounded-lg overflow-hidden mt-2">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/20 hover:bg-white/5 bg-white/5">
                    <TableHead className="text-purple-200">Material Name</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recipe.rawMaterials.map((rm: any, index: number) => (
                    <TableRow key={index} className="border-white/20 hover:bg-white/5">
                      <TableCell className="text-white">{rm.rawMaterialName}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Notes */}
          {recipe.notes && (
            <div>
              <Label className="text-purple-200">Notes</Label>
              <p className="text-white mt-1">{recipe.notes}</p>
            </div>
          )}

          {/* Meta Info */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/20">
            <div>
              <Label className="text-purple-200">Created By</Label>
              <p className="text-white mt-1">{recipe.createdBy}</p>
            </div>
            <div>
              <Label className="text-purple-200">Created At</Label>
              <p className="text-white mt-1">
                {new Date(recipe.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Close Button */}
          <div className="flex justify-end">
            <Button
              onClick={onClose}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
