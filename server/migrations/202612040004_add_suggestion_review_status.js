export async function up(knex) {
  const hasColumn = await knex.schema.hasColumn('suggestions', 'review_status');
  if (!hasColumn) {
    await knex.schema.alterTable('suggestions', (t) => {
      t.string('review_status', 20).notNullable().defaultTo('pending');
    });
    await knex('suggestions').where({ status: true }).update({ review_status: 'accepted' });
  }
}

export async function down(knex) {
  const hasColumn = await knex.schema.hasColumn('suggestions', 'review_status');
  if (hasColumn) {
    await knex.schema.alterTable('suggestions', (t) => {
      t.dropColumn('review_status');
    });
  }
}
