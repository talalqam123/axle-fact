"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  LayoutDashboard,
  Users,
  Package,
  Settings,
  Plus,
  Search,
  Calculator,
  FileText,
  TrendingUp,
  Zap,
} from "lucide-react"

const commands = [
  {
    group: "Navigation",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, action: "/" },
      { name: "Client Management", icon: Users, action: "/clients" },
      { name: "Item Management", icon: Package, action: "/items" },
      { name: "Settings", icon: Settings, action: "/settings" },
    ],
  },
  {
    group: "Quick Actions",
    items: [
      { name: "Add New Client", icon: Plus, action: "add-client" },
      { name: "Add New Item", icon: Plus, action: "add-item" },
      { name: "Generate Invoice", icon: FileText, action: "generate-invoice" },
      { name: "View Analytics", icon: TrendingUp, action: "analytics" },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "Calculator", icon: Calculator, action: "calculator" },
      { name: "Search Everything", icon: Search, action: "search" },
      { name: "System Diagnostics", icon: Zap, action: "diagnostics" },
    ],
  },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const handleSelect = (action: string) => {
    setOpen(false)
    if (action.startsWith("/")) {
      router.push(action)
    } else {
      // Handle other actions
      console.log("Action:", action)
    }
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-slate-900/95 backdrop-blur-xl border border-white/20"
      >
        <CommandInput
          placeholder="Type a command or search..."
          className="bg-transparent border-0 text-white placeholder:text-gray-400"
        />
        <CommandList className="bg-transparent">
          <CommandEmpty className="text-gray-400 py-6 text-center">No results found.</CommandEmpty>
          {commands.map((group) => (
            <CommandGroup key={group.group} heading={group.group} className="text-gray-300">
              {group.items.map((item) => (
                <CommandItem
                  key={item.name}
                  onSelect={() => handleSelect(item.action)}
                  className="text-white hover:bg-white/10 cursor-pointer"
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  <span>{item.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </motion.div>
    </CommandDialog>
  )
}