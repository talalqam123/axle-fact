"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import {
  FileText,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  DollarSign,
  BarChart3,
  CheckCircle,
  Clock,
  Download,
  TrendingUp,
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
import { toast } from "@/components/toast-system"
import { Loader2 } from "lucide-react"
import { useData } from "@/contexts/DataContext"
import { AddContractModal } from "@/components/contract-gatepass-modals"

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

export default function ContractManagement() {
  const { contracts, loading, deleteContract: removeContract, searchContracts, refreshDashboard } = useData()
  const [searchTerm, setSearchTerm] = useState("")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Use cached data with client-side search
  const filteredContracts = searchContracts(searchTerm)

  // Calculate stats from filtered contracts
  const stats = {
    total: contracts.length,
    active: contracts.filter((c: any) => c.status === "Active").length,
    completed: contracts.filter((c: any) => c.status === "Completed").length,
    totalValue: contracts.reduce((sum: number, c: any) => sum + (c.totalAmount || 0), 0),
  }

  // Delete contract
  const handleDelete = async (contractId: string, contractNumber: string) => {
    if (!confirm(`Are you sure you want to delete contract ${contractNumber}?`)) return

    try {
      setDeleteLoading(contractId)
      const response = await fetch(`/api/contracts/${contractId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        removeContract(contractId)
        refreshDashboard()
        toast.success("Success", "Contract deleted successfully")
      } else {
        toast.error("Error", data.error || "Failed to delete contract")
      }
    } catch (error) {
      console.error("Error deleting contract:", error)
      toast.error("Error", "Failed to delete contract")
    } finally {
      setDeleteLoading(null)
    }
  }

  const handleExport = () => {
    toast.success("Export Started", "Contract data is being exported to CSV")
  }

  // Format price for display
  const formatPrice = (price: number | undefined) => {
    if (price === undefined || price === null || isNaN(price)) return "$0.00"
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Format value for stats
  const formatValue = (value: number | undefined) => {
    if (value === undefined || value === null || isNaN(value)) return "$0"
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}K`
    }
    return `$${value.toLocaleString()}`
  }

  // Format date
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A"
    try {
      return new Date(dateString).toLocaleDateString()
    } catch {
      return "Invalid Date"
    }
  }

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "border-blue-500/30 text-blue-400 bg-blue-500/10"
      case "Completed":
        return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
      case "Closed":
        return "border-red-500/30 text-red-400 bg-red-500/10"
      case "Draft":
        return "border-gray-500/30 text-gray-400 bg-gray-500/10"
      default:
        return "border-gray-500/30 text-gray-400 bg-gray-500/10"
    }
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
              Contract Management
            </h1>
            <p className="text-gray-400 mt-2">Manage sales contracts and deliveries</p>
          </div>
          <div className="flex items-center gap-4">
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
              Add Contract
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { title: "Total Contracts", value: stats.total.toString(), icon: FileText, color: "from-blue-500 to-cyan-600" },
            { title: "Active", value: stats.active.toString(), icon: Clock, color: "from-purple-500 to-pink-600" },
            { title: "Completed", value: stats.completed.toString(), icon: CheckCircle, color: "from-emerald-500 to-teal-600" },
            {
              title: "Total Value",
              value: formatValue(stats.totalValue),
              icon: DollarSign,
              color: "from-orange-500 to-red-600",
            },
          ].map((stat) => (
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

        {/* Search */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search contracts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
            />
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <motion.div variants={itemVariants} className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </motion.div>
        ) : contracts.length === 0 ? (
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardContent className="py-20 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No contracts found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm ? "Try adjusting your search" : "Get started by creating your first contract"}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Contract
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-400" />
                  Contracts ({filteredContracts.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-gray-300">Contract ID</TableHead>
                      <TableHead className="text-gray-300">Client</TableHead>
                      <TableHead className="text-gray-300">Start Date</TableHead>
                      <TableHead className="text-gray-300">Amount</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredContracts.map((contract: any, index: number) => (
                      <motion.tr
                        key={contract._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                        className="border-white/10 hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <TableCell>
                          <div className="text-white font-medium">{contract.contractId}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-white">{contract.clientName}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-gray-400">{formatDate(contract.startDate)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-white font-medium">{formatPrice(contract.totalAmount)}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(contract.status)}>
                            {contract.status}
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
                                onClick={() => toast.info("Coming Soon", "View contract details")}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-white hover:bg-white/10"
                                onClick={() => toast.info("Coming Soon", "Edit contract")}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Contract
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-400 hover:bg-red-500/10"
                                onClick={() => handleDelete(contract._id, contract.contractId)}
                                disabled={deleteLoading === contract._id}
                              >
                                {deleteLoading === contract._id ? (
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
        )}
      </motion.div>

      {/* Floating Action Button */}
      <FloatingActionButton
        onAddClient={() => toast.info("Navigate", "Go to Clients page to add new clients")}
        onAddItem={() => toast.info("Navigate", "Go to Items page to add new items")}
      />

      {/* Add Contract Modal */}
      <AddContractModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
    </div>
  )
}

