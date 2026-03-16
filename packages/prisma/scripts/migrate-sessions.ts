/**
 * Session Migration Script
 *
 * Backfills the `sessions` table from existing `tasks`.
 * - Groups tasks by sessionId (or creates individual sessions for tasks without one).
 * - Updates tasks to reference the newly created session records.
 *
 * Run: npx tsx packages/prisma/scripts/migrate-sessions.ts
 */
import { PrismaClient } from '../generated/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting session migration...');

  // 1. Get all tasks grouped by existing sessionId
  const tasks = await prisma.task.findMany({
    select: { id: true, sessionId: true, agentId: true, userId: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  console.log(`Found ${tasks.length} tasks to process`);

  // Group tasks: tasks with same sessionId go together, null sessionId gets individual sessions
  const sessionGroups = new Map<string, typeof tasks>();

  for (const task of tasks) {
    // Skip tasks without userId (API-only tasks)
    if (!task.userId) continue;

    const key = task.sessionId ?? `__solo__${task.id}`;
    const group = sessionGroups.get(key);
    if (group) {
      group.push(task);
    } else {
      sessionGroups.set(key, [task]);
    }
  }

  console.log(`Creating ${sessionGroups.size} sessions...`);

  let created = 0;
  let updated = 0;

  for (const [_key, group] of sessionGroups) {
    const first = group[0];
    const last = group[group.length - 1];

    // Create session
    const session = await prisma.session.create({
      data: {
        userId: first.userId!,
        agentId: first.agentId,
        createdAt: first.createdAt,
        lastActivityAt: last.createdAt,
      },
    });
    created++;

    // Update all tasks in this group to reference the new session
    const taskIds = group.map((t) => t.id);
    const result = await prisma.task.updateMany({
      where: { id: { in: taskIds } },
      data: { sessionId: session.id },
    });
    updated += result.count;
  }

  console.log(`Migration complete: ${created} sessions created, ${updated} tasks updated`);
}

main()
  .catch((e) => {
    console.error('Migration failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
