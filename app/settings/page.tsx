"use client"

import { motion } from "framer-motion"
import { useState } from "react"
import { Palette, Bell, Shield, User, Database, Zap, Moon, Sun, Monitor, Save, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function AppSettings() {
  const [theme, setTheme] = useState("dark")
  const [notifications, setNotifications] = useState(true)
  const [autoSave, setAutoSave] = useState(true)
  const [twoFactor, setTwoFactor] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fillRule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%25239C92AC%22%20fillOpacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20" />

      <motion.div
        className="relative z-10 p-6 space-y-8"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              System Settings
            </h1>
            <p className="text-gray-400 mt-2">Configure your application preferences and security</p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent">
              <RefreshCw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0">
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Settings */}
          <div className="lg:col-span-2 space-y-6">
            {/* Appearance */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Palette className="w-5 h-5 text-purple-400" />
                    Appearance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-gray-300">Theme</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: "light", icon: Sun, label: "Light" },
                        { value: "dark", icon: Moon, label: "Dark" },
                        { value: "system", icon: Monitor, label: "System" },
                      ].map((themeOption) => (
                        <motion.button
                          key={themeOption.value}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setTheme(themeOption.value)}
                          className={`p-4 rounded-lg border transition-all ${
                            theme === themeOption.value
                              ? "border-purple-500 bg-purple-500/20 text-white"
                              : "border-white/20 bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
                          }`}
                        >
                          <themeOption.icon className="w-6 h-6 mx-auto mb-2" />
                          <div className="text-sm font-medium">{themeOption.label}</div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-3">
                    <Label className="text-gray-300">Accent Color</Label>
                    <div className="flex gap-3">
                      {[
                        "from-purple-500 to-pink-500",
                        "from-blue-500 to-cyan-500",
                        "from-emerald-500 to-teal-500",
                        "from-orange-500 to-red-500",
                      ].map((gradient, index) => (
                        <motion.div
                          key={index}
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className={`w-8 h-8 rounded-full bg-gradient-to-r ${gradient} cursor-pointer border-2 border-white/20 hover:border-white/40`}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Notifications */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-cyan-400" />
                    Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-300">Push Notifications</Label>
                      <p className="text-gray-500 text-sm">Receive notifications about system events</p>
                    </div>
                    <Switch checked={notifications} onCheckedChange={setNotifications} />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-4">
                    <Label className="text-gray-300">Notification Types</Label>
                    {[
                      { label: "New Client Registration", enabled: true },
                      { label: "Invoice Generation", enabled: true },
                      { label: "Payment Received", enabled: true },
                      { label: "System Updates", enabled: false },
                      { label: "Low Stock Alerts", enabled: true },
                    ].map((notification, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-gray-300 text-sm">{notification.label}</span>
                        <Switch defaultChecked={notification.enabled} />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Security */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-emerald-400" />
                    Security
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-gray-300">Two-Factor Authentication</Label>
                      <p className="text-gray-500 text-sm">Add an extra layer of security to your account</p>
                    </div>
                    <Switch checked={twoFactor} onCheckedChange={setTwoFactor} />
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-4">
                    <div>
                      <Label className="text-gray-300">Change Password</Label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <Input
                          type="password"
                          placeholder="Current password"
                          className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
                        />
                        <Input
                          type="password"
                          placeholder="New password"
                          className="bg-white/5 border-white/20 text-white placeholder:text-gray-400"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-gray-300">Session Timeout</Label>
                      <Select defaultValue="30">
                        <SelectTrigger className="bg-white/5 border-white/20 text-white mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-white/20">
                          <SelectItem value="15">15 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="60">1 hour</SelectItem>
                          <SelectItem value="never">Never</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-6">
            {/* Profile */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-400" />
                    Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-full flex items-center justify-center">
                      <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">Admin User</h3>
                      <p className="text-gray-400 text-sm">admin@neoerp.com</p>
                      <Badge
                        variant="outline"
                        className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10 mt-1"
                      >
                        Administrator
                      </Badge>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-3">
                    <div>
                      <Label className="text-gray-300">Display Name</Label>
                      <Input defaultValue="Admin User" className="bg-white/5 border-white/20 text-white mt-1" />
                    </div>
                    <div>
                      <Label className="text-gray-300">Email</Label>
                      <Input defaultValue="admin@neoerp.com" className="bg-white/5 border-white/20 text-white mt-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* System Info */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Database className="w-5 h-5 text-orange-400" />
                    System Info
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Version</span>
                      <span className="text-white">v2.1.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Database</span>
                      <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                        Connected
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Last Backup</span>
                      <span className="text-white">2 hours ago</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Uptime</span>
                      <span className="text-white">7d 12h 34m</span>
                    </div>
                  </div>

                  <Separator className="bg-white/10" />

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Auto-save</span>
                      <Switch checked={autoSave} onCheckedChange={setAutoSave} />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-white/20 text-white hover:bg-white/10 bg-transparent"
                    >
                      <Zap className="w-4 h-4 mr-2" />
                      Run Diagnostics
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants}>
              <Card className="border-0 bg-white/5 backdrop-blur-xl">
                <CardHeader>
                  <CardTitle className="text-white">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-white/20 text-white hover:bg-white/10 justify-start bg-transparent"
                  >
                    Export Data
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-white/20 text-white hover:bg-white/10 justify-start bg-transparent"
                  >
                    Import Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-white/20 text-white hover:bg-white/10 justify-start bg-transparent"
                  >
                    Clear Cache
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full border-red-500/30 text-red-400 hover:bg-red-500/10 justify-start bg-transparent"
                  >
                    Factory Reset
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}