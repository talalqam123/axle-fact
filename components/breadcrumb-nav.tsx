"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"

export function BreadcrumbNav() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean)

  const breadcrumbs = [
    { name: "Home", href: "/" },
    ...segments.map((segment, index) => ({
      name: segment.charAt(0).toUpperCase() + segment.slice(1),
      href: "/" + segments.slice(0, index + 1).join("/"),
    })),
  ]

  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center space-x-2 text-sm"
    >
      {breadcrumbs.map((breadcrumb, index) => (
        <motion.div
          key={breadcrumb.href}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex items-center"
        >
          {index > 0 && <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />}
          {index === 0 && <Home className="w-4 h-4 mr-2" />}
          <Link
            href={breadcrumb.href}
            className={`transition-colors ${
              index === breadcrumbs.length - 1 ? "text-white font-medium" : "text-gray-400 hover:text-white"
            }`}
          >
            {breadcrumb.name}
          </Link>
        </motion.div>
      ))}
    </motion.nav>
  )
}