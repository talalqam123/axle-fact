import { type NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import connectDB from "@/lib/mongodb"
import Client from "@/models/Client"
import Item from "@/models/Item"
import Activity from "@/models/Activity"

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const userId = session.user.id

    // Aggregate all metrics in parallel for performance
    const [
      totalClients,
      activeClients,
      totalItems,
      lowStockItems,
      totalRevenue,
      clientsByCategory,
      itemsByCategory,
      recentActivities,
      monthlyRevenue,
    ] = await Promise.all([
      // Total clients count
      Client.countDocuments({ userId }),

      // Active clients count
      Client.countDocuments({ userId, status: "Active" }),

      // Total items count
      Item.countDocuments({ userId }),

      // Inactive items count
      Item.countDocuments({ userId, status: "Inactive" }),

      // Total revenue from all clients
      Client.aggregate([{ $match: { userId: userId } }, { $group: { _id: null, total: { $sum: "$revenue" } } }]),

      // Clients grouped by category
      Client.aggregate([{ $match: { userId: userId } }, { $group: { _id: "$category", count: { $sum: 1 } } }]),

      // Items grouped by category
      Item.aggregate([{ $match: { userId: userId } }, { $group: { _id: "$category", count: { $sum: 1 } } }]),

      // Recent activities
      Activity.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),

      // Monthly revenue trend (last 8 months)
      Client.aggregate([
        { $match: { userId: userId } },
        {
          $group: {
            _id: {
              month: { $month: "$createdAt" },
              year: { $year: "$createdAt" },
            },
            revenue: { $sum: "$revenue" },
            count: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
        { $limit: 8 },
      ]),
    ])

    // Process revenue data
    const revenue = totalRevenue.length > 0 ? totalRevenue[0].total : 0

    // Process client distribution
    const clientDistribution = clientsByCategory.map((cat) => ({
      name: cat._id,
      value: cat.count,
    }))

    // Process item categories
    const itemCategories = itemsByCategory.map((cat) => ({
      category: cat._id,
      count: cat.count,
    }))

    // Format recent activities with relative time
    const formattedActivities = recentActivities.map((activity) => {
      const now = new Date()
      const createdAt = new Date(activity.createdAt)
      const diffMinutes = Math.floor((now.getTime() - createdAt.getTime()) / 60000)

      let timeAgo: string
      if (diffMinutes < 1) timeAgo = "Just now"
      else if (diffMinutes < 60) timeAgo = `${diffMinutes} min ago`
      else if (diffMinutes < 1440) timeAgo = `${Math.floor(diffMinutes / 60)} hr ago`
      else timeAgo = `${Math.floor(diffMinutes / 1440)} day ago`

      return {
        id: activity._id,
        action: activity.action,
        client: activity.client,
        time: timeAgo,
        type: activity.type,
      }
    })

    // Calculate KPI metrics
    const kpiData = {
      totalRevenue: `$${(revenue / 1000).toFixed(1)}K`,
      totalRevenueRaw: revenue,
      activeClients: totalClients,
      totalItems: totalItems,
      inactiveItems: lowStockItems,
      systemPerformance: "99.8%",
    }

    return NextResponse.json({
      success: true,
      data: {
        kpi: kpiData,
        clientDistribution,
        itemCategories,
        recentActivities: formattedActivities,
        monthlyRevenue: monthlyRevenue.map((item) => ({
          month: `${item._id.month}/${item._id.year}`,
          revenue: item.revenue,
          clients: item.count,
        })),
        stats: {
          activeClientsPercentage: totalClients > 0 ? ((activeClients / totalClients) * 100).toFixed(1) : 0,
          inactiveItemsPercentage: totalItems > 0 ? ((lowStockItems / totalItems) * 100).toFixed(1) : 0,
        },
      },
    })
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
