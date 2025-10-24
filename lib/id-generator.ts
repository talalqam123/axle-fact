import connectDB from "./mongodb"
import Contract from "@/models/Contract"
import GatePass from "@/models/GatePass"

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

