"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface Toast {
  id: string
  title: string
  description?: string
  type: "success" | "error" | "info" | "warning"
  duration?: number
}

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
  warning: AlertTriangle,
}

const toastColors = {
  success: "from-emerald-500/20 to-green-500/20 border-emerald-500/30",
  error: "from-red-500/20 to-pink-500/20 border-red-500/30",
  info: "from-blue-500/20 to-cyan-500/20 border-blue-500/30",
  warning: "from-yellow-500/20 to-orange-500/20 border-yellow-500/30",
}

let toastCounter = 0

class ToastManager {
  private listeners: ((toasts: Toast[]) => void)[] = []
  private toasts: Toast[] = []

  subscribe(listener: (toasts: Toast[]) => void) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notify() {
    this.listeners.forEach((listener) => listener([...this.toasts]))
  }

  add(toast: Omit<Toast, "id">) {
    const id = (++toastCounter).toString()
    const newToast = { ...toast, id }
    this.toasts.push(newToast)
    this.notify()

    if (toast.duration !== 0) {
      setTimeout(() => {
        this.remove(id)
      }, toast.duration || 5000)
    }

    return id
  }

  remove(id: string) {
    this.toasts = this.toasts.filter((toast) => toast.id !== id)
    this.notify()
  }

  clear() {
    this.toasts = []
    this.notify()
  }
}

export const toastManager = new ToastManager()

export function ToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([])

  useEffect(() => {
    return toastManager.subscribe(setToasts)
  }, [])

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = toastIcons[toast.type]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8 }}
              className={`bg-gradient-to-r ${toastColors[toast.type]} backdrop-blur-xl border rounded-xl p-4 min-w-80 shadow-2xl`}
            >
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-white mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-white font-medium">{toast.title}</h4>
                  {toast.description && <p className="text-gray-300 text-sm mt-1">{toast.description}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toastManager.remove(toast.id)}
                  className="text-white/70 hover:text-white hover:bg-white/10 h-6 w-6"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

// Helper functions
export const toast = {
  success: (title: string, description?: string) => toastManager.add({ title, description, type: "success" }),
  error: (title: string, description?: string) => toastManager.add({ title, description, type: "error" }),
  info: (title: string, description?: string) => toastManager.add({ title, description, type: "info" }),
  warning: (title: string, description?: string) => toastManager.add({ title, description, type: "warning" }),
}