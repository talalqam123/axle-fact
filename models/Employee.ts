import mongoose, { Schema, Document, Model } from "mongoose"

export interface IEmployeeFinancial {
  paymentType: "Salary" | "Daily Wage"
  salary?: number
  dailyWageRate?: number
  currency: string
  paymentFrequency: "Monthly" | "Bi-Weekly" | "Weekly"
  bankName?: string
  accountNumber?: string
  taxId?: string
}

export interface IEmployeeTiming {
  workingDays: string[]
  startTime: string
  endTime: string
  breakDuration?: number
  shiftType: "Day" | "Night" | "Rotating"
}

export interface IEmployee extends Document {
  _id: string
  employeeId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth?: Date
  gender?: "Male" | "Female" | "Other"
  address?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  
  // Employment Details
  department?: string
  position: string
  employmentType: "Full-Time" | "Part-Time" | "Contract" | "Intern"
  joiningDate: Date
  
  // Financial Information
  financial: IEmployeeFinancial
  
  // Timing Information
  timing: IEmployeeTiming
  
  // Additional
  emergencyContactName?: string
  emergencyContactPhone?: string
  photo?: string
  status: "Active" | "Inactive" | "On Leave" | "Terminated"
  notes?: string
  
  userId: mongoose.Types.ObjectId
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

const EmployeeFinancialSchema = new Schema<IEmployeeFinancial>({
  paymentType: {
    type: String,
    enum: ["Salary", "Daily Wage"],
    required: [true, "Payment type is required"],
    default: "Salary",
  },
  salary: {
    type: Number,
    min: [0, "Salary cannot be negative"],
  },
  dailyWageRate: {
    type: Number,
    min: [0, "Daily wage rate cannot be negative"],
  },
  currency: {
    type: String,
    default: "USD",
    trim: true,
  },
  paymentFrequency: {
    type: String,
    enum: ["Monthly", "Bi-Weekly", "Weekly"],
    default: "Monthly",
  },
  bankName: {
    type: String,
    trim: true,
  },
  accountNumber: {
    type: String,
    trim: true,
  },
  taxId: {
    type: String,
    trim: true,
  },
}, { _id: false })

const EmployeeTimingSchema = new Schema<IEmployeeTiming>({
  workingDays: {
    type: [String],
    required: [true, "Working days are required"],
    validate: {
      validator: function(days: string[]) {
        return days && days.length > 0
      },
      message: "At least one working day is required",
    },
  },
  startTime: {
    type: String,
    required: [true, "Start time is required"],
  },
  endTime: {
    type: String,
    required: [true, "End time is required"],
  },
  breakDuration: {
    type: Number,
    default: 60,
    min: [0, "Break duration cannot be negative"],
  },
  shiftType: {
    type: String,
    enum: ["Day", "Night", "Rotating"],
    default: "Day",
  },
}, { _id: false })

const EmployeeSchema = new Schema<IEmployee>(
  {
    employeeId: {
      type: String,
      required: [true, "Employee ID is required"],
      unique: true,
      trim: true,
      index: true,
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      index: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      index: true,
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    zipCode: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
      default: "USA",
    },
    department: {
      type: String,
      trim: true,
    },
    position: {
      type: String,
      required: [true, "Position is required"],
      trim: true,
      index: true,
    },
    employmentType: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Contract", "Intern"],
      required: [true, "Employment type is required"],
      index: true,
    },
    joiningDate: {
      type: Date,
      required: [true, "Joining date is required"],
      index: true,
    },
    financial: {
      type: EmployeeFinancialSchema,
      required: [true, "Financial information is required"],
    },
    timing: {
      type: EmployeeTimingSchema,
      required: [true, "Timing information is required"],
    },
    emergencyContactName: {
      type: String,
      trim: true,
    },
    emergencyContactPhone: {
      type: String,
      trim: true,
    },
    photo: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "On Leave", "Terminated"],
      default: "Active",
      index: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    createdBy: {
      type: String,
      required: [true, "Created by is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

// Compound indexes for efficient queries
EmployeeSchema.index({ firstName: "text", lastName: "text", email: "text" })
EmployeeSchema.index({ userId: 1, status: 1 })
EmployeeSchema.index({ userId: 1, department: 1 })
EmployeeSchema.index({ userId: 1, employmentType: 1 })

// Delete cached model in development to avoid schema conflicts
if (process.env.NODE_ENV !== 'production') {
  delete mongoose.models.Employee
}

const Employee: Model<IEmployee> = mongoose.models.Employee || mongoose.model<IEmployee>("Employee", EmployeeSchema)

export default Employee


