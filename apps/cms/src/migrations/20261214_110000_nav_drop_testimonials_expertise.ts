import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Owner request: "Client Testimonials" and "Technical Expertise" leave the Our Work menu.
 * Removes only those two links where they sit under an "Our Work" group; the pages themselves are untouched.
 * Fresh databases never get them (menu seed). Reversible note: re-add the two links in Admin > Navigation.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "cms"."nav_item" AS item
    USING "cms"."nav_item" AS parent
    WHERE item.parent_id = parent.id
      AND parent.label LIKE 'Our Work%'
      AND item.label IN ('Client Testimonials', 'Technical Expertise')`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Deleted menu links are not reconstructed; re-add them in Admin > Navigation if needed.
}
