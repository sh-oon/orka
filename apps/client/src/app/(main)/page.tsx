import { serverFetch } from '@/lib/server-api';
import type { AgentRecord } from '@/queries';
import { HomePageClient } from './home-client';

export default async function HomeRoute() {
  let agents: AgentRecord[] = [];
  try {
    agents = await serverFetch<AgentRecord[]>('agents?public=true');
  } catch {
    // Fallback to empty — client will refetch
  }

  return <HomePageClient initialAgents={agents} />;
}
