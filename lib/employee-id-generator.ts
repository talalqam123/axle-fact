import connectDB from "./mongodb"
import Employee from "@/models/Employee"

/**
 * Generate Employee ID in format: EMP-YYYY-NNN
 * Examples: EMP-2025-001, EMP-2025-002
 */
export async function generateEmployeeId(): Promise<string> {
  await connectDB()
  
  const year = new Date().getFullYear()
  const prefix = "EMP"
  const pattern = `${prefix}-${year}`
  
  // Find the highest sequence number for this year
  const lastEmployee = await Employee.findOne({
    employeeId: new RegExp(`^${pattern}-\\d{3}$`)
  })
    .sort({ employeeId: -1 })
    .select('employeeId')
    .lean()
  
  let sequence = 1
  
  if (lastEmployee) {
    // Extract the sequence number from the last ID
    const match = lastEmployee.employeeId.match(/-(\d{3})$/)
    if (match) {
      sequence = parseInt(match[1], 10) + 1
    }
  }
  
  // Format sequence with leading zeros (001, 002, etc.)
  const sequenceStr = sequence.toString().padStart(3, '0')
  
  return `${pattern}-${sequenceStr}`
}

/**
 * Validate Employee ID format
 */
export function isValidEmployeeId(id: string): boolean {
  return /^EMP-\d{4}-\d{3}$/.test(id)
}

// Export existing functions
export { generateContractId, generateGatePassId, generateProductionVoucherId, isValidContractId, isValidGatePassId, isValidProductionVoucherId } from "./id-generator"



