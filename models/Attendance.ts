import mongoose, { Schema, Document, Model } from "mongoose"

export interface IAttendance extends Document {
  _id: string
  employeeId: mongoose.Types.ObjectId
  employeeName: string
  employeeNumber: string
  date: Date
  status: "Present" | "Absent" | "Half Day" | "Leave" | "Holiday" | "Weekend"
  checkInTime?: string
  checkOutTime?: string
  workHours?: number
  overtimeHours?: number
  
  // For Daily Wage Workers
  isDailyWage: boolean
  dailyWageRate?: number
  wageAmount?: number
  
  leavetType?: "Sick Leave" | "Casual Leave" | "Annual Leave" | "Unpaid Leave"
  notes?: string
  markedBy: string
  userId: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: [true, "Employee is required"],
      index: true,
    },
    employeeName: {
      type: String,
      required: [true, "Employee name is required"],
      trim: true,
    },
    employeeNumber: {
      type: String,
      required: [true, "Employee number is required"],
      trim: true,
      index: true,
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      index: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Half Day", "Leave", "Holiday", "Weekend"],
      required: [true, "Status is required"],
      default: "Absent",
      index: true,
    },
    checkInTime: {
      type: String,
      trim: true,
    },
    checkOutTime: {
      type: String,
      trim: true,
    },
    workHours: {
      type: Number,
      min: [0, "Work hours cannot be negative"],
      default: 0,
    },
    overtimeHours: {
      type: Number,
      min: [0, "Overtime hours cannot be negative"],
      default: 0,
    },
    isDailyWage: {
      type: Boolean,
      default: false,
      index: true,
    },
    dailyWageRate: {
      type: Number,
      min: [0, "Daily wage rate cannot be negative"],
    },
    wageAmount: {
      type: Number,
      min: [0, "Wage amount cannot be negative"],
      default: 0,
    },
    leaveType: {
      type: String,
      enum: ["Sick Leave", "Casual Leave", "Annual Leave", "Unpaid Leave"],
    },
    notes: {
      type: String,
      trim: true,
    },
    markedBy: {
      type: String,
      required: [true, "Marked by is required"],
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
)

// Compound indexes for efficient queries
AttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true })
AttendanceSchema.index({ userId: 1, date: -1 })
AttendanceSchema.index({ userId: 1, status: 1 })
AttendanceSchema.index({ date: -1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Attendance
}

const Attendance: Model<IAttendance> = mongoose.models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema)

export default Attendance


