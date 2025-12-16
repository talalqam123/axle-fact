"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  Users,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Loader2,
  UserCheck,
  UserX,
  Clock,
  DollarSign,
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
import { AddEmployeeModal } from "@/components/add-employee-modal"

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

export default function HRMManagement() {
  const [employees, setEmployees] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (statusFilter !== "all") params.append("status", statusFilter)
      
      const response = await fetch(`/api/employees?${params}`)
      const data = await response.json()

      if (data.success) {
        setEmployees(data.data)
      } else {
        toast.error("Error", data.error || "Failed to load employees")
      }
    } catch (error) {
      console.error("Error fetching employees:", error)
      toast.error("Error", "Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [searchTerm, statusFilter])

  // Calculate stats
  const stats = {
    total: employees.length,
    active: employees.filter((e: any) => e.status === "Active").length,
    inactive: employees.filter((e: any) => e.status === "Inactive").length,
    onLeave: employees.filter((e: any) => e.status === "On Leave").length,
  }

  // Delete employee
  const handleDelete = async (employeeId: string, employeeName: string) => {
    if (!confirm(`Are you sure you want to delete ${employeeName}?`)) return

    try {
      setDeleteLoading(employeeId)
      const response = await fetch(`/api/employees/${employeeId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        setEmployees(employees.filter(e => e._id !== employeeId))
        toast.success("Success", "Employee deleted successfully")
      } else {
        toast.error("Error", data.error || "Failed to delete employee")
      }
    } catch (error) {
      console.error("Error deleting employee:", error)
      toast.error("Error", "Failed to delete employee")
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

  // Get status badge
  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      Active: "bg-green-500",
      Inactive: "bg-gray-500",
      "On Leave": "bg-yellow-500",
      Terminated: "bg-red-500",
    }

    return (
      <Badge className={`${variants[status] || "bg-gray-500"} text-white`}>
        {status}
      </Badge>
    )
  }

  // Format salary
  const formatSalary = (financial: any) => {
    if (!financial || !financial.salary) return "N/A"
    return `${financial.currency} ${financial.salary.toLocaleString()}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <ParticleBackground />
      
      <BreadcrumbNav items={[{ label: "HRM", href: "/hrm" }]} />

      <motion.div
        className="max-w-7xl mx-auto space-y-6 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Human Resource Management</h1>
            <p className="text-purple-200">Manage your employees and workforce</p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Employee
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Employees</CardTitle>
              <Users className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Active</CardTitle>
              <UserCheck className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.active}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">On Leave</CardTitle>
              <Clock className="h-4 w-4 text-yellow-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.onLeave}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Inactive</CardTitle>
              <UserX className="h-4 w-4 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.inactive}</div>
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
                      placeholder="Search employees..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-purple-300"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={statusFilter === "all" ? "default" : "outline"}
                    onClick={() => setStatusFilter("all")}
                    className={
                      statusFilter === "all"
                        ? "bg-purple-600 hover:bg-purple-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    All
                  </Button>
                  <Button
                    variant={statusFilter === "Active" ? "default" : "outline"}
                    onClick={() => setStatusFilter("Active")}
                    className={
                      statusFilter === "Active"
                        ? "bg-green-600 hover:bg-green-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Active
                  </Button>
                  <Button
                    variant={statusFilter === "On Leave" ? "default" : "outline"}
                    onClick={() => setStatusFilter("On Leave")}
                    className={
                      statusFilter === "On Leave"
                        ? "bg-yellow-600 hover:bg-yellow-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    On Leave
                  </Button>
                  <Button
                    variant={statusFilter === "Inactive" ? "default" : "outline"}
                    onClick={() => setStatusFilter("Inactive")}
                    className={
                      statusFilter === "Inactive"
                        ? "bg-gray-600 hover:bg-gray-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Inactive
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
              <CardTitle className="text-white">Employee List</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                </div>
              ) : employees.length === 0 ? (
                <div className="text-center py-8 text-purple-200">
                  No employees found. Add your first employee to get started!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-white/20 hover:bg-white/5">
                        <TableHead className="text-purple-200">Employee ID</TableHead>
                        <TableHead className="text-purple-200">Name</TableHead>
                        <TableHead className="text-purple-200">Position</TableHead>
                        <TableHead className="text-purple-200">Department</TableHead>
                        <TableHead className="text-purple-200">Employment Type</TableHead>
                        <TableHead className="text-purple-200">Salary</TableHead>
                        <TableHead className="text-purple-200">Status</TableHead>
                        <TableHead className="text-purple-200">Joining Date</TableHead>
                        <TableHead className="text-purple-200 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {employees.map((employee) => (
                        <TableRow key={employee._id} className="border-white/20 hover:bg-white/5">
                          <TableCell className="font-medium text-white">
                            {employee.employeeId}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {employee.firstName} {employee.lastName}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {employee.position}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {employee.department || "N/A"}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {employee.employmentType}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {formatSalary(employee.financial)}
                            </div>
                          </TableCell>
                          <TableCell>{getStatusBadge(employee.status)}</TableCell>
                          <TableCell className="text-purple-200">
                            {formatDate(employee.joiningDate)}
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
                                <DropdownMenuItem className="text-white hover:bg-white/10">
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-red-400 hover:bg-red-500/10"
                                  onClick={() => handleDelete(employee._id, `${employee.firstName} ${employee.lastName}`)}
                                  disabled={deleteLoading === employee._id}
                                >
                                  {deleteLoading === employee._id ? (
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

      <AddEmployeeModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false)
          fetchEmployees()
        }}
      />
    </div>
  )
}



