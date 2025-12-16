"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect, useCallback } from "react"
import { useAuth } from "@/hooks/use-auth"

// Types
interface Client {
  _id: string
  name: string
  email: string
  phone: string
  category: string
  type: string
  status: string
  revenue: number
  location: string
  createdAt: string
  updatedAt: string
}

interface Item {
  _id: string
  name: string
  category: string
  price: number
  unit: string
  stockQuantity: number
  reorderLevel: number
  minStockLevel: number
  status: string
  description: string
  createdAt: string
  updatedAt: string
}

interface RawMaterial {
  _id: string
  name: string
  category: string
  price: number
  unit: string
  stockQuantity: number
  reorderLevel: number
  minStockLevel: number
  status: string
  description: string
  createdAt: string
  updatedAt: string
}

interface Contract {
  _id: string
  contractId: string
  clientId: string
  clientName: string
  startDate: string
  endDate?: string
  paymentTerms: string
  status: string
  items: any[]
  totalAmount: number
  remarks?: string
  createdAt: string
  updatedAt: string
}

interface GatePass {
  _id: string
  gatePassId: string
  type: string
  date: string
  clientId: string
  clientName: string
  contractId?: string
  contractNumber?: string
  items: any[]
  vehicleNo?: string
  driverName?: string
  purpose: string
  approvedBy?: string
  status: string
  remarks?: string
  createdAt: string
  updatedAt: string
}

interface DashboardData {
  kpi: {
    totalRevenue: string
    totalRevenueRaw: number
    activeClients: number
    totalItems: number
    lowStockItems: number
    systemPerformance: string
  }
  clientDistribution: Array<{ name: string; value: number }>
  itemCategories: Array<{ category: string; count: number }>
  recentActivities: Array<{
    id: string
    action: string
    client: string
    time: string
    type: string
  }>
  monthlyRevenue: Array<{ month: string; revenue: number; clients: number }>
  stats: {
    activeClientsPercentage: string
    lowStockPercentage: string
  }
}

interface DataContextType {
  clients: Client[]
  items: Item[]
  rawMaterials: RawMaterial[]
  contracts: Contract[]
  gatePasses: GatePass[]
  dashboard: DashboardData | null
  loading: boolean
  error: string | null
  refreshAll: () => Promise<void>
  refreshClients: () => Promise<void>
  refreshItems: () => Promise<void>
  refreshRawMaterials: () => Promise<void>
  refreshContracts: () => Promise<void>
  refreshGatePasses: () => Promise<void>
  refreshDashboard: () => Promise<void>
  addClient: (client: Client) => void
  addItem: (item: Item) => void
  addRawMaterial: (rawMaterial: RawMaterial) => void
  addContract: (contract: Contract) => void
  addGatePass: (gatePass: GatePass) => void
  updateClient: (id: string, client: Partial<Client>) => void
  updateItem: (id: string, item: Partial<Item>) => void
  updateRawMaterial: (id: string, rawMaterial: Partial<RawMaterial>) => void
  updateContract: (id: string, contract: Partial<Contract>) => void
  updateGatePass: (id: string, gatePass: Partial<GatePass>) => void
  deleteClient: (id: string) => void
  deleteItem: (id: string) => void
  deleteRawMaterial: (id: string) => void
  deleteContract: (id: string) => void
  deleteGatePass: (id: string) => void
  searchClients: (term: string) => Client[]
  searchItems: (term: string) => Item[]
  searchRawMaterials: (term: string) => RawMaterial[]
  searchContracts: (term: string) => Contract[]
  searchGatePasses: (term: string) => GatePass[]
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [clients, setClients] = useState<Client[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [gatePasses, setGatePasses] = useState<GatePass[]>([])
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch all clients
  const fetchClients = useCallback(async () => {
    try {
      const response = await fetch("/api/clients?limit=1000")
      const data = await response.json()
      if (data.success) {
        setClients(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching clients:", err)
      setError(err.message)
    }
  }, [])

  // Fetch all items
  const fetchItems = useCallback(async () => {
    try {
      const response = await fetch("/api/items?limit=1000")
      const data = await response.json()
      if (data.success) {
        setItems(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching items:", err)
      setError(err.message)
    }
  }, [])

  // Fetch all raw materials
  const fetchRawMaterials = useCallback(async () => {
    try {
      const response = await fetch("/api/raw-materials?limit=1000")
      const data = await response.json()
      if (data.success) {
        setRawMaterials(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching raw materials:", err)
      setError(err.message)
    }
  }, [])

  // Fetch dashboard data
  const fetchDashboard = useCallback(async () => {
    try {
      const response = await fetch("/api/dashboard")
      const data = await response.json()
      if (data.success) {
        setDashboard(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching dashboard:", err)
      setError(err.message)
    }
  }, [])

  // Fetch all contracts
  const fetchContracts = useCallback(async () => {
    try {
      const response = await fetch("/api/contracts?limit=1000")
      const data = await response.json()
      if (data.success) {
        setContracts(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching contracts:", err)
      setError(err.message)
    }
  }, [])

  // Fetch all gate passes
  const fetchGatePasses = useCallback(async () => {
    try {
      const response = await fetch("/api/gatepasses?limit=1000")
      const data = await response.json()
      if (data.success) {
        setGatePasses(data.data)
      } else {
        throw new Error(data.error)
      }
    } catch (err: any) {
      console.error("Error fetching gate passes:", err)
      setError(err.message)
    }
  }, [])

  // Fetch all data at once
  const fetchAllData = useCallback(async () => {
    if (!user) return

    setLoading(true)
    setError(null)

    try {
      await Promise.all([
        fetchClients(),
        fetchItems(),
        fetchRawMaterials(),
        fetchContracts(),
        fetchGatePasses(),
        fetchDashboard(),
      ])
    } catch (err: any) {
      console.error("Error fetching data:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, fetchClients, fetchItems, fetchRawMaterials, fetchContracts, fetchGatePasses, fetchDashboard])

  // Fetch data when user logs in
  useEffect(() => {
    if (user) {
      fetchAllData()
    } else {
      // Clear data on logout
      setClients([])
      setItems([])
      setRawMaterials([])
      setContracts([])
      setGatePasses([])
      setDashboard(null)
    }
  }, [user, fetchAllData])

  // Refresh functions
  const refreshAll = async () => {
    await fetchAllData()
  }

  const refreshClients = async () => {
    await fetchClients()
  }

  const refreshItems = async () => {
    await fetchItems()
  }

  const refreshRawMaterials = async () => {
    await fetchRawMaterials()
  }

  const refreshContracts = async () => {
    await fetchContracts()
  }

  const refreshGatePasses = async () => {
    await fetchGatePasses()
  }

  const refreshDashboard = async () => {
    await fetchDashboard()
  }

  // Optimistic update functions
  const addClient = (client: Client) => {
    setClients((prev) => [client, ...prev])
  }

  const addItem = (item: Item) => {
    setItems((prev) => [item, ...prev])
  }

  const addRawMaterial = (rawMaterial: RawMaterial) => {
    setRawMaterials((prev) => [rawMaterial, ...prev])
  }

  const addContract = (contract: Contract) => {
    setContracts((prev) => [contract, ...prev])
  }

  const addGatePass = (gatePass: GatePass) => {
    setGatePasses((prev) => [gatePass, ...prev])
  }

  const updateClient = (id: string, updatedClient: Partial<Client>) => {
    setClients((prev) => prev.map((client) => (client._id === id ? { ...client, ...updatedClient } : client)))
  }

  const updateItem = (id: string, updatedItem: Partial<Item>) => {
    setItems((prev) => prev.map((item) => (item._id === id ? { ...item, ...updatedItem } : item)))
  }

  const updateRawMaterial = (id: string, updatedRawMaterial: Partial<RawMaterial>) => {
    setRawMaterials((prev) => prev.map((rawMaterial) => (rawMaterial._id === id ? { ...rawMaterial, ...updatedRawMaterial } : rawMaterial)))
  }

  const updateContract = (id: string, updatedContract: Partial<Contract>) => {
    setContracts((prev) => prev.map((contract) => (contract._id === id ? { ...contract, ...updatedContract } : contract)))
  }

  const updateGatePass = (id: string, updatedGatePass: Partial<GatePass>) => {
    setGatePasses((prev) => prev.map((gatePass) => (gatePass._id === id ? { ...gatePass, ...updatedGatePass } : gatePass)))
  }

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((client) => client._id !== id))
  }

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item._id !== id))
  }

  const deleteRawMaterial = (id: string) => {
    setRawMaterials((prev) => prev.filter((rawMaterial) => rawMaterial._id !== id))
  }

  const deleteContract = (id: string) => {
    setContracts((prev) => prev.filter((contract) => contract._id !== id))
  }

  const deleteGatePass = (id: string) => {
    setGatePasses((prev) => prev.filter((gatePass) => gatePass._id !== id))
  }

  // Search functions
  const searchClients = (term: string) => {
    if (!term) return clients
    const lowerTerm = term.toLowerCase()
    return clients.filter(
      (client) =>
        client.name.toLowerCase().includes(lowerTerm) ||
        client.email.toLowerCase().includes(lowerTerm) ||
        client.type.toLowerCase().includes(lowerTerm),
    )
  }

  const searchItems = (term: string) => {
    if (!term) return items
    const lowerTerm = term.toLowerCase()
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerTerm) ||
        item.description.toLowerCase().includes(lowerTerm),
    )
  }

  const searchRawMaterials = (term: string) => {
    if (!term) return rawMaterials
    const lowerTerm = term.toLowerCase()
    return rawMaterials.filter(
      (rawMaterial) =>
        rawMaterial.name.toLowerCase().includes(lowerTerm) ||
        rawMaterial.description.toLowerCase().includes(lowerTerm),
    )
  }

  const searchContracts = (term: string) => {
    if (!term) return contracts
    const lowerTerm = term.toLowerCase()
    return contracts.filter(
      (contract) =>
        contract.contractId.toLowerCase().includes(lowerTerm) ||
        contract.clientName.toLowerCase().includes(lowerTerm) ||
        (contract.remarks && contract.remarks.toLowerCase().includes(lowerTerm)),
    )
  }

  const searchGatePasses = (term: string) => {
    if (!term) return gatePasses
    const lowerTerm = term.toLowerCase()
    return gatePasses.filter(
      (gatePass) =>
        gatePass.gatePassId.toLowerCase().includes(lowerTerm) ||
        gatePass.clientName.toLowerCase().includes(lowerTerm) ||
        (gatePass.vehicleNo && gatePass.vehicleNo.toLowerCase().includes(lowerTerm)) ||
        (gatePass.driverName && gatePass.driverName.toLowerCase().includes(lowerTerm)),
    )
  }

  const value: DataContextType = {
    clients,
    items,
    rawMaterials,
    contracts,
    gatePasses,
    dashboard,
    loading,
    error,
    refreshAll,
    refreshClients,
    refreshItems,
    refreshRawMaterials,
    refreshContracts,
    refreshGatePasses,
    refreshDashboard,
    addClient,
    addItem,
    addRawMaterial,
    addContract,
    addGatePass,
    updateClient,
    updateItem,
    updateRawMaterial,
    updateContract,
    updateGatePass,
    deleteClient,
    deleteItem,
    deleteRawMaterial,
    deleteContract,
    deleteGatePass,
    searchClients,
    searchItems,
    searchRawMaterials,
    searchContracts,
    searchGatePasses,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}
