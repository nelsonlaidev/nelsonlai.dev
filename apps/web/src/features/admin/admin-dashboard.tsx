import { AdminRecentActivity } from './admin-recent-activity'
import { AdminStatsCards } from './admin-stats-cards'
import { AdminTrendChart } from './admin-trend-chart'

export function AdminDashboard() {
  return (
    <>
      <AdminStatsCards />
      <AdminTrendChart />
      <AdminRecentActivity />
    </>
  )
}
