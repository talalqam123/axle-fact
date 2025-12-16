"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  Package,
  Search,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Box,
  Download,
  Filter,
  ArrowUpCircle,
  ArrowDownCircle,
  RefreshCw,
  BarChart3,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ParticleBackground } from "@/components/particle-background"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { toast } from "@/components/toast-system"
import { Loader2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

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

interface StockItem {
  _id: string
  name: string
  category: string
  unit: string
  stockQuantity: number
  reorderLevel: number
  minStockLevel: number
  price: number
  status: string
  stockStatus: string
}

interface StockStats {
  totalItems: number
  lowStockItems: number
  outOfStockItems: number
  totalStockValue: number
}

interface StockMovement {
  _id: string
  itemId: {
    _id: string
    name: string
    unit: string
  }
  transactionType: "IN" | "OUT"
  quantity: number
  balance: number
  reference: string
  referenceType: string
  remarks?: string
  date: string
  createdAt: string
}

export default function StockManagement() {
  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [stats, setStats] = useState<StockStats>({
    totalItems: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    totalStockValue: 0,
  })
  const [loading, setLoading] = useState(true)
  const [movementsLoading, setMovementsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showLowStockOnly, setShowLowStockOnly] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [movementTypeFilter, setMovementTypeFilter] = useState<string>("all")
  const [activeTab, setActiveTab] = useState("overview")

  // Fetch stock levels
  useEffect(() => {
    fetchStockLevels()
  }, [showLowStockOnly, categoryFilter])

  // Fetch movements when on movements tab
  useEffect(() => {
    if (activeTab === "movements") {
      fetchMovements()
    }
  }, [activeTab, movementTypeFilter])

  const fetchStockLevels = async () => {
    try {
      setLoading(true)
      let url = "/api/inventory/stock-levels"
      const params = new URLSearchParams()
      
      if (showLowStockOnly) {
        params.append("lowStockOnly", "true")
      }
      if (categoryFilter !== "all") {
        params.append("category", categoryFilter)
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }
      
      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        setStockItems(data.data)
        setStats(data.stats)
      } else {
        toast.error("Error", data.error || "Failed to fetch stock levels")
      }
    } catch (error) {
      console.error("Error fetching stock levels:", error)
      toast.error("Error", "Failed to fetch stock levels")
    } finally {
      setLoading(false)
    }
  }

  const fetchMovements = async () => {
    try {
      setMovementsLoading(true)
      let url = "/api/inventory"
      const params = new URLSearchParams()
      
      if (movementTypeFilter !== "all") {
        params.append("transactionType", movementTypeFilter)
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`
      }
      
      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        setMovements(data.data)
      } else {
        toast.error("Error", data.error || "Failed to fetch stock movements")
      }
    } catch (error) {
      console.error("Error fetching movements:", error)
      toast.error("Error", "Failed to fetch stock movements")
    } finally {
      setMovementsLoading(false)
    }
  }

  // Filter items by search term
  const filteredItems = stockItems.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleRefresh = () => {
    fetchStockLevels()
    if (activeTab === "movements") {
      fetchMovements()
    }
    toast.success("Refreshed", "Stock data has been refreshed")
  }

  const handleExport = () => {
    toast.success("Export Started", "Stock data is being exported to CSV")
  }

  // Format price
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

  // Get stock status color
  const getStockStatusColor = (status: string) => {
    switch (status) {
      case "Out of Stock":
        return "border-red-500/30 text-red-400 bg-red-500/10"
      case "Critical":
        return "border-orange-500/30 text-orange-400 bg-orange-500/10"
      case "Low Stock":
        return "border-yellow-500/30 text-yellow-400 bg-yellow-500/10"
      case "Normal":
        return "border-emerald-500/30 text-emerald-400 bg-emerald-500/10"
      default:
        return "border-gray-500/30 text-gray-400 bg-gray-500/10"
    }
  }

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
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
              Stock Management
            </h1>
            <p className="text-gray-400 mt-2">Real-time stock tracking and movement history</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={handleRefresh}
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              title: "Total Items",
              value: stats.totalItems.toString(),
              icon: Package,
              color: "from-blue-500 to-cyan-600",
            },
            {
              title: "Low Stock Alerts",
              value: stats.lowStockItems.toString(),
              icon: AlertTriangle,
              color: "from-orange-500 to-red-600",
            },
            {
              title: "Out of Stock",
              value: stats.outOfStockItems.toString(),
              icon: Box,
              color: "from-red-500 to-pink-600",
            },
            {
              title: "Total Stock Value",
              value: formatValue(stats.totalStockValue),
              icon: TrendingUp,
              color: "from-emerald-500 to-teal-600",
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

        {/* Tabs */}
        <motion.div variants={itemVariants}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 border-white/20">
              <TabsTrigger value="overview" className="data-[state=active]:bg-purple-600">
                <BarChart3 className="w-4 h-4 mr-2" />
                Stock Overview
              </TabsTrigger>
              <TabsTrigger value="movements" className="data-[state=active]:bg-purple-600">
                <Clock className="w-4 h-4 mr-2" />
                Stock Movements
              </TabsTrigger>
            </TabsList>

            {/* Stock Overview Tab */}
            <TabsContent value="overview" className="space-y-6 mt-6">
              {/* Search and Filters */}
              <div className="flex items-center gap-4 flex-wrap">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-[180px] bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Software">Software</SelectItem>
                    <SelectItem value="Hardware">Hardware</SelectItem>
                    <SelectItem value="Services">Services</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant={showLowStockOnly ? "default" : "outline"}
                  onClick={() => setShowLowStockOnly(!showLowStockOnly)}
                  className={
                    showLowStockOnly
                      ? "bg-orange-600 hover:bg-orange-700"
                      : "border-white/20 text-white hover:bg-white/10"
                  }
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Low Stock Only
                </Button>
              </div>

              {/* Stock Table */}
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                </div>
              ) : filteredItems.length === 0 ? (
                <Card className="border-0 bg-white/5 backdrop-blur-xl">
                  <CardContent className="py-20 text-center">
                    <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No stock data found</h3>
                    <p className="text-gray-400">
                      {showLowStockOnly
                        ? "No items with low stock"
                        : "Add items to your inventory to track stock levels"}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-0 bg-white/5 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Package className="w-5 h-5 text-purple-400" />
                      Stock Levels ({filteredItems.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-white/10 hover:bg-white/5">
                            <TableHead className="text-gray-300">Item</TableHead>
                            <TableHead className="text-gray-300">Category</TableHead>
                            <TableHead className="text-gray-300">Current Stock</TableHead>
                            <TableHead className="text-gray-300">Reorder Level</TableHead>
                            <TableHead className="text-gray-300">Min Level</TableHead>
                            <TableHead className="text-gray-300">Unit Price</TableHead>
                            <TableHead className="text-gray-300">Stock Value</TableHead>
                            <TableHead className="text-gray-300">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredItems.map((item, index) => (
                            <motion.tr
                              key={item._id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                              className="border-white/10 hover:bg-white/5 transition-colors"
                            >
                              <TableCell>
                                <div className="text-white font-medium">{item.name}</div>
                                <div className="text-xs text-gray-400">{item.unit}</div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className="border-blue-500/30 text-blue-400 bg-blue-500/10"
                                >
                                  {item.category}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="text-white font-medium">
                                  {item.stockQuantity.toLocaleString()} {item.unit}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-gray-400">
                                  {item.reorderLevel} {item.unit}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-gray-400">
                                  {item.minStockLevel} {item.unit}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-white">{formatPrice(item.price)}</div>
                              </TableCell>
                              <TableCell>
                                <div className="text-white font-medium">
                                  {formatPrice(item.stockQuantity * item.price)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className={getStockStatusColor(item.stockStatus)}
                                >
                                  {item.stockStatus}
                                </Badge>
                              </TableCell>
                            </motion.tr>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Stock Movements Tab */}
            <TabsContent value="movements" className="space-y-6 mt-6">
              {/* Filters */}
              <div className="flex items-center gap-4">
                <Select value={movementTypeFilter} onValueChange={setMovementTypeFilter}>
                  <SelectTrigger className="w-[180px] bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Transaction Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="IN">Stock In</SelectItem>
                    <SelectItem value="OUT">Stock Out</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Movements Table */}
              {movementsLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
                </div>
              ) : movements.length === 0 ? (
                <Card className="border-0 bg-white/5 backdrop-blur-xl">
                  <CardContent className="py-20 text-center">
                    <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No movements found</h3>
                    <p className="text-gray-400">Stock movements will appear here</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-0 bg-white/5 backdrop-blur-xl">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Clock className="w-5 h-5 text-purple-400" />
                      Stock Movements ({movements.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow className="border-white/10 hover:bg-white/5">
                            <TableHead className="text-gray-300">Date</TableHead>
                            <TableHead className="text-gray-300">Item</TableHead>
                            <TableHead className="text-gray-300">Type</TableHead>
                            <TableHead className="text-gray-300">Quantity</TableHead>
                            <TableHead className="text-gray-300">Balance</TableHead>
                            <TableHead className="text-gray-300">Reference</TableHead>
                            <TableHead className="text-gray-300">Remarks</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {movements.map((movement, index) => (
                            <motion.tr
                              key={movement._id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
                              className="border-white/10 hover:bg-white/5 transition-colors"
                            >
                              <TableCell>
                                <div className="text-white text-sm">
                                  {formatDate(movement.date)}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-white font-medium">
                                  {movement.itemId.name}
                                </div>
                                <div className="text-xs text-gray-400">{movement.itemId.unit}</div>
                              </TableCell>
                              <TableCell>
                                {movement.transactionType === "IN" ? (
                                  <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                    <ArrowUpCircle className="w-3 h-3 mr-1" />
                                    IN
                                  </Badge>
                                ) : (
                                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                                    <ArrowDownCircle className="w-3 h-3 mr-1" />
                                    OUT
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>
                                <div className="text-white font-medium">
                                  {movement.quantity.toLocaleString()} {movement.itemId.unit}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-white">
                                  {movement.balance.toLocaleString()} {movement.itemId.unit}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-gray-400 text-sm">{movement.reference}</div>
                                <div className="text-xs text-gray-500">{movement.referenceType}</div>
                              </TableCell>
                              <TableCell>
                                <div className="text-gray-400 text-sm max-w-xs truncate">
                                  {movement.remarks || "-"}
                                </div>
                              </TableCell>
                            </motion.tr>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </motion.div>
    </div>
  )
}

