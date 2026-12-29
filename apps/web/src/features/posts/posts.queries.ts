import type { QueryClient } from '@tanstack/react-query'

import { orpc } from '@/lib/orpc-client'

export function invalidatePostStats(client: QueryClient) {
  void client.invalidateQueries({ queryKey: orpc.posts.stats.key() })
  void client.invalidateQueries({ queryKey: orpc.posts.popular.key() })
  void client.invalidateQueries({ queryKey: orpc.posts.totals.key() })
  void client.invalidateQueries({ queryKey: orpc.admin.stats.key() })
}
