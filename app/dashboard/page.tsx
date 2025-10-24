"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import {
  TrendingUp,
  Users,
  Package,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Target,
  Clock,
  PieChart,
  BarChart3,
  LogOut,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { ParticleBackground } from "@/components/particle-background"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import {
  RevenueChart,
  ClientDistributionChart,
  ItemCategoriesChart,
  GrowthTrendChart,
} from "@/components/advanced-charts"
import { FloatingActionButton } from "@/components/floating-action-button"
import { AddClientModal, AddItemModal } from "@/components/modal-system"
import { toast } from "@/components/toast-system"
import { useAuth } from "@/hooks/use-auth"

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

export default function Dashboard() {
  const [showClientModal, setShowClientModal] = useState(false)
  const [showItemModal, setShowItemModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState<any>(null)
  const { user, logout } = useAuth()

  // Fetch dashboard data from API
  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true)
        const response = await fetch("/api/dashboard")
        const result = await response.json()

        if (result.success) {
          setDashboardData(result.data)
        } else {
          toast.error("Error", "Failed to load dashboard data")
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error)
        toast.error("Error", "Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Build KPI data from API response
  const kpiData = dashboardData
    ? [
        {
          title: "Total Revenue",
          value: dashboardData.kpi.totalRevenue,
          change: "+12.5%",
          trend: "up",
          icon: DollarSign,
          color: "from-emerald-500 to-teal-600",
        },
        {
          title: "Active Clients",
          value: dashboardData.kpi.activeClients.toString(),
          change: "+8.2%",
          trend: "up",
          icon: Users,
          color: "from-blue-500 to-cyan-600",
        },
        {
          title: "Items Managed",
          value: dashboardData.kpi.totalItems.toString(),
          change: "+15.7%",
          trend: "up",
          icon: Package,
          color: "from-purple-500 to-pink-600",
        },
        {
          title: "System Performance",
          value: dashboardData.kpi.systemPerformance,
          change: "-0.1%",
          trend: "down",
          icon: Activity,
          color: "from-orange-500 to-red-600",
        },
      ]
    : []

  const recentActivity = dashboardData?.recentActivities || []

  const handleQuickAction = () => {
    toast.info("Quick Actions", "Command palette opened! Press Cmd+K anytime.")
  }

  const handleLogout = () => {
    logout()
    toast.success("Logged Out", "You have been successfully logged out.")
  }

  const refreshDashboard = async () => {
    try {
      const response = await fetch("/api/dashboard")
      const result = await response.json()
      if (result.success) {
        setDashboardData(result.data)
      }
    } catch (error) {
      console.error("Refresh error:", error)
    }
  }

  const handleCloseClientModal = () => {
    setShowClientModal(false)
    refreshDashboard()
  }

  const handleCloseItemModal = () => {
    setShowItemModal(false)
    refreshDashboard()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading dashboard...</p>
        </div>
      </div>
    )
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
              Welcome back, {user?.name}!
            </h1>
            <p className="text-gray-400 mt-2">Real-time system overview and analytics</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
              <Zap className="w-3 h-3 mr-1" />
              System Online
            </Badge>
            <Button
              onClick={handleQuickAction}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
            >
              <Target className="w-4 h-4 mr-2" />
              Quick Actions
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiData.map((kpi, index) => (
            <motion.div
              key={kpi.title}
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="relative overflow-hidden border-0 bg-white/5 backdrop-blur-xl hover:bg-white/10 transition-all cursor-pointer">
                <div className={`absolute inset-0 bg-gradient-to-br ${kpi.color} opacity-10`} />
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/10 to-transparent rounded-full -translate-y-16 translate-x-16" />

                <CardHeader className="relative pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-gray-300">{kpi.title}</CardTitle>
                    <motion.div
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.5 }}
                      className={`p-2 rounded-lg bg-gradient-to-br ${kpi.color} bg-opacity-20`}
                    >
                      <kpi.icon className="w-4 h-4 text-white" />
                    </motion.div>
                  </div>
                </CardHeader>

                <CardContent className="relative">
                  <div className="flex items-end justify-between">
                    <div>
                      <div className="text-2xl font-bold text-white mb-1">{kpi.value}</div>
                      <div
                        className={`flex items-center text-sm ${
                          kpi.trend === "up" ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {kpi.trend === "up" ? (
                          <ArrowUpRight className="w-3 h-3 mr-1" />
                        ) : (
                          <ArrowDownRight className="w-3 h-3 mr-1" />
                        )}
                        {kpi.change}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  Revenue Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RevenueChart />
              </CardContent>
            </Card>
          </motion.div>

          {/* Client Distribution */}
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-cyan-400" />
                  Client Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ClientDistributionChart />
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Secondary Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-400" />
                  Item Categories
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ItemCategoriesChart />
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="border-0 bg-white/5 backdrop-blur-xl">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-orange-400" />
                  Growth Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <GrowthTrendChart />
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants}>
          <Card className="border-0 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                Live Activity Feed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentActivity.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="flex items-start gap-3 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div
                      className={`w-3 h-3 rounded-full mt-2 ${
                        activity.type === "client"
                          ? "bg-blue-400"
                          : activity.type === "invoice"
                            ? "bg-green-400"
                            : activity.type === "payment"
                              ? "bg-emerald-400"
                              : activity.type === "system"
                                ? "bg-purple-400"
                                : "bg-orange-400"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white truncate">{activity.action}</p>
                      <p className="text-xs text-gray-400 truncate">{activity.client}</p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div variants={itemVariants}>
          <Card className="border-0 bg-white/5 backdrop-blur-xl">
            <CardHeader>
              <CardTitle className="text-white">System Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">CPU Usage</span>
                    <span className="text-white">34%</span>
                  </div>
                  <Progress value={34} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Memory</span>
                    <span className="text-white">67%</span>
                  </div>
                  <Progress value={67} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-300">Storage</span>
                    <span className="text-white">45%</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      {/* Floating Action Button */}
      <FloatingActionButton onAddClient={() => setShowClientModal(true)} onAddItem={() => setShowItemModal(true)} />

      {/* Modals */}
      <AddClientModal isOpen={showClientModal} onClose={handleCloseClientModal} />
      <AddItemModal isOpen={showItemModal} onClose={handleCloseItemModal} />
    </div>
  )
}