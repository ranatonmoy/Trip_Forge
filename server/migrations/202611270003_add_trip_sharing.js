export async function up(knex) {
  const hasShareToken = await knex.schema.hasColumn('trips', 'share_token');
  const hasIsPublic = await knex.schema.hasColumn('trips', 'is_public');

  await knex.schema.alterTable('trips', (t) => {
    if (!hasShareToken) {
      t.string('share_token', 128).nullable().unique();
    }
    if (!hasIsPublic) {
      t.boolean('is_public').notNullable().defaultTo(false);
    }
  });
}

export async function down(knex) {
  await knex.schema.alterTable('trips', (t) => {
    t.dropColumn('share_token');
    t.dropColumn('is_public');
  });
}
