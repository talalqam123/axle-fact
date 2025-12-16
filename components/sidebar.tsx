"use client"

import type React from "react"

import { motion } from "framer-motion"
import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Users, Package, Settings, ChevronRight, Zap, Menu, X, LogOut, FileText, ClipboardList, Warehouse, Factory, BookOpen, UserCog, Calendar, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    badge: null,
  },
  {
    name: "Client Management",
    href: "/clients",
    icon: Users,
    badge: null,
  },
  {
    name: "Item Management",
    href: "/items",
    icon: Package,
    badge: null,
  },
  {
    name: "Contracts",
    href: "/contracts",
    icon: FileText,
    badge: null,
  },
  {
    name: "Gate Passes",
    href: "/gatepasses",
    icon: ClipboardList,
    badge: null,
  },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Warehouse,
    badge: null,
  },
  {
    name: "Stock Management",
    href: "/stock-management",
    icon: BarChart3,
    badge: null,
  },
  {
    name: "Item Recipes",
    href: "/recipes",
    icon: BookOpen,
    badge: null,
  },
  {
    name: "Production",
    href: "/production",
    icon: Factory,
    badge: null,
  },
  {
    name: "HRM",
    href: "/hrm",
    icon: UserCog,
    badge: null,
  },
  {
    name: "Attendance",
    href: "/attendance",
    icon: Calendar,
    badge: null,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    badge: null,
  },
]

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const toggleExpanded = (name: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setExpandedItems((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]))
  }

  return (
    <motion.div
      initial={{ width: 280 }}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="relative bg-black/20 backdrop-blur-xl border-r border-white/10"
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-cyan-900/20" />

      {/* Header */}
      <div className="relative z-10 p-6 border-b border-white/10">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">NeoERP</h2>
                <p className="text-gray-400 text-xs">Digital Invoicing</p>
              </div>
            </motion.div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-gray-400 hover:text-white hover:bg-white/10"
          >
            {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 p-4 space-y-2">
        {navigation.map((item) => (
          <div key={item.name}>
            <motion.div whileHover={{ x: 4 }} transition={{ type: "spring", stiffness: 300 }}>
              <div className="relative">
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all group w-full ${pathname === item.href || pathname.startsWith(item.href + "/")
                      ? "bg-gradient-to-r from-purple-600/20 to-cyan-600/20 text-white border border-purple-500/30"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 font-medium">{item.name}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="bg-white/10 text-white text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </Link>

                {/* Separate expand button for items with children */}
                {item.children && !isCollapsed && (
                  <button
                    onClick={(e) => toggleExpanded(item.name, e)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-white/10 transition-colors"
                  >
                    <ChevronRight
                      className={`w-4 h-4 text-gray-400 transition-transform ${expandedItems.includes(item.name) ? "rotate-90" : ""
                        }`}
                    />
                  </button>
                )}
              </div>
            </motion.div>

            {/* Submenu */}
            {item.children && !isCollapsed && expandedItems.includes(item.name) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="ml-8 mt-2 space-y-1"
              >
                {item.children.map((child) => (
                  <Link
                    key={child.name}
                    href={child.href}
                    className={`block px-3 py-2 text-sm rounded-lg transition-colors ${pathname === child.href
                        ? "text-white bg-white/10"
                        : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
                      }`}
                  >
                    {child.name}
                  </Link>
                ))}
              </motion.div>
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!isCollapsed && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute bottom-4 left-4 right-4">
          <div className="p-4 bg-gradient-to-r from-purple-600/10 to-cyan-600/10 rounded-xl border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full" />
              <div className="flex-1">
                <p className="text-white text-sm font-medium">{user?.name || "User"}</p>
                <p className="text-gray-400 text-xs">{user?.role || "Administrator"}</p>
              </div>
            </div>
            <Button
              onClick={logout}
              variant="outline"
              size="sm"
              className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}