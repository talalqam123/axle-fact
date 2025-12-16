import connectDB from "./mongodb"
import Contract from "@/models/Contract"
import GatePass from "@/models/GatePass"
import ProductionNode from "@/models/ProductionNode"
import Employee from "@/models/Employee"

/**
 * Generate a date-based ID in format: PREFIX-YYYYMMDD-NNN
 * Examples: CT-20251024-001, GP-20251024-002
 */
export async function generateContractId(): Promise<string> {
  await connectDB()
  
  const today = new Date()
  const dateStr = formatDateForId(today)
  const prefix = "CT"
  const pattern = `${prefix}-${dateStr}`
  
  // Find the highest sequence number for today
  const lastContract = await Contract.findOne({
    contractId: new RegExp(`^${pattern}-\\d{3}$`)
  })
    .sort({ contractId: -1 })
    .select('contractId')
    .lean()
  
  let sequence = 1
  
  if (lastContract) {
    // Extract the sequence number from the last ID
    const match = lastContract.contractId.match(/-(\d{3})$/)
    if (match) {
      sequence = parseInt(match[1], 10) + 1
    }
  }
  
  // Format sequence with leading zeros (001, 002, etc.)
  const sequenceStr = sequence.toString().padStart(3, '0')
  
  return `${pattern}-${sequenceStr}`
}

/**
 * Generate a date-based Gate Pass ID in format: GP-YYYYMMDD-NNN
 */
export async function generateGatePassId(): Promise<string> {
  await connectDB()
  
  const today = new Date()
  const dateStr = formatDateForId(today)
  const prefix = "GP"
  const pattern = `${prefix}-${dateStr}`
  
  // Find the highest sequence number for today
  const lastGatePass = await GatePass.findOne({
    gatePassId: new RegExp(`^${pattern}-\\d{3}$`)
  })
    .sort({ gatePassId: -1 })
    .select('gatePassId')
    .lean()
  
  let sequence = 1
  
  if (lastGatePass) {
    // Extract the sequence number from the last ID
    const match = lastGatePass.gatePassId.match(/-(\d{3})$/)
    if (match) {
      sequence = parseInt(match[1], 10) + 1
    }
  }
  
  // Format sequence with leading zeros (001, 002, etc.)
  const sequenceStr = sequence.toString().padStart(3, '0')
  
  return `${pattern}-${sequenceStr}`
}

/**
 * Format date as YYYYMMDD
 */
function formatDateForId(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}${month}${day}`
}

/**
 * Validate Contract ID format
 */
export function isValidContractId(id: string): boolean {
  return /^CT-\d{8}-\d{3}$/.test(id)
}

/**
 * Validate Gate Pass ID format
 */
export function isValidGatePassId(id: string): boolean {
  return /^GP-\d{8}-\d{3}$/.test(id)
}

/**
 * Generate Production Voucher ID in format: COMP-{SHORT_PROCESS}-{YEAR}-{NUMBER}
 * Examples: COMP-FOR-2025-001, COMP-CUT-2025-002
 */
export async function generateProductionVoucherId(process: "forging" | "cutting" | "lap" | "rang"): Promise<string> {
  await connectDB()
  
  // Map process to short form
  const processShortForm: Record<string, string> = {
    forging: "FOR",
    cutting: "CUT",
    lap: "LAP",
    rang: "RNG",
  }
  
  const shortProcess = processShortForm[process]
  const year = new Date().getFullYear()
  const pattern = `COMP-${shortProcess}-${year}`
  
  // Find the highest sequence number for this process and year
  const lastProduction = await ProductionNode.findOne({
    voucherId: new RegExp(`^${pattern}-\\d+$`)
  })
    .sort({ voucherId: -1 })
    .select('voucherId')
    .lean()
  
  let sequence = 1
  
  if (lastProduction) {
    // Extract the sequence number from the last ID
    const match = lastProduction.voucherId.match(/-(\d+)$/)
    if (match) {
      sequence = parseInt(match[1], 10) + 1
    }
  }
  
  // Format sequence with leading zeros (001, 002, etc.)
  const sequenceStr = sequence.toString().padStart(3, '0')
  
  return `${pattern}-${sequenceStr}`
}

/**
 * Validate Production Voucher ID format
 */
export function isValidProductionVoucherId(id: string): boolean {
  return /^COMP-(FOR|CUT|LAP|RNG)-\d{4}-\d{3}$/.test(id)
}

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



