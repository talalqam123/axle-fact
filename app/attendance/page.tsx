"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  Calendar,
  Clock,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Save,
  DollarSign,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ParticleBackground } from "@/components/particle-background"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { toast } from "@/components/toast-system"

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

interface Employee {
  _id: string
  employeeId: string
  firstName: string
  lastName: string
  position: string
  financial: {
    paymentType: "Salary" | "Daily Wage"
    dailyWageRate?: number
    currency: string
  }
}

interface AttendanceRecord {
  employeeId: string
  status: "Present" | "Absent" | "Half Day" | "Leave" | "Holiday" | "Weekend"
  checkInTime?: string
  checkOutTime?: string
  workHours?: number
  leaveType?: string
  notes?: string
}

export default function AttendanceMarking() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceRecord>>({})
  const [existingAttendance, setExistingAttendance] = useState<Record<string, any>>({})

  // Fetch employees
  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/employees?status=Active&limit=1000")
      const data = await response.json()

      if (data.success) {
        setEmployees(data.data)
        // Initialize attendance records
        const initialRecords: Record<string, AttendanceRecord> = {}
        data.data.forEach((emp: Employee) => {
          initialRecords[emp._id] = {
            employeeId: emp._id,
            status: "Absent",
          }
        })
        setAttendanceRecords(initialRecords)
      } else {
        toast.error("Error", "Failed to load employees")
      }
    } catch (error) {
      console.error("Error fetching employees:", error)
      toast.error("Error", "Failed to load employees")
    } finally {
      setLoading(false)
    }
  }

  // Fetch existing attendance for selected date
  const fetchExistingAttendance = async () => {
    try {
      const response = await fetch(`/api/attendance?date=${selectedDate}`)
      const data = await response.json()

      if (data.success) {
        const existing: Record<string, any> = {}
        data.data.forEach((record: any) => {
          existing[record.employeeId] = record
        })
        setExistingAttendance(existing)

        // Pre-fill attendance records
        const updatedRecords = { ...attendanceRecords }
        data.data.forEach((record: any) => {
          updatedRecords[record.employeeId] = {
            employeeId: record.employeeId,
            status: record.status,
            checkInTime: record.checkInTime || "",
            checkOutTime: record.checkOutTime || "",
            workHours: record.workHours || 0,
            leaveType: record.leaveType || "",
            notes: record.notes || "",
          }
        })
        setAttendanceRecords(updatedRecords)
      }
    } catch (error) {
      console.error("Error fetching existing attendance:", error)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  useEffect(() => {
    if (selectedDate && employees.length > 0) {
      fetchExistingAttendance()
    }
  }, [selectedDate, employees.length])

  // Update attendance record
  const updateAttendance = (employeeId: string, field: string, value: any) => {
    setAttendanceRecords(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [field]: value,
      },
    }))
  }

  // Save attendance
  const handleSave = async () => {
    try {
      setSaving(true)

      const recordsToSave = Object.values(attendanceRecords).map(record => ({
        employeeId: record.employeeId,
        date: selectedDate,
        status: record.status,
        checkInTime: record.checkInTime || undefined,
        checkOutTime: record.checkOutTime || undefined,
        workHours: record.workHours || 0,
        overtimeHours: 0,
        leaveType: record.leaveType || undefined,
        notes: record.notes || undefined,
      }))

      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          attendanceRecords: recordsToSave,
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Success", data.message || "Attendance marked successfully")
        fetchExistingAttendance()
      } else {
        toast.error("Error", data.error || "Failed to mark attendance")
      }
    } catch (error) {
      console.error("Error saving attendance:", error)
      toast.error("Error", "Failed to mark attendance")
    } finally {
      setSaving(false)
    }
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    const variants: Record<string, { bg: string; icon: any }> = {
      Present: { bg: "bg-green-500", icon: CheckCircle },
      Absent: { bg: "bg-red-500", icon: XCircle },
      "Half Day": { bg: "bg-yellow-500", icon: AlertCircle },
      Leave: { bg: "bg-blue-500", icon: AlertCircle },
      Holiday: { bg: "bg-purple-500", icon: Calendar },
      Weekend: { bg: "bg-gray-500", icon: Calendar },
    }

    const variant = variants[status] || variants.Absent
    const Icon = variant.icon

    return (
      <Badge className={`${variant.bg} text-white flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status}
      </Badge>
    )
  }

  // Calculate wage for daily wage worker
  const calculateWage = (employee: Employee, status: string) => {
    if (employee.financial.paymentType !== "Daily Wage" || !employee.financial.dailyWageRate) {
      return null
    }

    const rate = employee.financial.dailyWageRate
    if (status === "Present") return rate
    if (status === "Half Day") return rate / 2
    return 0
  }

  // Filter employees
  const [filterType, setFilterType] = useState<"all" | "salary" | "daily">("all")
  const filteredEmployees = employees.filter(emp => {
    if (filterType === "all") return true
    if (filterType === "salary") return emp.financial.paymentType === "Salary"
    if (filterType === "daily") return emp.financial.paymentType === "Daily Wage"
    return true
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <ParticleBackground />
      
      <BreadcrumbNav items={[{ label: "HRM", href: "/hrm" }, { label: "Attendance", href: "/attendance" }]} />

      <motion.div
        className="max-w-7xl mx-auto space-y-6 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Mark Attendance</h1>
            <p className="text-purple-200">Record daily attendance for employees</p>
          </div>
        </motion.div>

        {/* Date Selection & Filters */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardContent className="pt-6">
              <div className="flex gap-4 flex-wrap items-end">
                <div className="space-y-2">
                  <Label className="text-purple-200">Select Date</Label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-white/5 border-white/20 text-white"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-purple-200">Filter by Type</Label>
                  <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
                    <SelectTrigger className="bg-white/5 border-white/20 text-white w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-white/20">
                      <SelectItem value="all" className="text-white">All Employees</SelectItem>
                      <SelectItem value="salary" className="text-white">Salary Based</SelectItem>
                      <SelectItem value="daily" className="text-white">Daily Wage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleSave}
                  disabled={saving || loading}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Attendance
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Attendance Table */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="h-5 w-5" />
                Employees ({filteredEmployees.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className="text-center py-8 text-purple-200">
                  No employees found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-white/20 hover:bg-white/5">
                        <TableHead className="text-purple-200">Employee ID</TableHead>
                        <TableHead className="text-purple-200">Name</TableHead>
                        <TableHead className="text-purple-200">Position</TableHead>
                        <TableHead className="text-purple-200">Type</TableHead>
                        <TableHead className="text-purple-200">Status *</TableHead>
                        <TableHead className="text-purple-200">Check In</TableHead>
                        <TableHead className="text-purple-200">Check Out</TableHead>
                        <TableHead className="text-purple-200">Hours</TableHead>
                        <TableHead className="text-purple-200">Wage</TableHead>
                        <TableHead className="text-purple-200">Leave Type</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEmployees.map((employee) => {
                        const record = attendanceRecords[employee._id] || { employeeId: employee._id, status: "Absent" }
                        const wage = calculateWage(employee, record.status)
                        const isExisting = existingAttendance[employee._id]

                        return (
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
                            <TableCell>
                              <Badge className={employee.financial.paymentType === "Daily Wage" ? "bg-orange-500" : "bg-blue-500"}>
                                {employee.financial.paymentType}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={record.status}
                                onValueChange={(value) => updateAttendance(employee._id, "status", value)}
                              >
                                <SelectTrigger className="bg-white/5 border-white/20 text-white w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-white/20">
                                  <SelectItem value="Present" className="text-white">Present</SelectItem>
                                  <SelectItem value="Absent" className="text-white">Absent</SelectItem>
                                  <SelectItem value="Half Day" className="text-white">Half Day</SelectItem>
                                  <SelectItem value="Leave" className="text-white">Leave</SelectItem>
                                  <SelectItem value="Holiday" className="text-white">Holiday</SelectItem>
                                  <SelectItem value="Weekend" className="text-white">Weekend</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input
                                type="time"
                                value={record.checkInTime || ""}
                                onChange={(e) => updateAttendance(employee._id, "checkInTime", e.target.value)}
                                className="bg-white/5 border-white/20 text-white w-28"
                                disabled={record.status === "Absent" || record.status === "Leave"}
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="time"
                                value={record.checkOutTime || ""}
                                onChange={(e) => updateAttendance(employee._id, "checkOutTime", e.target.value)}
                                className="bg-white/5 border-white/20 text-white w-28"
                                disabled={record.status === "Absent" || record.status === "Leave"}
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                min="0"
                                step="0.5"
                                value={record.workHours || 0}
                                onChange={(e) => updateAttendance(employee._id, "workHours", parseFloat(e.target.value) || 0)}
                                className="bg-white/5 border-white/20 text-white w-20"
                                disabled={record.status === "Absent" || record.status === "Leave"}
                              />
                            </TableCell>
                            <TableCell className="text-purple-200">
                              {wage !== null ? (
                                <div className="flex items-center gap-1">
                                  <DollarSign className="h-3 w-3" />
                                  {employee.financial.currency} {wage.toFixed(2)}
                                </div>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                            <TableCell>
                              {record.status === "Leave" ? (
                                <Select
                                  value={record.leaveType || ""}
                                  onValueChange={(value) => updateAttendance(employee._id, "leaveType", value)}
                                >
                                  <SelectTrigger className="bg-white/5 border-white/20 text-white w-32">
                                    <SelectValue placeholder="Type" />
                                  </SelectTrigger>
                                  <SelectContent className="bg-slate-800 border-white/20">
                                    <SelectItem value="Sick Leave" className="text-white">Sick Leave</SelectItem>
                                    <SelectItem value="Casual Leave" className="text-white">Casual Leave</SelectItem>
                                    <SelectItem value="Annual Leave" className="text-white">Annual Leave</SelectItem>
                                    <SelectItem value="Unpaid Leave" className="text-white">Unpaid Leave</SelectItem>
                                  </SelectContent>
                                </Select>
                              ) : (
                                "-"
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}

