"use client"

import { useState, useEffect } from "react"
import { Loader2, User, DollarSign, Clock, Check } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "@/components/toast-system"

interface AddEmployeeModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const WORKING_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export function AddEmployeeModal({ open, onClose, onSuccess }: AddEmployeeModalProps) {
  const [loading, setLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)

  // Step 1: Personal Information
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [gender, setGender] = useState("")
  const [address, setAddress] = useState("")
  const [city, setCity] = useState("")
  const [state, setState] = useState("")
  const [zipCode, setZipCode] = useState("")
  const [country, setCountry] = useState("USA")
  const [department, setDepartment] = useState("")
  const [position, setPosition] = useState("")
  const [employmentType, setEmploymentType] = useState("")
  const [joiningDate, setJoiningDate] = useState("")
  const [emergencyContactName, setEmergencyContactName] = useState("")
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("")

  // Step 2: Financial Information
  const [paymentType, setPaymentType] = useState<"Salary" | "Daily Wage">("Salary")
  const [salary, setSalary] = useState("")
  const [dailyWageRate, setDailyWageRate] = useState("")
  const [currency, setCurrency] = useState("USD")
  const [paymentFrequency, setPaymentFrequency] = useState("Monthly")
  const [bankName, setBankName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [taxId, setTaxId] = useState("")

  // Step 3: Timing Information
  const [workingDays, setWorkingDays] = useState<string[]>(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
  const [startTime, setStartTime] = useState("09:00")
  const [endTime, setEndTime] = useState("17:00")
  const [breakDuration, setBreakDuration] = useState("60")
  const [shiftType, setShiftType] = useState("Day")

  const [notes, setNotes] = useState("")

  const steps = [
    { number: 1, title: "Personal Info", icon: User },
    { number: 2, title: "Financial", icon: DollarSign },
    { number: 3, title: "Timing", icon: Clock },
  ]

  // Toggle working day
  const toggleWorkingDay = (day: string) => {
    setWorkingDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    )
  }

  // Validate current step
  const validateStep = () => {
    if (currentStep === 1) {
      if (!firstName || !lastName || !email || !phone || !position || !employmentType || !joiningDate) {
        toast.error("Validation Error", "Please fill in all required fields")
        return false
      }
      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        toast.error("Validation Error", "Please enter a valid email address")
        return false
      }
    }

    if (currentStep === 2) {
      if (paymentType === "Salary") {
        if (!salary || parseFloat(salary) <= 0) {
          toast.error("Validation Error", "Please enter a valid salary")
          return false
        }
      } else {
        if (!dailyWageRate || parseFloat(dailyWageRate) <= 0) {
          toast.error("Validation Error", "Please enter a valid daily wage rate")
          return false
        }
      }
    }

    if (currentStep === 3) {
      if (workingDays.length === 0) {
        toast.error("Validation Error", "Please select at least one working day")
        return false
      }
      if (!startTime || !endTime) {
        toast.error("Validation Error", "Please enter start and end times")
        return false
      }
    }

    return true
  }

  // Next step
  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 3))
    }
  }

  // Previous step
  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  // Submit form
  const handleSubmit = async () => {
    if (!validateStep()) return

    try {
      setLoading(true)

      const response = await fetch("/api/employees", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          dateOfBirth: dateOfBirth || undefined,
          gender: gender || undefined,
          address: address || undefined,
          city: city || undefined,
          state: state || undefined,
          zipCode: zipCode || undefined,
          country,
          department: department || undefined,
          position,
          employmentType,
          joiningDate,
          financial: {
            paymentType,
            salary: paymentType === "Salary" ? parseFloat(salary) : undefined,
            dailyWageRate: paymentType === "Daily Wage" ? parseFloat(dailyWageRate) : undefined,
            currency,
            paymentFrequency,
            bankName: bankName || undefined,
            accountNumber: accountNumber || undefined,
            taxId: taxId || undefined,
          },
          timing: {
            workingDays,
            startTime,
            endTime,
            breakDuration: parseInt(breakDuration),
            shiftType,
          },
          emergencyContactName: emergencyContactName || undefined,
          emergencyContactPhone: emergencyContactPhone || undefined,
          notes: notes || undefined,
          status: "Active",
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast.success("Success", `Employee ${data.data.employeeId} created successfully`)
        onSuccess()
        resetForm()
      } else {
        toast.error("Error", data.error || "Failed to create employee")
      }
    } catch (error) {
      console.error("Error creating employee:", error)
      toast.error("Error", "Failed to create employee")
    } finally {
      setLoading(false)
    }
  }

  // Reset form
  const resetForm = () => {
    setCurrentStep(1)
    setFirstName("")
    setLastName("")
    setEmail("")
    setPhone("")
    setDateOfBirth("")
    setGender("")
    setAddress("")
    setCity("")
    setState("")
    setZipCode("")
    setCountry("USA")
    setDepartment("")
    setPosition("")
    setEmploymentType("")
    setJoiningDate("")
    setEmergencyContactName("")
    setEmergencyContactPhone("")
    setPaymentType("Salary")
    setSalary("")
    setDailyWageRate("")
    setCurrency("USD")
    setPaymentFrequency("Monthly")
    setBankName("")
    setAccountNumber("")
    setTaxId("")
    setWorkingDays(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"])
    setStartTime("09:00")
    setEndTime("17:00")
    setBreakDuration("60")
    setShiftType("Day")
    setNotes("")
  }

  useEffect(() => {
    if (!open) {
      resetForm()
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20">
        <DialogHeader>
          <DialogTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5" />
            Add New Employee
          </DialogTitle>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all ${
                    currentStep > step.number
                      ? "bg-green-600 border-green-600"
                      : currentStep === step.number
                      ? "bg-purple-600 border-purple-600"
                      : "bg-slate-700 border-slate-600"
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="w-6 h-6 text-white" />
                  ) : (
                    <step.icon className="w-6 h-6 text-white" />
                  )}
                </div>
                <span
                  className={`mt-2 text-sm font-medium ${
                    currentStep >= step.number ? "text-white" : "text-gray-400"
                  }`}
                >
                  {step.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-2 transition-all ${
                    currentStep > step.number ? "bg-green-600" : "bg-slate-600"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Personal Information */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white mb-4">Personal Information</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-purple-200">
                  First Name *
                </Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="John"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-purple-200">
                  Last Name *
                </Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-purple-200">
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="text-purple-200">
                  Phone *
                </Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="+1234567890"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth" className="text-purple-200">
                  Date of Birth
                </Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" className="text-purple-200">
                  Gender
                </Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger className="bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="Male" className="text-white">Male</SelectItem>
                    <SelectItem value="Female" className="text-white">Female</SelectItem>
                    <SelectItem value="Other" className="text-white">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-purple-200">
                Address
              </Label>
              <Input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                placeholder="123 Main St"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city" className="text-purple-200">
                  City
                </Label>
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="New York"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="state" className="text-purple-200">
                  State
                </Label>
                <Input
                  id="state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="NY"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="zipCode" className="text-purple-200">
                  Zip Code
                </Label>
                <Input
                  id="zipCode"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="10001"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department" className="text-purple-200">
                  Department
                </Label>
                <Input
                  id="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="Engineering"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="position" className="text-purple-200">
                  Position *
                </Label>
                <Input
                  id="position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="Software Engineer"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employmentType" className="text-purple-200">
                  Employment Type *
                </Label>
                <Select value={employmentType} onValueChange={setEmploymentType}>
                  <SelectTrigger className="bg-white/5 border-white/20 text-white">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="Full-Time" className="text-white">Full-Time</SelectItem>
                    <SelectItem value="Part-Time" className="text-white">Part-Time</SelectItem>
                    <SelectItem value="Contract" className="text-white">Contract</SelectItem>
                    <SelectItem value="Intern" className="text-white">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="joiningDate" className="text-purple-200">
                  Joining Date *
                </Label>
                <Input
                  id="joiningDate"
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyContactName" className="text-purple-200">
                  Emergency Contact Name
                </Label>
                <Input
                  id="emergencyContactName"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="Jane Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyContactPhone" className="text-purple-200">
                  Emergency Contact Phone
                </Label>
                <Input
                  id="emergencyContactPhone"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="+1234567890"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Financial Information */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white mb-4">Financial Information</h3>

            <div className="space-y-2">
              <Label htmlFor="paymentType" className="text-purple-200">
                Payment Type *
              </Label>
              <Select value={paymentType} onValueChange={(v: any) => setPaymentType(v)}>
                <SelectTrigger className="bg-white/5 border-white/20 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-white/20">
                  <SelectItem value="Salary" className="text-white">Salary Based</SelectItem>
                  <SelectItem value="Daily Wage" className="text-white">Daily Wage (Theka)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {paymentType === "Salary" ? (
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="salary" className="text-purple-200">
                    Salary *
                  </Label>
                  <Input
                    id="salary"
                    type="number"
                    min="0"
                    step="0.01"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="bg-white/5 border-white/20 text-white"
                    placeholder="50000"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency" className="text-purple-200">
                    Currency
                  </Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="bg-white/5 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-white/20">
                      <SelectItem value="USD" className="text-white">USD</SelectItem>
                      <SelectItem value="EUR" className="text-white">EUR</SelectItem>
                      <SelectItem value="GBP" className="text-white">GBP</SelectItem>
                      <SelectItem value="INR" className="text-white">INR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="dailyWageRate" className="text-purple-200">
                    Daily Wage Rate *
                  </Label>
                  <Input
                    id="dailyWageRate"
                    type="number"
                    min="0"
                    step="0.01"
                    value={dailyWageRate}
                    onChange={(e) => setDailyWageRate(e.target.value)}
                    className="bg-white/5 border-white/20 text-white"
                    placeholder="500"
                  />
                  <p className="text-xs text-purple-300">Amount per day</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency" className="text-purple-200">
                    Currency
                  </Label>
                  <Select value={currency} onValueChange={setCurrency}>
                    <SelectTrigger className="bg-white/5 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-white/20">
                      <SelectItem value="USD" className="text-white">USD</SelectItem>
                      <SelectItem value="EUR" className="text-white">EUR</SelectItem>
                      <SelectItem value="GBP" className="text-white">GBP</SelectItem>
                      <SelectItem value="INR" className="text-white">INR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {paymentType === "Salary" && (
              <div className="space-y-2">
                <Label htmlFor="paymentFrequency" className="text-purple-200">
                  Payment Frequency
                </Label>
                <Select value={paymentFrequency} onValueChange={setPaymentFrequency}>
                  <SelectTrigger className="bg-white/5 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="Monthly" className="text-white">Monthly</SelectItem>
                    <SelectItem value="Bi-Weekly" className="text-white">Bi-Weekly</SelectItem>
                    <SelectItem value="Weekly" className="text-white">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="bankName" className="text-purple-200">
                Bank Name
              </Label>
              <Input
                id="bankName"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                placeholder="Chase Bank"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountNumber" className="text-purple-200">
                Account Number
              </Label>
              <Input
                id="accountNumber"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                placeholder="****1234"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxId" className="text-purple-200">
                Tax ID / SSN
              </Label>
              <Input
                id="taxId"
                value={taxId}
                onChange={(e) => setTaxId(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                placeholder="XXX-XX-XXXX"
              />
            </div>
          </div>
        )}

        {/* Step 3: Timing Information */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-white mb-4">Timing Information</h3>

            <div className="space-y-2">
              <Label className="text-purple-200">Working Days *</Label>
              <div className="grid grid-cols-4 gap-3">
                {WORKING_DAYS.map((day) => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox
                      id={day}
                      checked={workingDays.includes(day)}
                      onCheckedChange={() => toggleWorkingDay(day)}
                      className="border-white/20"
                    />
                    <label
                      htmlFor={day}
                      className="text-sm text-purple-200 cursor-pointer"
                    >
                      {day.slice(0, 3)}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="text-purple-200">
                  Start Time *
                </Label>
                <Input
                  id="startTime"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="text-purple-200">
                  End Time *
                </Label>
                <Input
                  id="endTime"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="breakDuration" className="text-purple-200">
                  Break Duration (minutes)
                </Label>
                <Input
                  id="breakDuration"
                  type="number"
                  min="0"
                  value={breakDuration}
                  onChange={(e) => setBreakDuration(e.target.value)}
                  className="bg-white/5 border-white/20 text-white"
                  placeholder="60"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="shiftType" className="text-purple-200">
                  Shift Type
                </Label>
                <Select value={shiftType} onValueChange={setShiftType}>
                  <SelectTrigger className="bg-white/5 border-white/20 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-white/20">
                    <SelectItem value="Day" className="text-white">Day Shift</SelectItem>
                    <SelectItem value="Night" className="text-white">Night Shift</SelectItem>
                    <SelectItem value="Rotating" className="text-white">Rotating Shift</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes" className="text-purple-200">
                Additional Notes
              </Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-white/5 border-white/20 text-white"
                placeholder="Any additional information..."
              />
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={currentStep === 1 ? onClose : handlePrevious}
            className="border-white/20 text-white hover:bg-white/10"
            disabled={loading}
          >
            {currentStep === 1 ? "Cancel" : "Previous"}
          </Button>

          {currentStep < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              Next
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Employee"
              )}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}



