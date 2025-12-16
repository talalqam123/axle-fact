"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  Factory,
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Trash2,
  Loader2,
  CheckCircle,
  Clock,
  Package,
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
import { AddProductionModal } from "@/components/add-production-modal"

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

export default function ProductionManagement() {
  const [productions, setProductions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [processFilter, setProcessFilter] = useState<string>("all")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Fetch production nodes
  const fetchProductions = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (processFilter !== "all") params.append("process", processFilter)
      
      const response = await fetch(`/api/production?${params}`)
      const data = await response.json()

      if (data.success) {
        setProductions(data.data)
      } else {
        toast.error("Error", data.error || "Failed to load production nodes")
      }
    } catch (error) {
      console.error("Error fetching production nodes:", error)
      toast.error("Error", "Failed to load production nodes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProductions()
  }, [searchTerm, processFilter])

  // Calculate stats
  const stats = {
    total: productions.length,
    forging: productions.filter((p: any) => p.process === "forging").length,
    cutting: productions.filter((p: any) => p.process === "cutting").length,
    lap: productions.filter((p: any) => p.process === "lap").length,
    rang: productions.filter((p: any) => p.process === "rang").length,
  }

  // Delete production node
  const handleDelete = async (productionId: string, voucherId: string) => {
    if (!confirm(`Are you sure you want to delete production node ${voucherId}?`)) return

    try {
      setDeleteLoading(productionId)
      const response = await fetch(`/api/production/${productionId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        setProductions(productions.filter(p => p._id !== productionId))
        toast.success("Success", "Production node deleted successfully")
      } else {
        toast.error("Error", data.error || "Failed to delete production node")
      }
    } catch (error) {
      console.error("Error deleting production node:", error)
      toast.error("Error", "Failed to delete production node")
    } finally {
      setDeleteLoading(null)
    }
  }

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  // Get process badge
  const getProcessBadge = (process: string) => {
    const variants: Record<string, string> = {
      forging: "bg-orange-500",
      cutting: "bg-blue-500",
      lap: "bg-green-500",
      rang: "bg-purple-500",
    }

    return (
      <Badge className={`${variants[process] || "bg-gray-500"} text-white`}>
        {process.toUpperCase()}
      </Badge>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <ParticleBackground />
      
      <BreadcrumbNav items={[{ label: "Production", href: "/production" }]} />

      <motion.div
        className="max-w-7xl mx-auto space-y-6 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Production Management</h1>
            <p className="text-purple-200">Track production processes and material usage</p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Production Node
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Production</CardTitle>
              <Factory className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Forging</CardTitle>
              <Package className="h-4 w-4 text-orange-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.forging}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Cutting</CardTitle>
              <Package className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.cutting}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Lap</CardTitle>
              <Package className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.lap}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Rang</CardTitle>
              <Package className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.rang}</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardContent className="pt-6">
              <div className="flex gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-300" />
                    <Input
                      placeholder="Search vouchers, contracts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-purple-300"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={processFilter === "all" ? "default" : "outline"}
                    onClick={() => setProcessFilter("all")}
                    className={
                      processFilter === "all"
                        ? "bg-purple-600 hover:bg-purple-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    All
                  </Button>
                  <Button
                    variant={processFilter === "forging" ? "default" : "outline"}
                    onClick={() => setProcessFilter("forging")}
                    className={
                      processFilter === "forging"
                        ? "bg-orange-600 hover:bg-orange-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Forging
                  </Button>
                  <Button
                    variant={processFilter === "cutting" ? "default" : "outline"}
                    onClick={() => setProcessFilter("cutting")}
                    className={
                      processFilter === "cutting"
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Cutting
                  </Button>
                  <Button
                    variant={processFilter === "lap" ? "default" : "outline"}
                    onClick={() => setProcessFilter("lap")}
                    className={
                      processFilter === "lap"
                        ? "bg-green-600 hover:bg-green-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Lap
                  </Button>
                  <Button
                    variant={processFilter === "rang" ? "default" : "outline"}
                    onClick={() => setProcessFilter("rang")}
                    className={
                      processFilter === "rang"
                        ? "bg-purple-600 hover:bg-purple-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Rang
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Table */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Production Records</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                </div>
              ) : productions.length === 0 ? (
                <div className="text-center py-8 text-purple-200">
                  No production records found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-white/20 hover:bg-white/5">
                        <TableHead className="text-purple-200">Voucher ID</TableHead>
                        <TableHead className="text-purple-200">Process</TableHead>
                        <TableHead className="text-purple-200">Contract</TableHead>
                        <TableHead className="text-purple-200">Raw Materials</TableHead>
                        <TableHead className="text-purple-200">Created By</TableHead>
                        <TableHead className="text-purple-200">Date</TableHead>
                        <TableHead className="text-purple-200 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productions.map((production) => (
                        <TableRow key={production._id} className="border-white/20 hover:bg-white/5">
                          <TableCell className="font-medium text-white">
                            {production.voucherId}
                          </TableCell>
                          <TableCell>{getProcessBadge(production.process)}</TableCell>
                          <TableCell className="text-purple-200">
                            {production.contractNumber}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {production.rawMaterials.length} materials
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {production.createdBy}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {formatDate(production.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 text-white">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-slate-800 border-white/20">
                                <DropdownMenuItem className="text-white hover:bg-white/10">
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-red-400 hover:bg-red-500/10"
                                  onClick={() => handleDelete(production._id, production.voucherId)}
                                  disabled={deleteLoading === production._id}
                                >
                                  {deleteLoading === production._id ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="mr-2 h-4 w-4" />
                                  )}
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <FloatingActionButton onClick={() => setShowAddModal(true)} />

      <AddProductionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false)
          fetchProductions()
        }}
      />
    </div>
  )
}


