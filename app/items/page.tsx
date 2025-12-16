"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  Package,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Box,
  DollarSign,
  BarChart3,
  Tag,
  Download,
  Upload,
  TrendingUp,
  Building,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ParticleBackground } from "@/components/particle-background"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { FloatingActionButton } from "@/components/floating-action-button"
import { AddItemModal, ViewItemModal, EditItemModal } from "@/components/modal-system"
import { toast } from "@/components/toast-system"
import { Loader2 } from "lucide-react"
import { useData } from "@/contexts/DataContext"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

interface Item {
  _id: string
  name: string
  category: "Software" | "Hardware" | "Services"
  price: number
  status: "Active" | "Inactive"
  description: string
}

export default function ItemManagement() {
  const { items, rawMaterials, loading, deleteItem: removeItem, deleteRawMaterial, searchItems, searchRawMaterials, refreshDashboard } = useData()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedView, setSelectedView] = useState("list")
  const [filterType, setFilterType] = useState<"All" | "FinishedProduct" | "RawMaterial">("All")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<Item | null>(null)
  const [selectedItemType, setSelectedItemType] = useState<"RawMaterial" | "FinishedProduct">("FinishedProduct")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)

  // Combine and filter items based on type
  const getFilteredItems = () => {
    let searchedItems: any[] = []
    let searchedRawMaterials: any[] = []

    if (filterType === "All" || filterType === "FinishedProduct") {
      searchedItems = searchItems(searchTerm).map((item: any) => ({ ...item, itemType: "FinishedProduct" }))
    }
    
    if (filterType === "All" || filterType === "RawMaterial") {
      searchedRawMaterials = searchRawMaterials(searchTerm).map((item: any) => ({ ...item, itemType: "RawMaterial" }))
    }

    return [...searchedItems, ...searchedRawMaterials]
  }

  const filteredItems = getFilteredItems()

  // Calculate stats from filtered items
  const allItems = [...items, ...rawMaterials]
  const stats = {
    total: allItems.length,
    finishedProducts: items.length,
    rawMaterials: rawMaterials.length,
    inactive: allItems.filter((item: any) => item.status === "Inactive").length,
    totalValue: allItems.reduce((sum: number, item: any) => sum + item.price, 0),
    categories: new Set(allItems.map((item: any) => item.category)).size,
  }

  // Handle modal close
  const handleModalClose = () => {
    setShowAddModal(false)
  }

  // Handle view item
  const handleViewItem = (item: any) => {
    setSelectedItem(item)
    setSelectedItemType(item.itemType || "FinishedProduct")
    setShowViewModal(true)
  }

  // Handle edit item
  const handleEditItem = (item: any) => {
    setSelectedItem(item)
    setSelectedItemType(item.itemType || "FinishedProduct")
    setShowEditModal(true)
  }

  // Delete item
  const handleDelete = async (itemId: string, itemName: string, itemType: "RawMaterial" | "FinishedProduct") => {
    if (!confirm(`Are you sure you want to delete ${itemName}?`)) return

    try {
      setDeleteLoading(itemId)
      const apiUrl = itemType === "RawMaterial" ? `/api/raw-materials/${itemId}` : `/api/items/${itemId}`
      const response = await fetch(apiUrl, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        // Remove from cache and refresh dashboard
        if (itemType === "RawMaterial") {
          deleteRawMaterial(itemId)
        } else {
          removeItem(itemId)
        }
        refreshDashboard()
        toast.success("Success", `${itemType === "RawMaterial" ? "Raw material" : "Item"} deleted successfully`)
      } else {
        toast.error("Error", data.error || "Failed to delete")
      }
    } catch (error) {
      console.error("Error deleting:", error)
      toast.error("Error", "Failed to delete")
    } finally {
      setDeleteLoading(null)
    }
  }

  const handleExport = () => {
    toast.success("Export Started", "Item data is being exported to CSV")
  }

  const handleImport = () => {
    toast.info("Import Ready", "Select a CSV file to import item data")
  }

  // Format price for display
  const formatPrice = (price: number) => {
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Format value for stats
  const formatValue = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`
    }
    return `$${value.toLocaleString()}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <ParticleBackground />

      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fillRule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%25239C92AC%22%20fillOpacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20" />

      <motion.div
        className="relative z-10 p-6 space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Breadcrumb */}
        <motion.div variants={itemVariants}>
          <BreadcrumbNav />
        </motion.div>

        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              Item Management
            </h1>
            <p className="text-gray-400 mt-2">Manage your product catalog and inventory</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={handleImport}
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button
              onClick={() => setShowAddModal(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Item
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {[
            { title: "Total Items", value: stats.total.toLocaleString(), icon: Package, color: "from-blue-500 to-cyan-600" },
            { title: "Finished Products", value: stats.finishedProducts.toString(), icon: Box, color: "from-purple-500 to-pink-600" },
            { title: "Raw Materials", value: stats.rawMaterials.toString(), icon: Building, color: "from-cyan-500 to-blue-600" },
            { title: "Inactive", value: stats.inactive.toString(), icon: BarChart3, color: "from-orange-500 to-red-600" },
            {
              title: "Total Value",
              value: formatValue(stats.totalValue),
              icon: DollarSign,
              color: "from-emerald-500 to-teal-600",
            },
          ].map((stat, index) => (
            <motion.div
              key={stat.title}
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="relative overflow-hidden border-0 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all cursor-pointer">
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-10`} />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">{stat.title}</p>
                      <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                    </div>
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                      className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-20`}
                    >
                      <stat.icon className="w-6 h-6 text-white" />
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Filter Tabs */}
        <motion.div variants={itemVariants} className="flex gap-2">
          {["All", "FinishedProduct", "RawMaterial"].map((type) => (
            <Button
              key={type}
              onClick={() => setFilterType(type as any)}
              variant={filterType === type ? "default" : "outline"}
              className={
                filterType === type
                  ? "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                  : "border-white/20 text-white hover:bg-white/10 bg-transparent"
              }
            >
              {type === "All" ? "All Items" : type === "FinishedProduct" ? "Finished Products" : "Raw Materials"}
            </Button>
          ))}
        </motion.div>

        {/* Search and Controls */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={selectedView === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedView("list")}
              className={
                selectedView === "list"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              List View
            </Button>
            <Button
              variant={selectedView === "grid" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedView("grid")}
              className={
                selectedView === "grid"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              Grid View
            </Button>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <motion.div variants={itemVariants} className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </motion.div>
        ) : items.length === 0 ? (
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardContent className="py-20 text-center">
                <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No items found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm ? "Try adjusting your search" : "Get started by adding your first item"}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Item
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : selectedView === "list" ? (
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Package className="w-5 h-5 text-purple-400" />
                  Item Catalog ({filteredItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-gray-300">Item</TableHead>
                      <TableHead className="text-gray-300">Type</TableHead>
                      <TableHead className="text-gray-300">Category</TableHead>
                      <TableHead className="text-gray-300">Price</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredItems.map((item, index) => (
                      <motion.tr
                        key={item._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                        className="border-white/10 hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <motion.div
                              whileHover={{ scale: 1.1, rotate: 5 }}
                              className="w-10 h-10 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg flex items-center justify-center"
                            >
                              <Box className="w-5 h-5 text-white" />
                            </motion.div>
                            <div>
                              <div className="text-white font-medium">{item.name}</div>
                              <div className="text-gray-400 text-sm">{item.description}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={
                              item.itemType === "RawMaterial"
                                ? "border-blue-500/30 text-blue-400 bg-blue-500/10"
                                : "border-purple-500/30 text-purple-400 bg-purple-500/10"
                            }
                          >
                            {item.itemType === "RawMaterial" ? "Raw Material" : "Finished Product"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-500/10">
                            {item.category}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-white font-medium">{formatPrice(item.price)}</div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              item.status === "Active"
                                ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                                : "border-red-500/30 text-red-400 bg-red-500/10"
                            }
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-gray-400 hover:text-white hover:bg-white/10"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="bg-slate-800 border-white/20">
                              <DropdownMenuItem
                                className="text-white hover:bg-white/10"
                                onClick={() => handleViewItem(item)}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-white hover:bg-white/10"
                                onClick={() => handleEditItem(item)}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Item
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-400 hover:bg-red-500/10"
                                onClick={() => handleDelete(item._id, item.name, item.itemType)}
                                disabled={deleteLoading === item._id}
                              >
                                {deleteLoading === item._id ? (
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4 mr-2" />
                                )}
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="cursor-pointer"
              >
                <Card className="border-0 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all h-full">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <motion.div
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          className="w-12 h-12 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-xl flex items-center justify-center"
                        >
                          <Box className="w-6 h-6 text-white" />
                        </motion.div>
                        <div>
                          <CardTitle className="text-white text-lg">{item.name}</CardTitle>
                          <p className="text-gray-400 text-sm">{item.description}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-gray-400 hover:text-white hover:bg-white/10"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-slate-800 border-white/20">
                          <DropdownMenuItem
                            className="text-white hover:bg-white/10"
                            onClick={() => handleViewItem(item)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-white hover:bg-white/10"
                            onClick={() => handleEditItem(item)}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Item
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-400 hover:bg-red-500/10"
                            onClick={() => handleDelete(item._id, item.name)}
                            disabled={deleteLoading === item._id}
                          >
                            {deleteLoading === item._id ? (
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400 bg-blue-500/10">
                        {item.category}
                      </Badge>
                      <div className="text-white font-bold text-lg">{formatPrice(item.price)}</div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-gray-300">Status</div>
                      <Badge
                        variant="outline"
                        className={
                          item.status === "Active"
                            ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
                            : "border-red-500/30 text-red-400 bg-red-500/10"
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.div>

      {/* Floating Action Button */}
      <FloatingActionButton
        onAddClient={() => toast.info("Add Client", "Navigate to Clients page to add new clients")}
        onAddItem={() => setShowAddModal(true)}
      />

      {/* Add Item Modal */}
      <AddItemModal isOpen={showAddModal} onClose={handleModalClose} />

      {/* View Item Modal */}
      <ViewItemModal 
        isOpen={showViewModal} 
        onClose={() => setShowViewModal(false)} 
        item={selectedItem}
        itemType={selectedItemType}
      />

      {/* Edit Item Modal */}
      <EditItemModal 
        isOpen={showEditModal} 
        onClose={() => setShowEditModal(false)} 
        item={selectedItem}
        itemType={selectedItemType}
      />
    </div>
  )
}