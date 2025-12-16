import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Attendance from "@/models/Attendance"
import Employee from "@/models/Employee"
import Activity from "@/models/Activity"

// GET - Fetch attendance records with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date")
    const employeeId = searchParams.get("employeeId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const status = searchParams.get("status")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")

    // Build query
    const query: any = { userId: session.user.id }

    if (date) {
      const targetDate = new Date(date)
      targetDate.setHours(0, 0, 0, 0)
      const nextDate = new Date(targetDate)
      nextDate.setDate(nextDate.getDate() + 1)
      query.date = { $gte: targetDate, $lt: nextDate }
    }

    if (employeeId) {
      query.employeeId = employeeId
    }

    if (startDate && endDate) {
      const start = new Date(startDate)
      start.setHours(0, 0, 0, 0)
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999)
      query.date = { $gte: start, $lte: end }
    }

    if (status) {
      query.status = status
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [attendanceRecords, total] = await Promise.all([
      Attendance.find(query)
        .sort({ date: -1, employeeName: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Attendance.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: attendanceRecords,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Mark attendance (single or bulk)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const { attendanceRecords } = body

    if (!attendanceRecords || !Array.isArray(attendanceRecords) || attendanceRecords.length === 0) {
      return NextResponse.json(
        { success: false, error: "Attendance records are required" },
        { status: 400 }
      )
    }

    const createdRecords = []
    const errors = []

    for (const record of attendanceRecords) {
      try {
        const {
          employeeId,
          date,
          status,
          checkInTime,
          checkOutTime,
          workHours,
          overtimeHours,
          leaveType,
          notes,
        } = record

        // Fetch employee details
        const employee = await Employee.findOne({
          _id: employeeId,
          userId: session.user.id,
        })

        if (!employee) {
          errors.push(`Employee not found: ${employeeId}`)
          continue
        }

        // Check if attendance already exists for this date
        const existingAttendance = await Attendance.findOne({
          employeeId,
          date: new Date(date),
          userId: session.user.id,
        })

        if (existingAttendance) {
          errors.push(`Attendance already marked for ${employee.firstName} ${employee.lastName} on this date`)
          continue
        }

        // Calculate wage for daily wage workers
        let wageAmount = 0
        const isDailyWage = employee.financial.paymentType === "Daily Wage"
        const dailyWageRate = employee.financial.dailyWageRate || 0

        if (isDailyWage && status === "Present") {
          wageAmount = dailyWageRate
        } else if (isDailyWage && status === "Half Day") {
          wageAmount = dailyWageRate / 2
        }

        // Create attendance record
        const attendance = await Attendance.create({
          employeeId: employee._id,
          employeeName: `${employee.firstName} ${employee.lastName}`,
          employeeNumber: employee.employeeId,
          date: new Date(date),
          status,
          checkInTime: checkInTime || undefined,
          checkOutTime: checkOutTime || undefined,
          workHours: workHours || 0,
          overtimeHours: overtimeHours || 0,
          isDailyWage,
          dailyWageRate: isDailyWage ? dailyWageRate : undefined,
          wageAmount,
          leaveType: leaveType || undefined,
          notes: notes || undefined,
          markedBy: session.user.name,
          userId: session.user.id,
        })

        createdRecords.push(attendance)
      } catch (err: any) {
        errors.push(`Error for employee ${record.employeeId}: ${err.message}`)
      }
    }

    // Log activity
    if (createdRecords.length > 0) {
      try {
        await Activity.create({
          action: `Attendance marked for ${createdRecords.length} employee(s)`,
          client: `${createdRecords.length} employees`,
          type: "attendance",
          userId: session.user.id,
          metadata: { count: createdRecords.length },
        })
      } catch (activityError) {
        console.error("Failed to log activity:", activityError)
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: createdRecords,
        errors: errors.length > 0 ? errors : undefined,
        message: `Attendance marked for ${createdRecords.length} employee(s)${errors.length > 0 ? ` (${errors.length} errors)` : ""}`,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error marking attendance:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}


