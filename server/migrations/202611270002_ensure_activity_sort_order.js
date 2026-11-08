export async function up(knex) {
  const hasSortOrder = await knex.schema.hasColumn('activities', 'sort_order');
  if (!hasSortOrder) {
    await knex.schema.alterTable('activities', (t) => {
      t.integer('sort_order').notNullable().defaultTo(0);
    });
  }

  await knex.schema.alterTable('activities', (t) => {
    t.index(['trip_id', 'day_number', 'sort_order'], 'idx_activities_trip_day_order');
  });

  // Backfill contiguous sort_order values per (trip_id, day_number)
  const rows = await knex('activities')
    .select('id', 'trip_id', 'day_number', 'sort_order')
    .orderBy([
      { column: 'trip_id', order: 'asc' },
      { column: 'day_number', order: 'asc' },
      { column: 'sort_order', order: 'asc' },
      { column: 'id', order: 'asc' },
    ]);

  const counters = new Map();
  for (const row of rows) {
    const key = `${row.trip_id}:${row.day_number}`;
    const nextOrder = counters.get(key) ?? 0;
    counters.set(key, nextOrder + 1);
    if (row.sort_order !== nextOrder) {
      await knex('activities').where({ id: row.id }).update({ sort_order: nextOrder });
    }
  }
}

export async function down(knex) {
  await knex.schema.alterTable('activities', (t) => {
    t.dropIndex(['trip_id', 'day_number', 'sort_order'], 'idx_activities_trip_day_order');
  });
}
