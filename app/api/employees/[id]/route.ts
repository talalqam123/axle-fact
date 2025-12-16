import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Employee from "@/models/Employee"
import Activity from "@/models/Activity"
import mongoose from "mongoose"

// GET - Fetch single employee
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const employee = await Employee.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    }).lean()

    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: employee,
    })
  } catch (error) {
    console.error("Error fetching employee:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// PUT - Update employee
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

    const employee = await Employee.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

    // Update employee fields
    Object.assign(employee, body)
    await employee.save()

    // Log activity
    try {
      await Activity.create({
        action: `Employee ${employee.employeeId} (${employee.firstName} ${employee.lastName}) updated`,
        client: `${employee.firstName} ${employee.lastName}`,
        type: "employee",
        userId: session.user.id,
        metadata: { employeeId: employee._id, employeeNumber: employee.employeeId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      data: employee,
      message: "Employee updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating employee:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// DELETE - Delete employee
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

    const employee = await Employee.findOne({
      _id: new mongoose.Types.ObjectId(params.id),
      userId: session.user.id,
    })

    if (!employee) {
      return NextResponse.json(
        { success: false, error: "Employee not found" },
        { status: 404 }
      )
    }

    // REFERENTIAL INTEGRITY CHECKS
    // Check if employee has any attendance records
    const Attendance = (await import("@/models/Attendance")).default
    const attendanceCount = await Attendance.countDocuments({
      userId: session.user.id,
      employeeId: params.id
    })

    if (attendanceCount > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete employee "${employee.firstName} ${employee.lastName}" (${employee.employeeId}). This employee has ${attendanceCount} attendance record(s). Employees with attendance history cannot be deleted.`
        },
        { status: 400 }
      )
    }

    // All checks passed - safe to delete
    await Employee.deleteOne({ _id: new mongoose.Types.ObjectId(params.id) })

    // Log activity
    try {
      await Activity.create({
        action: `Employee ${employee.employeeId} (${employee.firstName} ${employee.lastName}) deleted`,
        client: `${employee.firstName} ${employee.lastName}`,
        type: "employee",
        userId: session.user.id,
        metadata: { employeeNumber: employee.employeeId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json({
      success: true,
      message: `Employee "${employee.firstName} ${employee.lastName}" (${employee.employeeId}) deleted successfully.`,
    })
  } catch (error) {
    console.error("Error deleting employee:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}



