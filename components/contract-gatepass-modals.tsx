"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Modal } from "@/components/modal-system"
import { toast } from "@/components/toast-system"
import { useData } from "@/contexts/DataContext"

// Add Contract Modal
export function AddContractModal({ isOpen, onClose }: { isOpen: boolean; onClose: (success?: boolean) => void }) {
  const { clients, items, addContract, refreshContracts, refreshDashboard } = useData()
  const [formData, setFormData] = useState({
    clientId: "",
    clientName: "",
    startDate: "",
    endDate: "",
    paymentTerms: "",
    remarks: "",
    status: "Draft",
  })
  const [contractItems, setContractItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        clientId: "",
        clientName: "",
        startDate: "",
        endDate: "",
        paymentTerms: "",
        remarks: "",
        status: "Draft",
      })
      setContractItems([])
    }
  }, [isOpen])

  const handleAddItem = () => {
    setContractItems([
      ...contractItems,
      { itemId: "", itemName: "", quantity: 0, rate: 0, unit: "" },
    ])
  }

  const handleRemoveItem = (index: number) => {
    setContractItems(contractItems.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: string, value: any) => {
    const updatedItems = [...contractItems]
    updatedItems[index] = { ...updatedItems[index], [field]: value }

    if (field === "itemId") {
      const selectedItem = items.find((item: any) => item._id === value)
      if (selectedItem) {
        updatedItems[index].itemName = selectedItem.name
        updatedItems[index].rate = selectedItem.price
        updatedItems[index].unit = selectedItem.unit || "pieces"
      }
    }

    setContractItems(updatedItems)
  }

  const handleClientChange = (clientId: string) => {
    const selectedClient = clients.find((c: any) => c._id === clientId)
    if (selectedClient) {
      setFormData({ ...formData, clientId, clientName: selectedClient.name })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.clientId || !formData.startDate || !formData.paymentTerms) {
      toast.error("Error", "Please fill in all required fields")
      return
    }

    if (contractItems.length === 0) {
      toast.error("Error", "Please add at least one item")
      return
    }

    for (const item of contractItems) {
      if (!item.itemId || !item.quantity || item.quantity <= 0) {
        toast.error("Error", "All items must have valid item and quantity")
        return
      }
    }

    setLoading(true)

    try {
      const response = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, items: contractItems }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Success", "Contract created successfully!")
        addContract(result.data)
        await Promise.all([refreshContracts(), refreshDashboard()])
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to create contract")
      }
    } catch (error) {
      console.error("Error creating contract:", error)
      toast.error("Error", "Failed to create contract")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Contract">
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
        <div>
          <Label className="text-gray-300">Client *</Label>
          <Select value={formData.clientId} onValueChange={handleClientChange}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue placeholder="Select client" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              {clients.map((client: any) => (
                <SelectItem key={client._id} value={client._id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Start Date *</Label>
            <Input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
            />
          </div>
          <div>
            <Label className="text-gray-300">End Date</Label>
            <Input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
            />
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Payment Terms *</Label>
          <Input
            value={formData.paymentTerms}
            onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="e.g., Net 30 days, Advance payment"
          />
        </div>

        <div>
          <Label className="text-gray-300">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-gray-300">Contract Items *</Label>
            <Button type="button" size="sm" onClick={handleAddItem} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>

          {contractItems.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-4 border border-white/10 rounded-lg">
              No items added. Click "Add Item" to add items to this contract.
            </div>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {contractItems.map((item, index) => (
                <div key={index} className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-gray-400 text-xs">Item</Label>
                        <Select value={item.itemId} onValueChange={(value) => handleItemChange(index, "itemId", value)}>
                          <SelectTrigger className="bg-white/5 border-white/20 text-white text-sm h-8">
                            <SelectValue placeholder="Select item" />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-white/20">
                            {items.filter((i: any) => i.status === "Active").map((i: any) => (
                              <SelectItem key={i._id} value={i._id}>
                                {i.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Quantity</Label>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)}
                          className="bg-white/5 border-white/20 text-white text-sm h-8"
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Rate</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => handleItemChange(index, "rate", parseFloat(e.target.value) || 0)}
                          className="bg-white/5 border-white/20 text-white text-sm h-8"
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-400 text-xs">Unit</Label>
                        <Input
                          value={item.unit || ""}
                          disabled
                          className="bg-white/5 border-white/20 text-gray-400 text-sm h-8"
                          placeholder="Auto-filled from item"
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRemoveItem(index)}
                      className="ml-2 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="text-xs text-gray-400">
                    Total: ${(item.quantity * item.rate).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <Label className="text-gray-300">Remarks</Label>
          <Textarea
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="Additional notes"
            rows={2}
          />
        </div>

        {contractItems.length > 0 && (
          <div className="pt-3 border-t border-white/10">
            <div className="flex justify-between items-center">
              <span className="text-gray-300 font-medium">Total Contract Amount:</span>
              <span className="text-white font-bold text-lg">
                ${contractItems.reduce((sum, item) => sum + item.quantity * item.rate, 0).toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onClose()}
            className="flex-1 border-white/20 text-white hover:bg-white/10 bg-transparent"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Contract"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// Add Gate Pass Modal  
export function AddGatePassModal({ isOpen, onClose }: { isOpen: boolean; onClose: (success?: boolean) => void }) {
  const { clients, items, rawMaterials, contracts, addGatePass, refreshGatePasses, refreshDashboard } = useData()
  const [formData, setFormData] = useState({
    type: "OUT",
    clientId: "",
    clientName: "",
    contractId: "",
    vehicleNo: "",
    driverName: "",
    purpose: "",
    approvedBy: "",
    remarks: "",
    status: "Draft",
  })
  const [gatePassItems, setGatePassItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        type: "OUT",
        clientId: "",
        clientName: "",
        contractId: "",
        vehicleNo: "",
        driverName: "",
        purpose: "",
        approvedBy: "",
        remarks: "",
        status: "Draft",
      })
      setGatePassItems([])
    }
  }, [isOpen])

  const handleAddItem = () => {
    setGatePassItems([
      ...gatePassItems,
      { itemType: "item", itemId: "", itemName: "", category: "", quantity: 0, rate: 0, unit: "" },
    ])
  }

  const handleRemoveItem = (index: number) => {
    setGatePassItems(gatePassItems.filter((_, i) => i !== index))
  }

  const handleItemChange = (index: number, field: string, value: any) => {
    const updatedItems = [...gatePassItems]
    updatedItems[index] = { ...updatedItems[index], [field]: value }

    if (field === "itemType") {
      // Reset item selection when type changes
      updatedItems[index].itemId = ""
      updatedItems[index].itemName = ""
      updatedItems[index].category = ""
      updatedItems[index].rate = 0
      updatedItems[index].unit = ""
    } else if (field === "itemId") {
      const itemType = updatedItems[index].itemType || "item"
      
      if (itemType === "item") {
        const selectedItem = items.find((item: any) => item._id === value)
        if (selectedItem) {
          updatedItems[index].itemName = selectedItem.name
          updatedItems[index].category = selectedItem.category
          updatedItems[index].rate = selectedItem.price
          updatedItems[index].unit = selectedItem.unit || "pieces"
        }
      } else if (itemType === "rawMaterial") {
        const selectedRawMaterial = rawMaterials.find((rm: any) => rm._id === value)
        if (selectedRawMaterial) {
          updatedItems[index].itemName = selectedRawMaterial.name
          updatedItems[index].category = selectedRawMaterial.category
          updatedItems[index].rate = selectedRawMaterial.price
          updatedItems[index].unit = selectedRawMaterial.unit || "pieces"
        }
      }
    }

    setGatePassItems(updatedItems)
  }

  const handleClientChange = (clientId: string) => {
    const selectedClient = clients.find((c: any) => c._id === clientId)
    if (selectedClient) {
      setFormData({ ...formData, clientId, clientName: selectedClient.name })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.clientId || !formData.purpose) {
      toast.error("Error", "Please fill in all required fields")
      return
    }

    if (gatePassItems.length === 0) {
      toast.error("Error", "Please add at least one item")
      return
    }

    for (const item of gatePassItems) {
      if (!item.itemType || !item.itemId || !item.quantity || item.quantity <= 0) {
        toast.error("Error", "All items must have valid type, item, and quantity")
        return
      }
    }

    setLoading(true)

    try {
      const response = await fetch("/api/gatepasses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, items: gatePassItems }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Success", "Gate pass created successfully!")
        addGatePass(result.data)
        await Promise.all([refreshGatePasses(), refreshDashboard()])
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to create gate pass")
      }
    } catch (error) {
      console.error("Error creating gate pass:", error)
      toast.error("Error", "Failed to create gate pass")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Gate Pass" wide>
      <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Type *</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="IN">Material IN</SelectItem>
                <SelectItem value="OUT">Material OUT</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-300">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Client *</Label>
          <Select value={formData.clientId} onValueChange={handleClientChange}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue placeholder="Select client" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              {clients.map((client: any) => (
                <SelectItem key={client._id} value={client._id}>
                  {client.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-gray-300">Link to Contract (Optional)</Label>
          <Select value={formData.contractId || undefined} onValueChange={(value) => setFormData({ ...formData, contractId: value || "" })}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue placeholder="No contract linked" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              {contracts
                .filter((c: any) => c.clientId === formData.clientId && c.status === "Active")
                .map((contract: any) => (
                  <SelectItem key={contract._id} value={contract._id}>
                    {contract.contractId}
                  </SelectItem>
                ))}
              {contracts.filter((c: any) => c.clientId === formData.clientId && c.status === "Active").length === 0 && (
                <div className="text-gray-400 text-sm text-center py-2">No active contracts for this client</div>
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Vehicle No</Label>
            <Input
              value={formData.vehicleNo}
              onChange={(e) => setFormData({ ...formData, vehicleNo: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="MH-12-AB-1234"
            />
          </div>
          <div>
            <Label className="text-gray-300">Driver Name</Label>
            <Input
              value={formData.driverName}
              onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter driver name"
            />
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Purpose *</Label>
          <Input
            value={formData.purpose}
            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="e.g., Delivery to client"
          />
        </div>

        <div>
          <Label className="text-gray-300">Approved By</Label>
          <Input
            value={formData.approvedBy}
            onChange={(e) => setFormData({ ...formData, approvedBy: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="Supervisor name"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label className="text-gray-300">Items *</Label>
            <Button type="button" size="sm" onClick={handleAddItem} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>

          {gatePassItems.length === 0 ? (
            <div className="text-gray-400 text-sm text-center py-4 border border-white/10 rounded-lg">
              No items added. Click "Add Item" to add items to this gate pass.
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {gatePassItems.map((item, index) => (
                <div key={index} className="p-4 bg-white/5 rounded-lg border border-white/10 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 grid grid-cols-4 gap-3">
                      {/* Item Type */}
                      <div>
                        <Label className="text-gray-400 text-xs mb-1 block">Type *</Label>
                        <Select 
                          value={item.itemType || "item"} 
                          onValueChange={(value) => handleItemChange(index, "itemType", value)}
                        >
                          <SelectTrigger className="bg-white/5 border-white/20 text-white text-sm h-9">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-white/20">
                            <SelectItem value="item">Finished Product</SelectItem>
                            <SelectItem value="rawMaterial">Raw Material</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Item Selection */}
                      <div className="col-span-2">
                        <Label className="text-gray-400 text-xs mb-1 block">
                          {(item.itemType || "item") === "item" ? "Finished Product" : "Raw Material"} *
                        </Label>
                        <Select value={item.itemId} onValueChange={(value) => handleItemChange(index, "itemId", value)}>
                          <SelectTrigger className="bg-white/5 border-white/20 text-white text-sm h-9">
                            <SelectValue placeholder={`Select ${(item.itemType || "item") === "item" ? "finished product" : "raw material"}`} />
                          </SelectTrigger>
                          <SelectContent className="bg-slate-800 border-white/20 max-h-60">
                            {/* Finished Products */}
                            {(item.itemType || "item") === "item" && (
                              <>
                                <div className="px-2 py-1.5 text-xs font-semibold text-purple-400 bg-purple-500/10 border-b border-white/10">
                                  Finished Products
                                </div>
                                {items.filter((i: any) => i.status === "Active").map((i: any) => (
                                  <SelectItem key={i._id} value={i._id} className="text-white">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                                      <span>{i.name}</span>
                                      <span className="text-xs text-gray-400">({i.category})</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </>
                            )}
                            
                            {/* Raw Materials */}
                            {(item.itemType || "item") === "rawMaterial" && (
                              <>
                                <div className="px-2 py-1.5 text-xs font-semibold text-blue-400 bg-blue-500/10 border-b border-white/10">
                                  Raw Materials
                                </div>
                                {rawMaterials.filter((rm: any) => rm.status === "Active").map((rm: any) => (
                                  <SelectItem key={rm._id} value={rm._id} className="text-white">
                                    <div className="flex items-center gap-2">
                                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                                      <span>{rm.name}</span>
                                      <span className="text-xs text-gray-400">({rm.category})</span>
                                    </div>
                                  </SelectItem>
                                ))}
                              </>
                            )}
                            
                            {/* Empty state */}
                            {(() => {
                              const itemType = item.itemType || "item"
                              const isEmpty = itemType === "item" 
                                ? items.filter((i: any) => i.status === "Active").length === 0
                                : rawMaterials.filter((rm: any) => rm.status === "Active").length === 0
                              
                              if (isEmpty) {
                                return (
                                  <div className="text-gray-400 text-sm text-center py-4">
                                    No {itemType === "item" ? "finished products" : "raw materials"} available
                                  </div>
                                )
                              }
                              return null
                            })()}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {/* Quantity */}
                      <div>
                        <Label className="text-gray-400 text-xs mb-1 block">Quantity *</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)}
                          className="bg-white/5 border-white/20 text-white text-sm h-9"
                          placeholder="0"
                        />
                      </div>
                    </div>
                    
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRemoveItem(index)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10 mt-6"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  {/* Second Row: Rate, Unit (display only), Category */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label className="text-gray-400 text-xs mb-1 block">Rate *</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={item.rate}
                        onChange={(e) => handleItemChange(index, "rate", parseFloat(e.target.value) || 0)}
                        className="bg-white/5 border-white/20 text-white text-sm h-9"
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs mb-1 block">Unit</Label>
                      <Input
                        value={item.unit || ""}
                        disabled
                        className="bg-white/5 border-white/20 text-gray-400 text-sm h-9"
                        placeholder="Auto-filled from item"
                      />
                    </div>
                    <div>
                      <Label className="text-gray-400 text-xs mb-1 block">Category</Label>
                      <Input
                        value={item.category || ""}
                        disabled
                        className="bg-white/5 border-white/20 text-gray-400 text-sm h-9"
                        placeholder="Auto-filled"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <Label className="text-gray-300">Remarks</Label>
          <Textarea
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="Additional notes"
            rows={2}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onClose()}
            className="flex-1 border-white/20 text-white hover:bg-white/10 bg-transparent"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Gate Pass"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

