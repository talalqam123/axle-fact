"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/toast-system"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useData } from "@/contexts/DataContext"
import { Plus, Trash2 } from "lucide-react"

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  wide?: boolean
}

export function Modal({ isOpen, onClose, title, children, wide = false }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className={`relative bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-2xl p-6 w-full mx-4 shadow-2xl ${
              wide ? "max-w-5xl" : "max-w-md"
            }`}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">{title}</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="text-gray-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function AddClientModal({ isOpen, onClose }: { isOpen: boolean; onClose: (success?: boolean) => void }) {
  const { refreshClients, addClient, refreshDashboard } = useData()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    category: "",
    type: "",
    location: "",
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          category: formData.category.charAt(0).toUpperCase() + formData.category.slice(1),
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Success", "Client added successfully!")
        setFormData({ name: "", email: "", phone: "", category: "", type: "", location: "" })
        
        // Optimistically add to cache for instant UI update
        addClient(result.data)
        
        // Then refresh from server to ensure sync
        await Promise.all([
          refreshClients(),
          refreshDashboard() // Dashboard shows client metrics
        ])
        
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to add client")
      }
    } catch (error) {
      console.error("Error adding client:", error)
      toast.error("Error", "Failed to add client")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Client">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Company Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter company name"
            />
          </div>
          <div>
            <Label className="text-gray-300">Email</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter email"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Phone</Label>
            <Input
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter phone number"
            />
          </div>
          <div>
            <Label className="text-gray-300">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="smb">SMB</SelectItem>
                <SelectItem value="startup">Startup</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Type</Label>
            <Input
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="e.g., Technology, SaaS"
            />
          </div>
          <div>
            <Label className="text-gray-300">Location</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter location"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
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
                Adding...
              </>
            ) : (
              "Add Client"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function ViewClientModal({ isOpen, onClose, client }: { isOpen: boolean; onClose: () => void; client: any }) {
  if (!client) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Client Details">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-400 text-sm">Company Name</Label>
            <p className="text-white font-medium mt-1">{client.name}</p>
          </div>
          <div>
            <Label className="text-gray-400 text-sm">Email</Label>
            <p className="text-white font-medium mt-1">{client.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-400 text-sm">Phone</Label>
            <p className="text-white font-medium mt-1">{client.phone}</p>
          </div>
          <div>
            <Label className="text-gray-400 text-sm">Category</Label>
            <p className="text-white font-medium mt-1">{client.category}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-400 text-sm">Type</Label>
            <p className="text-white font-medium mt-1">{client.type}</p>
          </div>
          <div>
            <Label className="text-gray-400 text-sm">Location</Label>
            <p className="text-white font-medium mt-1">{client.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-400 text-sm">Status</Label>
            <p className="text-white font-medium mt-1">{client.status}</p>
          </div>
          <div>
            <Label className="text-gray-400 text-sm">Revenue</Label>
            <p className="text-white font-medium mt-1">${client.revenue?.toLocaleString() || 0}</p>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            Close
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function EditClientModal({ isOpen, onClose, client }: { isOpen: boolean; onClose: (success?: boolean) => void; client: any }) {
  const { refreshClients, refreshDashboard } = useData()
  const [formData, setFormData] = useState({
    name: client?.name || "",
    email: client?.email || "",
    phone: client?.phone || "",
    category: client?.category?.toLowerCase() || "",
    type: client?.type || "",
    location: client?.location || "",
    revenue: client?.revenue || 0,
    status: client?.status || "Active",
  })
  const [loading, setLoading] = useState(false)

  // Update form data when client prop changes
  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || "",
        email: client.email || "",
        phone: client.phone || "",
        category: client.category?.toLowerCase() || "",
        type: client.type || "",
        location: client.location || "",
        revenue: client.revenue || 0,
        status: client.status || "Active",
      })
    }
  }, [client])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(`/api/clients/${client._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          category: formData.category.charAt(0).toUpperCase() + formData.category.slice(1),
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success("Success", "Client updated successfully!")
        await Promise.all([
          refreshClients(),
          refreshDashboard()
        ])
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to update client")
      }
    } catch (error) {
      console.error("Error updating client:", error)
      toast.error("Error", "Failed to update client")
    } finally {
      setLoading(false)
    }
  }

  if (!client) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Client">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Company Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter company name"
            />
          </div>
          <div>
            <Label className="text-gray-300">Email</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter email"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Phone</Label>
            <Input
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter phone number"
            />
          </div>
          <div>
            <Label className="text-gray-300">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="enterprise">Enterprise</SelectItem>
                <SelectItem value="smb">SMB</SelectItem>
                <SelectItem value="startup">Startup</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Type</Label>
            <Input
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="e.g., Technology, SaaS"
            />
          </div>
          <div>
            <Label className="text-gray-300">Location</Label>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter location"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-300">Revenue</Label>
            <Input
              type="number"
              value={formData.revenue}
              onChange={(e) => setFormData({ ...formData, revenue: parseFloat(e.target.value) || 0 })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="Enter revenue"
            />
          </div>
          <div>
            <Label className="text-gray-300">Status</Label>
            <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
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
                Updating...
              </>
            ) : (
              "Update Client"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function ViewItemModal({ isOpen, onClose, item, itemType }: { isOpen: boolean; onClose: () => void; item: any; itemType?: "RawMaterial" | "FinishedProduct" }) {
  if (!item) return null
  const currentItemType = itemType || "FinishedProduct"

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`${currentItemType === "RawMaterial" ? "Raw Material" : "Item"} Details`}>
      <div className="space-y-4">
        <div>
          <Label className="text-gray-400 text-sm">Type</Label>
          <p className="text-white font-medium mt-1">
            <Badge className={currentItemType === "RawMaterial" ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "bg-purple-500/20 text-purple-400 border-purple-500/30"}>
              {currentItemType === "RawMaterial" ? "Raw Material" : "Finished Product"}
            </Badge>
          </p>
        </div>

        <div>
          <Label className="text-gray-400 text-sm">{currentItemType === "RawMaterial" ? "Raw Material Name" : "Item Name"}</Label>
          <p className="text-white font-medium mt-1">{item.name}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="text-gray-400 text-sm">Category</Label>
            <p className="text-white font-medium mt-1">{item.category}</p>
          </div>
          <div>
            <Label className="text-gray-400 text-sm">Price</Label>
            <p className="text-white font-medium mt-1">${item.price?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || "0.00"}</p>
          </div>
        </div>

        <div>
          <Label className="text-gray-400 text-sm">Status</Label>
          <p className="text-white font-medium mt-1">{item.status}</p>
        </div>

        <div>
          <Label className="text-gray-400 text-sm">Description</Label>
          <p className="text-white mt-1">{item.description}</p>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            onClick={onClose}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            Close
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function EditItemModal({ isOpen, onClose, item, itemType }: { isOpen: boolean; onClose: (success?: boolean) => void; item: any; itemType?: "RawMaterial" | "FinishedProduct" }) {
  const { clients, refreshItems, refreshRawMaterials, refreshDashboard, refreshClients } = useData()
  const [formData, setFormData] = useState({
    name: item?.name || "",
    category: item?.category?.toLowerCase() || "",
    price: item?.price?.toString() || "",
    unit: item?.unit || "pieces",
    description: item?.description || "",
    status: item?.status || "Active",
  })
  const [loading, setLoading] = useState(false)
  const currentItemType = itemType || "FinishedProduct"

  // Refresh clients list when modal opens to ensure we have the latest data
  useEffect(() => {
    if (isOpen) {
      refreshClients()
    }
  }, [isOpen, refreshClients])

  // Update form data when item prop changes
  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || "",
        category: item.category?.toLowerCase() || "",
        price: item.price?.toString() || "",
        unit: item.unit || "pieces",
        description: item.description || "",
        status: item.status || "Active",
      })
    }
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const apiUrl = currentItemType === "RawMaterial" ? `/api/raw-materials/${item._id}` : `/api/items/${item._id}`
      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category.charAt(0).toUpperCase() + formData.category.slice(1),
          price: parseFloat(formData.price) || 0,
          unit: formData.unit,
          description: formData.description,
          status: formData.status,
        }),
      })

      const result = await response.json()

      if (result.success) {
        const successMessage = currentItemType === "RawMaterial" ? "Raw material updated successfully!" : "Item updated successfully!"
        toast.success("Success", successMessage)
        await Promise.all([
          currentItemType === "RawMaterial" ? refreshRawMaterials() : refreshItems(),
          refreshDashboard()
        ])
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to update")
      }
    } catch (error) {
      console.error("Error updating:", error)
      toast.error("Error", "Failed to update")
    } finally {
      setLoading(false)
    }
  }

  if (!item) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit ${currentItemType === "RawMaterial" ? "Raw Material" : "Finished Product"}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-gray-300">Type</Label>
          <Select value={currentItemType} disabled>
            <SelectTrigger className="bg-white/5 border-white/20 text-white/50 mt-1" disabled>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              <SelectItem value="FinishedProduct">Finished Product</SelectItem>
              <SelectItem value="RawMaterial">Raw Material</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-gray-300">{currentItemType === "RawMaterial" ? "Raw Material Name" : "Item Name"}</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder={currentItemType === "RawMaterial" ? "Enter raw material name" : "Enter item name"}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-gray-300">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="software">Software</SelectItem>
                <SelectItem value="hardware">Hardware</SelectItem>
                <SelectItem value="services">Services</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-300">Price</Label>
            <Input
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="$0.00"
            />
          </div>
          <div>
            <Label className="text-gray-300">Unit *</Label>
            <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select unit" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="pieces">Pieces</SelectItem>
                <SelectItem value="kg">Kilograms (kg)</SelectItem>
                <SelectItem value="g">Grams (g)</SelectItem>
                <SelectItem value="tons">Tons</SelectItem>
                <SelectItem value="liters">Liters</SelectItem>
                <SelectItem value="ml">Milliliters (ml)</SelectItem>
                <SelectItem value="meters">Meters</SelectItem>
                <SelectItem value="cm">Centimeters (cm)</SelectItem>
                <SelectItem value="mm">Millimeters (mm)</SelectItem>
                <SelectItem value="sqft">Square Feet (sqft)</SelectItem>
                <SelectItem value="sqm">Square Meters (sqm)</SelectItem>
                <SelectItem value="boxes">Boxes</SelectItem>
                <SelectItem value="packets">Packets</SelectItem>
                <SelectItem value="bundles">Bundles</SelectItem>
                <SelectItem value="rolls">Rolls</SelectItem>
                <SelectItem value="sheets">Sheets</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Status</Label>
          <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-gray-300">Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="Enter description"
            rows={3}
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
                Updating...
              </>
            ) : (
              currentItemType === "RawMaterial" ? "Update Raw Material" : "Update Item"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export function AddItemModal({ isOpen, onClose }: { isOpen: boolean; onClose: (success?: boolean) => void }) {
  const { clients, refreshItems, addItem, refreshRawMaterials, addRawMaterial, refreshDashboard, refreshClients } = useData()
  const [formData, setFormData] = useState({
    itemType: "FinishedProduct",
    name: "",
    category: "",
    price: "",
    unit: "pieces",
    description: "",
  })
  const [loading, setLoading] = useState(false)

  // Refresh clients list when modal opens to ensure we have the latest data
  useEffect(() => {
    if (isOpen) {
      refreshClients()
    }
  }, [isOpen, refreshClients])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)

    try {
      const apiUrl = formData.itemType === "RawMaterial" ? "/api/raw-materials" : "/api/items"
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          category: formData.category.charAt(0).toUpperCase() + formData.category.slice(1),
          price: parseFloat(formData.price) || 0,
          unit: formData.unit,
          description: formData.description,
        }),
      })

      const result = await response.json()

      if (result.success) {
        const successMessage = formData.itemType === "RawMaterial" ? "Raw material added successfully!" : "Item added successfully!"
        toast.success("Success", successMessage)
        setFormData({ itemType: "FinishedProduct", name: "", category: "", price: "", unit: "pieces", description: "" })
        
        // Optimistically add to cache for instant UI update
        if (formData.itemType === "RawMaterial") {
          addRawMaterial(result.data)
        } else {
          addItem(result.data)
        }
        
        // Then refresh from server to ensure sync
        await Promise.all([
          formData.itemType === "RawMaterial" ? refreshRawMaterials() : refreshItems(),
          refreshDashboard() // Dashboard shows item metrics
        ])
        
        onClose(true)
      } else {
        toast.error("Error", result.error || "Failed to add")
      }
    } catch (error) {
      console.error("Error adding:", error)
      toast.error("Error", "Failed to add")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Add New ${formData.itemType === "RawMaterial" ? "Raw Material" : "Finished Product"}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-gray-300">Type</Label>
          <Select value={formData.itemType} onValueChange={(value) => setFormData({ ...formData, itemType: value })}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-white/20">
              <SelectItem value="FinishedProduct">Finished Product</SelectItem>
              <SelectItem value="RawMaterial">Raw Material</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-gray-300">{formData.itemType === "RawMaterial" ? "Raw Material Name" : "Item Name"}</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder={formData.itemType === "RawMaterial" ? "Enter raw material name" : "Enter item name"}
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-gray-300">Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="software">Software</SelectItem>
                <SelectItem value="hardware">Hardware</SelectItem>
                <SelectItem value="services">Services</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-gray-300">Price</Label>
            <Input
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="bg-white/5 border-white/20 text-white mt-1"
              placeholder="$0.00"
            />
          </div>
          <div>
            <Label className="text-gray-300">Unit *</Label>
            <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
              <SelectTrigger className="bg-white/5 border-white/20 text-white mt-1">
                <SelectValue placeholder="Select unit" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-white/20">
                <SelectItem value="pieces">Pieces</SelectItem>
                <SelectItem value="kg">Kilograms (kg)</SelectItem>
                <SelectItem value="g">Grams (g)</SelectItem>
                <SelectItem value="tons">Tons</SelectItem>
                <SelectItem value="liters">Liters</SelectItem>
                <SelectItem value="ml">Milliliters (ml)</SelectItem>
                <SelectItem value="meters">Meters</SelectItem>
                <SelectItem value="cm">Centimeters (cm)</SelectItem>
                <SelectItem value="mm">Millimeters (mm)</SelectItem>
                <SelectItem value="sqft">Square Feet (sqft)</SelectItem>
                <SelectItem value="sqm">Square Meters (sqm)</SelectItem>
                <SelectItem value="boxes">Boxes</SelectItem>
                <SelectItem value="packets">Packets</SelectItem>
                <SelectItem value="bundles">Bundles</SelectItem>
                <SelectItem value="rolls">Rolls</SelectItem>
                <SelectItem value="sheets">Sheets</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-gray-300">Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="bg-white/5 border-white/20 text-white mt-1"
            placeholder="Enter description"
            rows={3}
          />
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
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
                Adding...
              </>
            ) : (
              formData.itemType === "RawMaterial" ? "Add Raw Material" : "Add Item"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}