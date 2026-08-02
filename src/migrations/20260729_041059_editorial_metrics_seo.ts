import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`article_metrics_daily\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`date\` text NOT NULL,
  	\`article_id\` integer NOT NULL,
  	\`slug\` text NOT NULL,
  	\`title\` text NOT NULL,
  	\`author_id\` integer NOT NULL,
  	\`author_name\` text NOT NULL,
  	\`category_id\` integer NOT NULL,
  	\`category_name\` text NOT NULL,
  	\`source\` text DEFAULT 'direct' NOT NULL,
  	\`views\` numeric DEFAULT 0 NOT NULL,
  	\`scroll25\` numeric DEFAULT 0 NOT NULL,
  	\`scroll50\` numeric DEFAULT 0 NOT NULL,
  	\`scroll75\` numeric DEFAULT 0 NOT NULL,
  	\`scroll100\` numeric DEFAULT 0 NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`article_metrics_daily_key_idx\` ON \`article_metrics_daily\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_date_idx\` ON \`article_metrics_daily\` (\`date\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_article_idx\` ON \`article_metrics_daily\` (\`article_id\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_slug_idx\` ON \`article_metrics_daily\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_author_idx\` ON \`article_metrics_daily\` (\`author_id\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_author_name_idx\` ON \`article_metrics_daily\` (\`author_name\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_category_idx\` ON \`article_metrics_daily\` (\`category_id\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_category_name_idx\` ON \`article_metrics_daily\` (\`category_name\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_source_idx\` ON \`article_metrics_daily\` (\`source\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_views_idx\` ON \`article_metrics_daily\` (\`views\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_updated_at_idx\` ON \`article_metrics_daily\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`article_metrics_daily_created_at_idx\` ON \`article_metrics_daily\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`push_subscriptions\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`endpoint\` text NOT NULL,
  	\`p256dh\` text NOT NULL,
  	\`auth\` text NOT NULL,
  	\`active\` integer DEFAULT true,
  	\`user_agent\` text,
  	\`last_sent_at\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`push_subscriptions_endpoint_idx\` ON \`push_subscriptions\` (\`endpoint\`);`)
  await db.run(sql`CREATE INDEX \`push_subscriptions_active_idx\` ON \`push_subscriptions\` (\`active\`);`)
  await db.run(sql`CREATE INDEX \`push_subscriptions_updated_at_idx\` ON \`push_subscriptions\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`push_subscriptions_created_at_idx\` ON \`push_subscriptions\` (\`created_at\`);`)
  await db.run(sql`ALTER TABLE \`authors\` ADD \`meta_title\` text;`)
  await db.run(sql`ALTER TABLE \`authors\` ADD \`meta_description\` text;`)
  await db.run(sql`ALTER TABLE \`authors\` ADD \`meta_image_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`authors_meta_meta_image_idx\` ON \`authors\` (\`meta_image_id\`);`)
  await db.run(sql`ALTER TABLE \`categories\` ADD \`meta_title\` text;`)
  await db.run(sql`ALTER TABLE \`categories\` ADD \`meta_description\` text;`)
  await db.run(sql`ALTER TABLE \`categories\` ADD \`meta_image_id\` integer REFERENCES media(id);`)
  await db.run(sql`CREATE INDEX \`categories_meta_meta_image_idx\` ON \`categories\` (\`meta_image_id\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`article_metrics_daily_id\` integer REFERENCES article_metrics_daily(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`push_subscriptions_id\` integer REFERENCES push_subscriptions(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_article_metrics_daily_id_idx\` ON \`payload_locked_documents_rels\` (\`article_metrics_daily_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_push_subscriptions_id_idx\` ON \`payload_locked_documents_rels\` (\`push_subscriptions_id\`);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`article_metrics_daily\`;`)
  await db.run(sql`DROP TABLE \`push_subscriptions\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_categories\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`description\` text,
  	\`order\` numeric DEFAULT 0,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`INSERT INTO \`__new_categories\`("id", "name", "slug", "description", "order", "updated_at", "created_at") SELECT "id", "name", "slug", "description", "order", "updated_at", "created_at" FROM \`categories\`;`)
  await db.run(sql`DROP TABLE \`categories\`;`)
  await db.run(sql`ALTER TABLE \`__new_categories\` RENAME TO \`categories\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE UNIQUE INDEX \`categories_slug_idx\` ON \`categories\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`categories_updated_at_idx\` ON \`categories\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`categories_created_at_idx\` ON \`categories\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`__new_authors\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`role\` text NOT NULL,
  	\`bio\` text,
  	\`photo_id\` integer,
  	\`initials\` text NOT NULL,
  	\`avatar_class\` text DEFAULT 'bg-brand',
  	\`email\` text,
  	\`is_columnist\` integer DEFAULT false,
  	\`latest_title\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`photo_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_authors\`("id", "name", "slug", "role", "bio", "photo_id", "initials", "avatar_class", "email", "is_columnist", "latest_title", "updated_at", "created_at") SELECT "id", "name", "slug", "role", "bio", "photo_id", "initials", "avatar_class", "email", "is_columnist", "latest_title", "updated_at", "created_at" FROM \`authors\`;`)
  await db.run(sql`DROP TABLE \`authors\`;`)
  await db.run(sql`ALTER TABLE \`__new_authors\` RENAME TO \`authors\`;`)
  await db.run(sql`CREATE UNIQUE INDEX \`authors_slug_idx\` ON \`authors\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`authors_photo_idx\` ON \`authors\` (\`photo_id\`);`)
  await db.run(sql`CREATE INDEX \`authors_updated_at_idx\` ON \`authors\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`authors_created_at_idx\` ON \`authors\` (\`created_at\`);`)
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
  	\`google_ad_metrics_id\` integer,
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
  	FOREIGN KEY (\`google_ad_metrics_id\`) REFERENCES \`google_ad_metrics\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_campaigns_id\`) REFERENCES \`newsletter_campaigns\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_deliveries_id\`) REFERENCES \`newsletter_deliveries\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`subscribers_id\`) REFERENCES \`subscribers\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "ad_campaigns_id", "ad_metrics_id", "articles_id", "article_views_id", "authors_id", "breaking_news_id", "categories_id", "google_ad_metrics_id", "media_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "subscribers_id", "users_id") SELECT "id", "order", "parent_id", "path", "ad_campaigns_id", "ad_metrics_id", "articles_id", "article_views_id", "authors_id", "breaking_news_id", "categories_id", "google_ad_metrics_id", "media_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "subscribers_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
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
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_google_ad_metrics_id_idx\` ON \`payload_locked_documents_rels\` (\`google_ad_metrics_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_campaigns_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_deliveries_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_deliveries_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_subscribers_id_idx\` ON \`payload_locked_documents_rels\` (\`subscribers_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
}
