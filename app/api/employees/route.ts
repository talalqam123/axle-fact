import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Employee from "@/models/Employee"
import Activity from "@/models/Activity"
import { generateEmployeeId } from "@/lib/id-generator"

// GET - Fetch all employees with optional search and pagination
export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const status = searchParams.get("status")
    const department = searchParams.get("department")
    const employmentType = searchParams.get("employmentType")

    // Build query
    const query: any = { userId: session.user.id }

    if (search) {
      query.$or = [
        { employeeId: { $regex: search, $options: "i" } },
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { position: { $regex: search, $options: "i" } },
      ]
    }

    if (status) {
      query.status = status
    }

    if (department) {
      query.department = department
    }

    if (employmentType) {
      query.employmentType = employmentType
    }

    // Execute query with pagination
    const skip = (page - 1) * limit
    const [employees, total] = await Promise.all([
      Employee.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Employee.countDocuments(query),
    ])

    return NextResponse.json({
      success: true,
      data: employees,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error("Error fetching employees:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

// POST - Create new employee
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const body = await request.json()
    const {
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      city,
      state,
      zipCode,
      country,
      department,
      position,
      employmentType,
      joiningDate,
      financial,
      timing,
      emergencyContactName,
      emergencyContactPhone,
      notes,
      status,
    } = body

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !position || !employmentType || !joiningDate || !financial || !timing) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: firstName, lastName, email, phone, position, employmentType, joiningDate, financial, and timing are required.",
        },
        { status: 400 }
      )
    }

    // Generate employee ID
    const employeeId = await generateEmployeeId()

    // Create employee
    const employee = await Employee.create({
      employeeId,
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      gender,
      address,
      city,
      state,
      zipCode,
      country,
      department,
      position,
      employmentType,
      joiningDate: new Date(joiningDate),
      financial,
      timing,
      emergencyContactName,
      emergencyContactPhone,
      status: status || "Active",
      notes,
      userId: session.user.id,
      createdBy: session.user.name,
    })

    // Log activity
    try {
      await Activity.create({
        action: `Employee ${employeeId} (${firstName} ${lastName}) added`,
        client: `${firstName} ${lastName}`,
        type: "employee",
        userId: session.user.id,
        metadata: { employeeId: employee._id, employeeNumber: employeeId },
      })
    } catch (activityError) {
      console.error("Failed to log activity:", activityError)
    }

    return NextResponse.json(
      {
        success: true,
        data: employee,
        message: "Employee created successfully",
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Error creating employee:", error)

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((err: any) => err.message)
      return NextResponse.json({ success: false, error: messages.join(", ") }, { status: 400 })
    }

    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, error: "An employee with this email already exists" },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}



