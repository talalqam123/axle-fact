import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Attendance from "@/models/Attendance"
import Employee from "@/models/Employee"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// PUT - Update attendance record
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const {
      status,
      checkInTime,
      checkOutTime,
      workHours,
      overtimeHours,
      leaveType,
      notes,
    } = body

    const attendance = await Attendance.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!attendance) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      )
    }

    // Update fields
    if (status) attendance.status = status
    if (checkInTime !== undefined) attendance.checkInTime = checkInTime
    if (checkOutTime !== undefined) attendance.checkOutTime = checkOutTime
    if (workHours !== undefined) attendance.workHours = workHours
    if (overtimeHours !== undefined) attendance.overtimeHours = overtimeHours
    if (leaveType !== undefined) attendance.leaveType = leaveType
    if (notes !== undefined) attendance.notes = notes

    // Recalculate wage for daily wage workers
    if (attendance.isDailyWage && attendance.dailyWageRate) {
      if (status === "Present") {
        attendance.wageAmount = attendance.dailyWageRate
      } else if (status === "Half Day") {
        attendance.wageAmount = attendance.dailyWageRate / 2
      } else {
        attendance.wageAmount = 0
      }
    }

    await attendance.save()

    // Log activity
    try {
      await Activity.create({
        action: `Attendance updated for ${attendance.employeeName}`,
        client: attendance.employeeName,
        type: "attendance",
        userId: session.user.id,
        metadata: { attendanceId: attendance._id, date: attendance.date },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: attendance,
      message: "Attendance updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating attendance:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete attendance record
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const attendance = await Attendance.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!attendance) {
      return NextResponse.json(
        { success: false, error: "Attendance record not found" },
        { status: 404 }
      )
    }

    await Attendance.deleteOne({ _id: new mongoose.Types.ObjectId(params.id) })

    // Log activity
    try {
      await Activity.create({
        action: `Attendance deleted for ${attendance.employeeName}`,
        client: attendance.employeeName,
        type: "attendance",
        userId: session.user.id,
        metadata: { date: attendance.date },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: "Attendance deleted successfully",
    })
  } catch (error) {
    console.error("Error deleting attendance:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}


