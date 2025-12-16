"use client"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import {
  BookOpen,
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Loader2,
  Package,
  ShoppingBag,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ParticleBackground } from "@/components/particle-background"
import { BreadcrumbNav } from "@/components/breadcrumb-nav"
import { FloatingActionButton } from "@/components/floating-action-button"
import { toast } from "@/components/toast-system"
import { AddRecipeModal, EditRecipeModal, ViewRecipeModal } from "@/components/recipe-modals"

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

export default function ItemRecipeManagement() {
  const [recipes, setRecipes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null)

  // Fetch recipes
  const fetchRecipes = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (statusFilter !== "all") params.append("status", statusFilter)
      
      const response = await fetch(`/api/recipes?${params}`)
      const data = await response.json()

      if (data.success) {
        setRecipes(data.data)
      } else {
        toast.error("Error", data.error || "Failed to load item recipes")
      }
    } catch (error) {
      console.error("Error fetching recipes:", error)
      toast.error("Error", "Failed to load item recipes")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecipes()
  }, [searchTerm, statusFilter])

  // Calculate stats
  const stats = {
    total: recipes.length,
    active: recipes.filter((r: any) => r.status === "Active").length,
    inactive: recipes.filter((r: any) => r.status === "Inactive").length,
  }

  // Delete recipe
  const handleDelete = async (recipeId: string, itemName: string) => {
    if (!confirm(`Are you sure you want to delete the recipe for ${itemName}?`)) return

    try {
      setDeleteLoading(recipeId)
      const response = await fetch(`/api/recipes/${recipeId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        setRecipes(recipes.filter(r => r._id !== recipeId))
        toast.success("Success", "Recipe deleted successfully")
      } else {
        toast.error("Error", data.error || "Failed to delete recipe")
      }
    } catch (error) {
      console.error("Error deleting recipe:", error)
      toast.error("Error", "Failed to delete recipe")
    } finally {
      setDeleteLoading(null)
    }
  }

  // View recipe
  const handleView = (recipe: any) => {
    setSelectedRecipe(recipe)
    setShowViewModal(true)
  }

  // Edit recipe
  const handleEdit = (recipe: any) => {
    setSelectedRecipe(recipe)
    setShowEditModal(true)
  }

  // Format date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6">
      <ParticleBackground />
      
      <BreadcrumbNav items={[{ label: "Item Recipes", href: "/recipes" }]} />

      <motion.div
        className="max-w-7xl mx-auto space-y-6 relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Item Recipe Management</h1>
            <p className="text-purple-200">Define raw materials needed for finished products</p>
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Recipe
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Total Recipes</CardTitle>
              <BookOpen className="h-4 w-4 text-purple-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Active</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.active}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Inactive</CardTitle>
              <XCircle className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stats.inactive}</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filters */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardContent className="pt-6">
              <div className="flex gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-300" />
                    <Input
                      placeholder="Search recipes, items..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 bg-white/5 border-white/20 text-white placeholder:text-purple-300"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant={statusFilter === "all" ? "default" : "outline"}
                    onClick={() => setStatusFilter("all")}
                    className={
                      statusFilter === "all"
                        ? "bg-purple-600 hover:bg-purple-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    All
                  </Button>
                  <Button
                    variant={statusFilter === "Active" ? "default" : "outline"}
                    onClick={() => setStatusFilter("Active")}
                    className={
                      statusFilter === "Active"
                        ? "bg-green-600 hover:bg-green-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Active
                  </Button>
                  <Button
                    variant={statusFilter === "Inactive" ? "default" : "outline"}
                    onClick={() => setStatusFilter("Inactive")}
                    className={
                      statusFilter === "Inactive"
                        ? "bg-red-600 hover:bg-red-700"
                        : "border-white/20 text-white hover:bg-white/10"
                    }
                  >
                    Inactive
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Table */}
        <motion.div variants={itemVariants}>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardHeader>
              <CardTitle className="text-white">Item Recipes</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                </div>
              ) : recipes.length === 0 ? (
                <div className="text-center py-8 text-purple-200">
                  No item recipes found. Create one to get started!
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-white/20 hover:bg-white/5">
                        <TableHead className="text-purple-200">Item Name</TableHead>
                        <TableHead className="text-purple-200">Raw Materials</TableHead>
                        <TableHead className="text-purple-200">Status</TableHead>
                        <TableHead className="text-purple-200">Created By</TableHead>
                        <TableHead className="text-purple-200">Date</TableHead>
                        <TableHead className="text-purple-200 text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recipes.map((recipe) => (
                        <TableRow key={recipe._id} className="border-white/20 hover:bg-white/5">
                          <TableCell className="font-medium text-white">
                            <div className="flex items-center gap-2">
                              <Package className="h-4 w-4 text-purple-400" />
                              {recipe.itemName}
                            </div>
                          </TableCell>
                          <TableCell className="text-purple-200">
                            <div className="flex items-center gap-2">
                              <ShoppingBag className="h-4 w-4 text-cyan-400" />
                              {recipe.rawMaterials.length} materials
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                recipe.status === "Active"
                                  ? "bg-green-500 text-white"
                                  : "bg-red-500 text-white"
                              }
                            >
                              {recipe.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {recipe.createdBy}
                          </TableCell>
                          <TableCell className="text-purple-200">
                            {formatDate(recipe.createdAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0 text-white">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="bg-slate-800 border-white/20">
                                <DropdownMenuItem
                                  className="text-white hover:bg-white/10"
                                  onClick={() => handleView(recipe)}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-white hover:bg-white/10"
                                  onClick={() => handleEdit(recipe)}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-red-400 hover:bg-red-500/10"
                                  onClick={() => handleDelete(recipe._id, recipe.itemName)}
                                  disabled={deleteLoading === recipe._id}
                                >
                                  {deleteLoading === recipe._id ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <Trash2 className="mr-2 h-4 w-4" />
                                  )}
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <FloatingActionButton onClick={() => setShowAddModal(true)} />

      <AddRecipeModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={() => {
          setShowAddModal(false)
          fetchRecipes()
        }}
      />

      {selectedRecipe && (
        <>
          <EditRecipeModal
            open={showEditModal}
            onClose={() => {
              setShowEditModal(false)
              setSelectedRecipe(null)
            }}
            recipe={selectedRecipe}
            onSuccess={() => {
              setShowEditModal(false)
              setSelectedRecipe(null)
              fetchRecipes()
            }}
          />

          <ViewRecipeModal
            open={showViewModal}
            onClose={() => {
              setShowViewModal(false)
              setSelectedRecipe(null)
            }}
            recipe={selectedRecipe}
          />
        </>
      )}
    </div>
  )
}

