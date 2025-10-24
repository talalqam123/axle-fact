"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Zap,
  Shield,
  Fingerprint,
  Smartphone,
  ArrowRight,
  Github,
  Chrome,
  Apple,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { ParticleBackground } from "@/components/particle-background"
import { toast } from "@/components/toast-system"
import { useAuth } from "@/hooks/use-auth"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

const floatingVariants = {
  animate: {
    y: [-10, 10, -10],
    transition: {
      duration: 6,
      repeat: Number.POSITIVE_INFINITY,
      ease: "easeInOut",
    },
  },
}

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [loginMethod, setLoginMethod] = useState<"email" | "biometric" | "sso">("email")
  const [step, setStep] = useState<"login" | "2fa" | "success">("login")
  const [twoFactorCode, setTwoFactorCode] = useState("")
  const [errors, setErrors] = useState<{ [key: string]: string }>({})

  const { login } = useAuth()

  // Simulate typing effect for demo
  const [typedText, setTypedText] = useState("")
  const fullText = "Welcome back to the future of business management"

  useEffect(() => {
    let i = 0
    const timer = setInterval(() => {
      if (i < fullText.length) {
        setTypedText(fullText.slice(0, i + 1))
        i++
      } else {
        clearInterval(timer)
      }
    }, 50)
    return () => clearInterval(timer)
  }, [])

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {}

    if (!formData.email) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email is invalid"
    }

    if (!formData.password) {
      newErrors.password = "Password is required"
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast.error("Validation Error", "Please fix the errors below")
      return
    }

    setIsLoading(true)

    try {
      const success = await login(formData.email, formData.password)

      if (success) {
        setStep("2fa")
        toast.info("2FA Required", "Please enter your authentication code")
      } else {
        toast.error("Login Failed", "Invalid credentials. Please try again.")
      }
    } catch (error) {
      toast.error("Login Error", "An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault()

    if (twoFactorCode.length !== 6) {
      toast.error("Invalid Code", "Please enter a 6-digit code")
      return
    }

    setIsLoading(true)

    try {
      const success = await login(formData.email, formData.password, twoFactorCode)

      if (success) {
        setStep("success")
        toast.success("Login Successful", "Redirecting to dashboard...")
      } else {
        toast.error("2FA Failed", "Invalid verification code")
      }
    } catch (error) {
      toast.error("Authentication Error", "Failed to verify 2FA code")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSocialLogin = (provider: string) => {
    toast.info(`${provider} Login`, `Redirecting to ${provider} authentication...`)
  }

  const handleBiometricLogin = () => {
    toast.info("Biometric Login", "Please use your fingerprint or face ID")
  }

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden flex items-center justify-center">
        <ParticleBackground />

        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="w-24 h-24 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-white" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold text-white mb-4"
          >
            Welcome Back!
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-400 mb-8"
          >
            Login successful. Redirecting to your dashboard...
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex justify-center"
          >
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </motion.div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <ParticleBackground />

      {/* Background Elements */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fillRule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%25239C92AC%22%20fillOpacity%3D%220.05%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20" />

      {/* Floating Elements */}
      <motion.div
        variants={floatingVariants}
        animate="animate"
        className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-xl"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: "2s" }}
        className="absolute bottom-20 right-20 w-48 h-48 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-full blur-xl"
      />
      <motion.div
        variants={floatingVariants}
        animate="animate"
        style={{ animationDelay: "4s" }}
        className="absolute top-1/2 left-10 w-24 h-24 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 rounded-full blur-xl"
      />

      <div className="relative z-10 min-h-screen flex">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="hidden lg:flex lg:w-1/2 flex-col justify-center px-12"
        >
          <div className="max-w-lg">
            {/* Logo */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center gap-4 mb-12"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">NeoERP</h1>
                <p className="text-gray-400 text-sm">Digital Invoicing Platform</p>
              </div>
            </motion.div>

            {/* Animated Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8"
            >
              <h2 className="text-4xl font-bold text-white mb-4 leading-tight">
                {typedText}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY }}
                  className="text-purple-400"
                >
                  |
                </motion.span>
              </h2>
              <p className="text-gray-400 text-lg">
                Experience the next generation of enterprise resource planning with cutting-edge technology and
                intuitive design.
              </p>
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              {[
                { icon: Shield, text: "Enterprise-grade security" },
                { icon: Zap, text: "Lightning-fast performance" },
                { icon: Smartphone, text: "Multi-device synchronization" },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                    <feature.icon className="w-4 h-4 text-purple-400" />
                  </div>
                  <span className="text-gray-300">{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="mt-12 grid grid-cols-3 gap-8"
            >
              {[
                { value: "50K+", label: "Active Users" },
                { value: "99.9%", label: "Uptime" },
                { value: "24/7", label: "Support" },
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-gray-400 text-sm">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full lg:w-1/2 flex items-center justify-center p-8"
        >
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full max-w-md">
            {/* Login Card */}
            <motion.div
              variants={itemVariants}
              className="bg-white/5 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl"
            >
              {/* Header */}
              <div className="text-center mb-8">
                <motion.h2 variants={itemVariants} className="text-3xl font-bold text-white mb-2">
                  {step === "login" ? "Welcome Back" : "Two-Factor Authentication"}
                </motion.h2>
                <motion.p variants={itemVariants} className="text-gray-400">
                  {step === "login"
                    ? "Sign in to access your dashboard"
                    : "Enter the 6-digit code from your authenticator app"}
                </motion.p>
              </div>

              <AnimatePresence mode="wait">
                {step === "login" && (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    {/* Login Method Tabs */}
                    <motion.div variants={itemVariants} className="flex gap-2 mb-6 p-1 bg-white/5 rounded-xl">
                      {[
                        { id: "email", label: "Email", icon: Mail },
                        { id: "biometric", label: "Biometric", icon: Fingerprint },
                        { id: "sso", label: "SSO", icon: Shield },
                      ].map((method) => (
                        <button
                          key={method.id}
                          onClick={() => setLoginMethod(method.id as any)}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                            loginMethod === method.id
                              ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                              : "text-gray-400 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          <method.icon className="w-4 h-4" />
                          {method.label}
                        </button>
                      ))}
                    </motion.div>

                    {loginMethod === "email" && (
                      <form onSubmit={handleLogin} className="space-y-6">
                        {/* Email Field */}
                        <motion.div variants={itemVariants}>
                          <Label className="text-gray-300 mb-2 block">Email Address</Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                              className={`pl-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500 ${
                                errors.email ? "border-red-500" : ""
                              }`}
                              placeholder="admin@neoerp.com"
                            />
                            {errors.email && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-1 mt-1 text-red-400 text-sm"
                              >
                                <AlertCircle className="w-3 h-3" />
                                {errors.email}
                              </motion.div>
                            )}
                          </div>
                        </motion.div>

                        {/* Password Field */}
                        <motion.div variants={itemVariants}>
                          <Label className="text-gray-300 mb-2 block">Password</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                              type={showPassword ? "text" : "password"}
                              value={formData.password}
                              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                              className={`pl-10 pr-10 bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500 ${
                                errors.password ? "border-red-500" : ""
                              }`}
                              placeholder="password123"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                            >
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                            {errors.password && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex items-center gap-1 mt-1 text-red-400 text-sm"
                              >
                                <AlertCircle className="w-3 h-3" />
                                {errors.password}
                              </motion.div>
                            )}
                          </div>
                        </motion.div>

                        {/* Demo Credentials */}
                        <motion.div
                          variants={itemVariants}
                          className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3"
                        >
                          <p className="text-blue-400 text-sm font-medium mb-1">Demo Credentials:</p>
                          <p className="text-blue-300 text-xs">Email: admin@neoerp.com</p>
                          <p className="text-blue-300 text-xs">Password: password123</p>
                          <p className="text-blue-300 text-xs">2FA Code: 123456</p>
                        </motion.div>

                        {/* Remember Me & Forgot Password */}
                        <motion.div variants={itemVariants} className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="remember"
                              checked={formData.rememberMe}
                              onCheckedChange={(checked) => setFormData({ ...formData, rememberMe: !!checked })}
                              className="border-white/20"
                            />
                            <Label htmlFor="remember" className="text-gray-300 text-sm">
                              Remember me
                            </Label>
                          </div>
                          <button type="button" className="text-purple-400 hover:text-purple-300 text-sm font-medium">
                            Forgot password?
                          </button>
                        </motion.div>

                        {/* Login Button */}
                        <motion.div variants={itemVariants}>
                          <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-3 rounded-xl transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isLoading ? (
                              <div className="flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Signing in...
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                Sign In
                                <ArrowRight className="w-4 h-4" />
                              </div>
                            )}
                          </Button>
                        </motion.div>
                      </form>
                    )}

                    {loginMethod === "biometric" && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleBiometricLogin}
                          className="w-24 h-24 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6 cursor-pointer"
                        >
                          <Fingerprint className="w-12 h-12 text-white" />
                        </motion.div>
                        <h3 className="text-white text-lg font-medium mb-2">Biometric Authentication</h3>
                        <p className="text-gray-400 mb-6">Use your fingerprint or face ID to sign in securely</p>
                        <Button
                          onClick={handleBiometricLogin}
                          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        >
                          Authenticate
                        </Button>
                      </motion.div>
                    )}

                    {loginMethod === "sso" && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        {[
                          { name: "Google", icon: Chrome, color: "from-red-500 to-orange-500" },
                          { name: "GitHub", icon: Github, color: "from-gray-700 to-gray-900" },
                          { name: "Apple", icon: Apple, color: "from-gray-800 to-black" },
                        ].map((provider) => (
                          <Button
                            key={provider.name}
                            onClick={() => handleSocialLogin(provider.name)}
                            className={`w-full bg-gradient-to-r ${provider.color} hover:opacity-90 text-white font-medium py-3 rounded-xl transition-all transform hover:scale-[1.02]`}
                          >
                            <div className="flex items-center gap-3">
                              <provider.icon className="w-5 h-5" />
                              Continue with {provider.name}
                            </div>
                          </Button>
                        ))}
                      </motion.div>
                    )}

                    {loginMethod === "email" && (
                      <>
                        {/* Divider */}
                        <motion.div variants={itemVariants} className="my-6">
                          <div className="relative">
                            <Separator className="bg-white/20" />
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="bg-slate-900 px-4 text-gray-400 text-sm">or continue with</span>
                            </div>
                          </div>
                        </motion.div>

                        {/* Social Login */}
                        <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3">
                          {[
                            { name: "Google", icon: Chrome },
                            { name: "GitHub", icon: Github },
                            { name: "Apple", icon: Apple },
                          ].map((provider) => (
                            <Button
                              key={provider.name}
                              variant="outline"
                              onClick={() => handleSocialLogin(provider.name)}
                              className="border-white/20 text-white hover:bg-white/10 bg-transparent p-3"
                            >
                              <provider.icon className="w-5 h-5" />
                            </Button>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </motion.div>
                )}

                {step === "2fa" && (
                  <motion.div
                    key="2fa"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <form onSubmit={handleTwoFactor} className="space-y-6">
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Smartphone className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-gray-400 text-sm">
                          We've sent a verification code to your authenticator app
                        </p>
                      </div>

                      <div>
                        <Label className="text-gray-300 mb-2 block">Verification Code</Label>
                        <Input
                          type="text"
                          value={twoFactorCode}
                          onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          className="text-center text-2xl tracking-widest bg-white/5 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-500"
                          placeholder="123456"
                          maxLength={6}
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={isLoading || twoFactorCode.length !== 6}
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-3 rounded-xl transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <div className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Verifying...
                          </div>
                        ) : (
                          "Verify & Sign In"
                        )}
                      </Button>

                      <div className="text-center">
                        <button
                          type="button"
                          onClick={() => setStep("login")}
                          className="text-gray-400 hover:text-white text-sm"
                        >
                          Back to login
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer */}
              <motion.div variants={itemVariants} className="mt-8 text-center">
                <p className="text-gray-400 text-sm">Secure access to your NeoERP dashboard</p>
              </motion.div>
            </motion.div>

            {/* Security Badge */}
            <motion.div variants={itemVariants} className="mt-6 text-center">
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-400 bg-emerald-500/10">
                <Shield className="w-3 h-3 mr-1" />
                256-bit SSL Encrypted
              </Badge>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}