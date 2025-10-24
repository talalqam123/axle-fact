"use client"

import type React from "react"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Users, Package, FileText, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FABAction {
  icon: React.ComponentType<{ className?: string }>
  label: string
  action: () => void
  color: string
}

export function FloatingActionButton({
  onAddClient,
  onAddItem,
}: {
  onAddClient: () => void
  onAddItem: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  const actions: FABAction[] = [
    {
      icon: Users,
      label: "Add Client",
      action: onAddClient,
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Package,
      label: "Add Item",
      action: onAddItem,
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: FileText,
      label: "Generate Invoice",
      action: () => console.log("Generate Invoice"),
      color: "from-emerald-500 to-teal-500",
    },
    {
      icon: Zap,
      label: "Quick Action",
      action: () => console.log("Quick Action"),
      color: "from-orange-500 to-red-500",
    },
  ]

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-16 right-0 space-y-3"
          >
            {actions.map((action, index) => (
              <motion.div
                key={action.label}
                initial={{ opacity: 0, scale: 0, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0, y: 20 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3"
              >
                <span className="bg-black/80 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap">
                  {action.label}
                </span>
                <Button
                  size="icon"
                  onClick={() => {
                    action.action()
                    setIsOpen(false)
                  }}
                  className={`w-12 h-12 rounded-full bg-gradient-to-r ${action.color} hover:scale-110 transition-transform shadow-lg`}
                >
                  <action.icon className="w-5 h-5" />
                </Button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center shadow-2xl hover:shadow-purple-500/25 transition-shadow"
      >
        <motion.div animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.2 }}>
          <Plus className="w-6 h-6 text-white" />
        </motion.div>
      </motion.button>
    </div>
  )
}