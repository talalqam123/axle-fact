"use client"

import { useState, useEffect } from "react"
import { Loader2, Package, AlertTriangle } from "lucide-react"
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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { toast } from "@/components/toast-system"

interface AddProductionModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

interface RawMaterialItem {
  rawMaterialId: string
  rawMaterialName: string
  usedInItems: Array<{
    itemId: string
    itemName: string
    itemQty: number
  }>
  issuedQty: number
  toIssue?: number
}

export function AddProductionModal({ open, onClose, onSuccess }: AddProductionModalProps) {
  const [loading, setLoading] = useState(false)
  const [contracts, setContracts] = useState<any[]>([])
  const [contractsLoading, setContractsLoading] = useState(false)
  
  // Form state
  const [process, setProcess] = useState<"forging" | "cutting" | "lap" | "rang" | "">("")
  const [voucherId, setVoucherId] = useState("")
  const [contractId, setContractId] = useState("")
  const [contractNumber, setContractNumber] = useState("")
  const [rawMaterials, setRawMaterials] = useState<RawMaterialItem[]>([])
  const [itemsWithoutRecipes, setItemsWithoutRecipes] = useState<any[]>([])
  const [remarks, setRemarks] = useState("")

  // Fetch contracts
  const fetchContracts = async () => {
    try {
      setContractsLoading(true)
      const response = await fetch("/api/contracts?status=Active&limit=100")
      const data = await response.json()

      if (data.success) {
        setContracts(data.data)
      } else {
        toast.error("Error", "Failed to load contracts")
      }
    } catch (error) {
      console.error("Error fetching contracts:", error)
      toast.error("Error", "Failed to load contracts")
    } finally {
      setContractsLoading(false)
    }
  }

  // Generate voucher ID when process changes
  const generateVoucherId = async (selectedProcess: string) => {
    if (!selectedProcess) return

    try {
      const response = await fetch(`/api/production/voucher?process=${selectedProcess}`)
      const data = await response.json()

      if (data.success) {
        setVoucherId(data.data.voucherId)
      } else {
        toast.error("Error", "Failed to generate voucher ID")
      }
    } catch (error) {
      console.error("Error generating voucher ID:", error)
      toast.error("Error", "Failed to generate voucher ID")
    }
  }

  // Fetch raw materials from contract items' recipes
  const fetchContractRawMaterials = async (selectedContractId: string) => {
    if (!selectedContractId || !process) return

    try {
      const response = await fetch(`/api/production/contract-items?contractId=${selectedContractId}&process=${process}`)
      const data = await response.json()

      if (data.success) {
        const rawMaterialsWithToIssue = data.data.rawMaterials.map((rm: RawMaterialItem) => ({
          ...rm,
          toIssue: 0,
        }))
        setRawMaterials(rawMaterialsWithToIssue)
        setItemsWithoutRecipes(data.data.itemsWithoutRecipes || [])
      } else {
        toast.error("Error", "Failed to load raw materials")
      }
    } catch (error) {
      console.error("Error fetching raw materials:", error)
      toast.error("Error", "Failed to load raw materials")
    }
  }

  // Update raw material quantity to issue
  const updateRawMaterialQuantity = (rawMaterialId: string, quantity: number) => {
    setRawMaterials(prevMaterials =>
      prevMaterials.map(rm =>
        rm.rawMaterialId === rawMaterialId ? { ...rm, toIssue: quantity } : rm
      )
    )
  }

  // Handle process change
  const handleProcessChange = (value: string) => {
    setProcess(value as any)
    setVoucherId("")
    setContractId("")
    setContractNumber("")
    setRawMaterials([])
    setItemsWithoutRecipes([])
    generateVoucherId(value)
  }

  // Handle contract change
  const handleContractChange = (value: string) => {
    const selectedContract = contracts.find(c => c._id === value)
    if (selectedContract) {
      setContractId(value)
      setContractNumber(selectedContract.contractId)
      fetchContractRawMaterials(value)
    }
  }

  // Submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!process || !contractId || rawMaterials.length === 0) {
      toast.error("Error", "Please fill in all required fields")
      return
    }

    // Filter raw materials with quantity to issue
    const rawMaterialsToSubmit = rawMaterials
      .filter(rm => rm.toIssue && rm.toIssue > 0)
      .map(rm => ({
        rawMaterialId: rm.rawMaterialId,
        rawMaterialName: rm.rawMaterialName,
        issuedQty: rm.toIssue,
        unit: "", // Unit can be added later if needed
      }))

    if (rawMaterialsToSubmit.length === 0) {
      toast.error("Error", "Please enter quantities to issue for at least one raw material")
      return
    }

    try {
      setLoading(true)
      const response = await fetch("/api/production", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          process,
          contractId,
          rawMaterials: rawMaterialsToSubmit,
          remarks,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Success", `Production node ${data.data.voucherId} created successfully`)
        onSuccess()
        resetForm()
      } else {
        toast.error("Error", data.error || "Failed to create production node")
      }
    } catch (error) {
      console.error("Error creating production node:", error)
      toast.error("Error", "Failed to create production node")
    } finally {
      setLoading(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setProcess("")
    setVoucherId("")
    setContractId("")
    setContractNumber("")
    setRawMaterials([])
    setItemsWithoutRecipes([])
    setRemarks("")
  }

  // Load contracts on mount
  useEffect(() => {
    if (open) {
      fetchContracts()
    } else {
      resetForm()
    }
  }, [open])

  // Get process label
  const getProcessLabel = (processType: string) => {
    const labels: Record<string, string> = {
      forging: "Forging",
      cutting: "Cutting",
      lap: "Lap",
      rang: "Rang",
    }
    return labels[processType] || processType
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" />
            New Production Node
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Process and Voucher */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="process" className="text-purple-200">
                Production Process *
              </Label>
              <Select value={process} onValueChange={handleProcessChange}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white">
                  <SelectValue placeholder="Select process" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="forging" className="text-white">Forging (FOR)</SelectItem>
                  <SelectItem value="cutting" className="text-white">Cutting (CUT)</SelectItem>
                  <SelectItem value="lap" className="text-white">Lap (LAP)</SelectItem>
                  <SelectItem value="rang" className="text-white">Rang (RNG)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="voucherId" className="text-purple-200">
                Voucher ID (Auto-generated)
              </Label>
              <Input
                id="voucherId"
                value={voucherId}
                readOnly
                className="bg-white/5 border-white/20 text-white"
                placeholder="Select process to generate"
              />
            </div>
          </div>

          {/* Contract Selection */}
          <div className="space-y-2">
            <Label htmlFor="contract" className="text-purple-200">
              Contract *
            </Label>
            <Select 
              value={contractId} 
              onValueChange={handleContractChange}
              disabled={!process || contractsLoading}
            >
              <SelectTrigger className="bg-white/5 border-white/20 text-white">
                <SelectValue placeholder={contractsLoading ? "Loading contracts..." : "Select contract"} />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                {contracts.map(contract => (
                  <SelectItem key={contract._id} value={contract._id} className="text-white">
                    {contract.contractId} - {contract.clientName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Warning if items without recipes */}
          {itemsWithoutRecipes.length > 0 && (
            <Alert className="bg-yellow-500/10 border-yellow-500/50">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-200">
                <strong>Warning:</strong> The following contract items don't have recipes defined:
                <ul className="list-disc list-inside mt-2">
                  {itemsWithoutRecipes.map((item: any) => (
                    <li key={item.itemId}>{item.itemName}</li>
                  ))}
                </ul>
                Please create recipes for these items in Item Recipe Management.
              </AlertDescription>
            </Alert>
          )}

          {/* Raw Materials Table */}
          {rawMaterials.length > 0 && (
            <div className="space-y-2">
              <Label className="text-purple-200">
                Raw Materials from Item Recipes (Process: {getProcessLabel(process)})
              </Label>
              <div className="border border-white/20 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/20 hover:bg-white/5 bg-white/5">
                      <TableHead className="text-purple-200">Raw Material</TableHead>
                      <TableHead className="text-purple-200">Used In Items</TableHead>
                      <TableHead className="text-purple-200">Already Issued</TableHead>
                      <TableHead className="text-purple-200">Remaining Quantity</TableHead>
                      <TableHead className="text-purple-200">Qty to Issue *</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rawMaterials.map(rm => (
                      <TableRow key={rm.rawMaterialId} className="border-white/20 hover:bg-white/5">
                        <TableCell className="text-white font-medium">
                          {rm.rawMaterialName}
                        </TableCell>
                        <TableCell className="text-purple-200">
                          <div className="space-y-1">
                            {rm.usedInItems.map((item, idx) => (
                              <div key={idx} className="text-sm">
                                • {item.itemName}
                              </div>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-purple-200">{rm.issuedQty || 0}</TableCell>
                        <TableCell className="text-purple-200">-</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={rm.toIssue || ""}
                            onChange={(e) => updateRawMaterialQuantity(rm.rawMaterialId, parseFloat(e.target.value) || 0)}
                            className="bg-white/5 border-white/20 text-white w-32"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-sm text-purple-300">
                * Enter the quantity to issue for each raw material. These materials are required based on the item recipes.
              </p>
            </div>
          )}

          {/* Remarks */}
          <div className="space-y-2">
            <Label htmlFor="remarks" className="text-purple-200">
              Remarks
            </Label>
            <Input
              id="remarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="bg-white/5 border-white/20 text-white"
              placeholder="Optional remarks..."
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
              disabled={loading || !process || !contractId || rawMaterials.length === 0}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Production Node"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
