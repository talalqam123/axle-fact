"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import {
  ClipboardList,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Download,
  Printer,
  ArrowDownCircle,
  ArrowUpCircle,
  Clock,
  CheckCircle,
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
import { AddGatePassModal } from "@/components/contract-gatepass-modals"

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

export default function GatePassManagement() {
  const { gatePasses, loading, deleteGatePass: removeGatePass, searchGatePasses, refreshDashboard } = useData()
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Use cached data with client-side search
  let filteredGatePasses = searchGatePasses(searchTerm)
  
  // Apply type filter
  if (typeFilter !== "all") {
    filteredGatePasses = filteredGatePasses.filter((gp: any) => gp.type === typeFilter)
  }

  // Calculate stats
  const stats = {
    total: gatePasses.length,
    inCount: gatePasses.filter((gp: any) => gp.type === "IN").length,
    outCount: gatePasses.filter((gp: any) => gp.type === "OUT").length,
    pendingApprovals: gatePasses.filter((gp: any) => gp.status === "Draft").length,
  }

  // Delete gate pass
  const handleDelete = async (gatePassId: string, gatePassNumber: string) => {
    if (!confirm(`Are you sure you want to delete gate pass ${gatePassNumber}?`)) return

    try {
      setDeleteLoading(gatePassId)
      const response = await fetch(`/api/gatepasses/${gatePassId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        removeGatePass(gatePassId)
        refreshDashboard()
        toast.success("Success", "Gate pass deleted successfully")
      } else {
        toast.error("Error", data.error || "Failed to delete gate pass")
      }
    } catch (error) {
      console.error("Error deleting gate pass:", error)
      toast.error("Error", "Failed to delete gate pass")
    } finally {
      setDeleteLoading(null)
    }
  }

  const handlePrint = (gatePassId: string) => {
    toast.info("Printing", "Generating printable gate pass...")
    // Future: Open print preview
  }

  const handleExport = () => {
    toast.success("Export Started", "Gate pass data is being exported to CSV")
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
      case "Approved":
        return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
      case "Completed":
        return "border-blue-500/30 text-blue-400 bg-blue-500/10"
      case "Rejected":
        return "border-red-500/30 text-red-400 bg-red-500/10"
      case "Draft":
        return "border-gray-500/30 text-gray-400 bg-gray-500/10"
      default:
        return "border-gray-500/30 text-gray-400 bg-gray-500/10"
    }
  }

  // Get type color
  const getTypeColor = (type: string) => {
    return type === "IN"
      ? "border-green-500/30 text-green-400 bg-green-500/10"
      : "border-orange-500/30 text-orange-400 bg-orange-500/10"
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
              Gate Pass Management
            </h1>
            <p className="text-gray-400 mt-2">Track material IN/OUT movements</p>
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
              Create Gate Pass
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { title: "Total Gate Passes", value: stats.total.toString(), icon: ClipboardList, color: "from-blue-500 to-cyan-600" },
            { title: "Material IN", value: stats.inCount.toString(), icon: ArrowDownCircle, color: "from-green-500 to-emerald-600" },
            { title: "Material OUT", value: stats.outCount.toString(), icon: ArrowUpCircle, color: "from-orange-500 to-red-600" },
            {
              title: "Pending Approvals",
              value: stats.pendingApprovals.toString(),
              icon: Clock,
              color: "from-purple-500 to-pink-600",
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

        {/* Search and Filters */}
        <motion.div variants={itemVariants} className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search gate passes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={typeFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("all")}
              className={
                typeFilter === "all"
                  ? "bg-purple-600 hover:bg-purple-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              All
            </Button>
            <Button
              variant={typeFilter === "IN" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("IN")}
              className={
                typeFilter === "IN"
                  ? "bg-green-600 hover:bg-green-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              IN
            </Button>
            <Button
              variant={typeFilter === "OUT" ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter("OUT")}
              className={
                typeFilter === "OUT"
                  ? "bg-orange-600 hover:bg-orange-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              OUT
            </Button>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading ? (
          <motion.div variants={itemVariants} className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </motion.div>
        ) : gatePasses.length === 0 ? (
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardContent className="py-20 text-center">
                <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No gate passes found</h3>
                <p className="text-gray-400 mb-6">
                  {searchTerm ? "Try adjusting your search" : "Get started by creating your first gate pass"}
                </p>
                {!searchTerm && (
                  <Button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create First Gate Pass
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
                  <ClipboardList className="w-5 h-5 text-purple-400" />
                  Gate Passes ({filteredGatePasses.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-white/5">
                      <TableHead className="text-gray-300">Gate Pass ID</TableHead>
                      <TableHead className="text-gray-300">Type</TableHead>
                      <TableHead className="text-gray-300">Date</TableHead>
                      <TableHead className="text-gray-300">Client</TableHead>
                      <TableHead className="text-gray-300">Status</TableHead>
                      <TableHead className="text-gray-300">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGatePasses.map((gatePass: any, index: number) => (
                      <motion.tr
                        key={gatePass._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                        className="border-white/10 hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <TableCell>
                          <div className="text-white font-medium">{gatePass.gatePassId}</div>
                          {gatePass.contractNumber && (
                            <div className="text-xs text-gray-400">Contract: {gatePass.contractNumber}</div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getTypeColor(gatePass.type)}>
                            {gatePass.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-gray-400">{formatDate(gatePass.date)}</div>
                        </TableCell>
                        <TableCell>
                          <div className="text-white">{gatePass.clientName}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getStatusColor(gatePass.status)}>
                            {gatePass.status}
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
                                onClick={() => toast.info("Coming Soon", "View gate pass details")}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-white hover:bg-white/10"
                                onClick={() => handlePrint(gatePass._id)}
                              >
                                <Printer className="w-4 h-4 mr-2" />
                                Print
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-white hover:bg-white/10"
                                onClick={() => toast.info("Coming Soon", "Edit gate pass")}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-400 hover:bg-red-500/10"
                                onClick={() => handleDelete(gatePass._id, gatePass.gatePassId)}
                                disabled={deleteLoading === gatePass._id}
                              >
                                {deleteLoading === gatePass._id ? (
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

      {/* Add Gate Pass Modal */}
      <AddGatePassModal isOpen={showAddModal} onClose={() => setShowAddModal(false)} />
    </div>
  )
}

