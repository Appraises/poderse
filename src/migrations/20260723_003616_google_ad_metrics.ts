import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`google_ad_metrics\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`provider\` text DEFAULT 'adsense' NOT NULL,
  	\`date\` text NOT NULL,
  	\`source_type\` text DEFAULT 'ad-unit' NOT NULL,
  	\`source_i_d\` text,
  	\`source_name\` text,
  	\`page_views\` numeric DEFAULT 0,
  	\`ad_requests\` numeric DEFAULT 0,
  	\`matched_ad_requests\` numeric DEFAULT 0,
  	\`impressions\` numeric DEFAULT 0,
  	\`clicks\` numeric DEFAULT 0,
  	\`ctr\` numeric DEFAULT 0,
  	\`estimated_earnings\` numeric DEFAULT 0,
  	\`rpm\` numeric DEFAULT 0,
  	\`currency_code\` text DEFAULT 'BRL',
  	\`synced_at\` text NOT NULL,
  	\`raw\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`google_ad_metrics_key_idx\` ON \`google_ad_metrics\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_date_idx\` ON \`google_ad_metrics\` (\`date\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_source_i_d_idx\` ON \`google_ad_metrics\` (\`source_i_d\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_impressions_idx\` ON \`google_ad_metrics\` (\`impressions\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_clicks_idx\` ON \`google_ad_metrics\` (\`clicks\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_updated_at_idx\` ON \`google_ad_metrics\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`google_ad_metrics_created_at_idx\` ON \`google_ad_metrics\` (\`created_at\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`google_ad_metrics_id\` integer REFERENCES google_ad_metrics(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_google_ad_metrics_id_idx\` ON \`payload_locked_documents_rels\` (\`google_ad_metrics_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`google_ad_metrics\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`ad_campaigns_id\` integer,
  	\`ad_metrics_id\` integer,
  	\`articles_id\` integer,
  	\`article_views_id\` integer,
  	\`authors_id\` integer,
  	\`breaking_news_id\` integer,
  	\`categories_id\` integer,
  	\`media_id\` integer,
  	\`newsletter_campaigns_id\` integer,
  	\`newsletter_deliveries_id\` integer,
  	\`subscribers_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`ad_campaigns_id\`) REFERENCES \`ad_campaigns\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`ad_metrics_id\`) REFERENCES \`ad_metrics\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`article_views_id\`) REFERENCES \`article_views\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`authors_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`breaking_news_id\`) REFERENCES \`breaking_news\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`categories_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_campaigns_id\`) REFERENCES \`newsletter_campaigns\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_deliveries_id\`) REFERENCES \`newsletter_deliveries\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`subscribers_id\`) REFERENCES \`subscribers\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "ad_campaigns_id", "ad_metrics_id", "articles_id", "article_views_id", "authors_id", "breaking_news_id", "categories_id", "media_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "subscribers_id", "users_id") SELECT "id", "order", "parent_id", "path", "ad_campaigns_id", "ad_metrics_id", "articles_id", "article_views_id", "authors_id", "breaking_news_id", "categories_id", "media_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "subscribers_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_ad_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`ad_campaigns_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_ad_metrics_id_idx\` ON \`payload_locked_documents_rels\` (\`ad_metrics_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_articles_id_idx\` ON \`payload_locked_documents_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_article_views_id_idx\` ON \`payload_locked_documents_rels\` (\`article_views_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_authors_id_idx\` ON \`payload_locked_documents_rels\` (\`authors_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_breaking_news_id_idx\` ON \`payload_locked_documents_rels\` (\`breaking_news_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_campaigns_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_deliveries_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_deliveries_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_subscribers_id_idx\` ON \`payload_locked_documents_rels\` (\`subscribers_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
}
