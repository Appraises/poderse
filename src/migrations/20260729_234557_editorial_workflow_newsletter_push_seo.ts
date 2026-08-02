import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'
import { slugify } from '../lib/slug'

type LegacyArticleTag = { tag?: string | null }
type LegacyArticle = {
  id: number
  tags?: LegacyArticleTag[] | null
}

async function migrateLegacyTagsToCanonical(payload: MigrateUpArgs['payload']) {
  const existingTags = await payload.find({
    collection: 'tags',
    depth: 0,
    limit: 1000,
    overrideAccess: true,
  })
  const tagsBySlug = new Map(existingTags.docs.map((tag) => [tag.slug, tag.id]))

  const articles = await payload.find({
    collection: 'articles',
    depth: 0,
    draft: true,
    limit: 1000,
    overrideAccess: true,
  })

  for (const article of articles.docs as LegacyArticle[]) {
    const tagIDs: number[] = []
    const legacyTags = article.tags
      ?.map((row) => row?.tag?.trim())
      .filter((tag): tag is string => Boolean(tag))

    for (const name of legacyTags ?? []) {
      const slug = slugify(name)
      if (!slug) continue
      let tagID = tagsBySlug.get(slug)
      if (!tagID) {
        const created = await payload.create({
          collection: 'tags',
          overrideAccess: true,
          data: { name, slug },
        })
        tagID = created.id
        tagsBySlug.set(slug, tagID)
      }
      tagIDs.push(tagID)
    }

    const uniqueTagIDs = [...new Set(tagIDs)]
    if (uniqueTagIDs.length === 0) continue

    await payload.update({
      collection: 'articles',
      id: article.id,
      overrideAccess: true,
      context: { seed: true },
      data: { canonicalTags: uniqueTagIDs },
    })
  }
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`articles_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`articles_rels_order_idx\` ON \`articles_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_parent_idx\` ON \`articles_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_path_idx\` ON \`articles_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_tags_id_idx\` ON \`articles_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`tags_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_articles_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`tags_id\`) REFERENCES \`tags\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_order_idx\` ON \`_articles_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_parent_idx\` ON \`_articles_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_path_idx\` ON \`_articles_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_tags_id_idx\` ON \`_articles_v_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE TABLE \`editorial_notifications\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`message\` text NOT NULL,
  	\`kind\` text NOT NULL,
  	\`article_id\` integer NOT NULL,
  	\`article_author_id\` integer,
  	\`recipient_id\` integer NOT NULL,
  	\`action_href\` text,
  	\`read_at\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`article_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`recipient_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`editorial_notifications_article_idx\` ON \`editorial_notifications\` (\`article_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_notifications_article_author_idx\` ON \`editorial_notifications\` (\`article_author_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_notifications_recipient_idx\` ON \`editorial_notifications\` (\`recipient_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_notifications_updated_at_idx\` ON \`editorial_notifications\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`editorial_notifications_created_at_idx\` ON \`editorial_notifications\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`editorial_events\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`article_id\` integer NOT NULL,
  	\`article_author_id\` integer,
  	\`actor_id\` integer,
  	\`action\` text NOT NULL,
  	\`previous_status\` text,
  	\`next_status\` text,
  	\`comment\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`article_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`actor_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`editorial_events_article_idx\` ON \`editorial_events\` (\`article_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_events_article_author_idx\` ON \`editorial_events\` (\`article_author_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_events_actor_idx\` ON \`editorial_events\` (\`actor_id\`);`)
  await db.run(sql`CREATE INDEX \`editorial_events_updated_at_idx\` ON \`editorial_events\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`editorial_events_created_at_idx\` ON \`editorial_events\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`tags\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`description\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`tags_slug_idx\` ON \`tags\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`tags_meta_meta_image_idx\` ON \`tags\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`tags_updated_at_idx\` ON \`tags\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`tags_created_at_idx\` ON \`tags\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`push_campaigns\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`message\` text NOT NULL,
  	\`article_id\` integer NOT NULL,
  	\`segment\` text DEFAULT 'geral' NOT NULL,
  	\`status\` text DEFAULT 'draft' NOT NULL,
  	\`scheduled_at\` text,
  	\`sent_at\` text,
  	\`sent_count\` numeric DEFAULT 0,
  	\`failed_count\` numeric DEFAULT 0,
  	\`removed_count\` numeric DEFAULT 0,
  	\`last_error\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`push_campaigns_article_idx\` ON \`push_campaigns\` (\`article_id\`);`)
  await db.run(sql`CREATE INDEX \`push_campaigns_updated_at_idx\` ON \`push_campaigns\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`push_campaigns_created_at_idx\` ON \`push_campaigns\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`push_subscriptions_segments\` (
  	\`order\` integer NOT NULL,
  	\`parent_id\` integer NOT NULL,
  	\`value\` text,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`push_subscriptions\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`push_subscriptions_segments_order_idx\` ON \`push_subscriptions_segments\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`push_subscriptions_segments_parent_idx\` ON \`push_subscriptions_segments\` (\`parent_id\`);`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_articles\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`subtitle\` text,
  	\`image_id\` integer,
  	\`body\` text,
  	\`category_id\` integer,
  	\`author_id\` integer,
  	\`published_at\` text,
  	\`slug\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`editorial_status\` text DEFAULT 'writing',
  	\`review_notes\` text,
  	\`search_text\` text,
  	\`manchete\` integer DEFAULT false,
  	\`mais_lida\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_articles\`("id", "title", "subtitle", "image_id", "body", "category_id", "author_id", "published_at", "slug", "meta_title", "meta_description", "meta_image_id", "editorial_status", "review_notes", "search_text", "manchete", "mais_lida", "updated_at", "created_at", "_status") SELECT "id", "title", "subtitle", "image_id", "body", "category_id", "author_id", "published_at", "slug", "meta_title", "meta_description", "meta_image_id", "editorial_status", "review_notes", "search_text", "manchete", "mais_lida", "updated_at", "created_at", "_status" FROM \`articles\`;`)
  await db.run(sql`DROP TABLE \`articles\`;`)
  await db.run(sql`ALTER TABLE \`__new_articles\` RENAME TO \`articles\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`UPDATE \`articles\` SET \`editorial_status\` = 'writing' WHERE \`editorial_status\` = 'draft';`)
  await db.run(sql`CREATE INDEX \`articles_image_idx\` ON \`articles\` (\`image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_category_idx\` ON \`articles\` (\`category_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_author_idx\` ON \`articles\` (\`author_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`articles_slug_idx\` ON \`articles\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`articles_meta_meta_image_idx\` ON \`articles\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_updated_at_idx\` ON \`articles\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`articles_created_at_idx\` ON \`articles\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`articles__status_idx\` ON \`articles\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new__articles_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_subtitle\` text,
  	\`version_image_id\` integer,
  	\`version_body\` text,
  	\`version_category_id\` integer,
  	\`version_author_id\` integer,
  	\`version_published_at\` text,
  	\`version_slug\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version_editorial_status\` text DEFAULT 'writing',
  	\`version_review_notes\` text,
  	\`version_search_text\` text,
  	\`version_manchete\` integer DEFAULT false,
  	\`version_mais_lida\` integer DEFAULT false,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_category_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new__articles_v\`("id", "parent_id", "version_title", "version_subtitle", "version_image_id", "version_body", "version_category_id", "version_author_id", "version_published_at", "version_slug", "version_meta_title", "version_meta_description", "version_meta_image_id", "version_editorial_status", "version_review_notes", "version_search_text", "version_manchete", "version_mais_lida", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "latest") SELECT "id", "parent_id", "version_title", "version_subtitle", "version_image_id", "version_body", "version_category_id", "version_author_id", "version_published_at", "version_slug", "version_meta_title", "version_meta_description", "version_meta_image_id", "version_editorial_status", "version_review_notes", "version_search_text", "version_manchete", "version_mais_lida", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "latest" FROM \`_articles_v\`;`)
  await db.run(sql`DROP TABLE \`_articles_v\`;`)
  await db.run(sql`ALTER TABLE \`__new__articles_v\` RENAME TO \`_articles_v\`;`)
  await db.run(sql`UPDATE \`_articles_v\` SET \`version_editorial_status\` = 'writing' WHERE \`version_editorial_status\` = 'draft';`)
  await db.run(sql`CREATE INDEX \`_articles_v_parent_idx\` ON \`_articles_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_image_idx\` ON \`_articles_v\` (\`version_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_category_idx\` ON \`_articles_v\` (\`version_category_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_author_idx\` ON \`_articles_v\` (\`version_author_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_slug_idx\` ON \`_articles_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_meta_version_meta_image_idx\` ON \`_articles_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_updated_at_idx\` ON \`_articles_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_created_at_idx\` ON \`_articles_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version__status_idx\` ON \`_articles_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_created_at_idx\` ON \`_articles_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_updated_at_idx\` ON \`_articles_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_latest_idx\` ON \`_articles_v\` (\`latest\`);`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` ADD \`sent_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` ADD \`failed_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` ADD \`open_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` ADD \`click_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` ADD \`last_error\` text;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` ADD \`opened_at\` text;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` ADD \`open_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` ADD \`clicked_at\` text;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` ADD \`click_count\` numeric DEFAULT 0;`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`editorial_notifications_id\` integer REFERENCES editorial_notifications(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`editorial_events_id\` integer REFERENCES editorial_events(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`tags_id\` integer REFERENCES tags(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`push_campaigns_id\` integer REFERENCES push_campaigns(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_editorial_notifications_id_idx\` ON \`payload_locked_documents_rels\` (\`editorial_notifications_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_editorial_events_id_idx\` ON \`payload_locked_documents_rels\` (\`editorial_events_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_tags_id_idx\` ON \`payload_locked_documents_rels\` (\`tags_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_push_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`push_campaigns_id\`);`)
  await migrateLegacyTagsToCanonical(payload)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`articles_rels\`;`)
  await db.run(sql`DROP TABLE \`_articles_v_rels\`;`)
  await db.run(sql`DROP TABLE \`editorial_notifications\`;`)
  await db.run(sql`DROP TABLE \`editorial_events\`;`)
  await db.run(sql`DROP TABLE \`tags\`;`)
  await db.run(sql`DROP TABLE \`push_campaigns\`;`)
  await db.run(sql`DROP TABLE \`push_subscriptions_segments\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	\`breaking_news_id\` integer,
  	\`categories_id\` integer,
  	\`authors_id\` integer,
  	\`media_id\` integer,
  	\`article_views_id\` integer,
  	\`article_metrics_daily_id\` integer,
  	\`subscribers_id\` integer,
  	\`newsletter_campaigns_id\` integer,
  	\`newsletter_deliveries_id\` integer,
  	\`push_subscriptions_id\` integer,
  	\`ad_campaigns_id\` integer,
  	\`ad_metrics_id\` integer,
  	\`google_ad_metrics_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`breaking_news_id\`) REFERENCES \`breaking_news\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`categories_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`authors_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`article_views_id\`) REFERENCES \`article_views\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`article_metrics_daily_id\`) REFERENCES \`article_metrics_daily\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`subscribers_id\`) REFERENCES \`subscribers\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_campaigns_id\`) REFERENCES \`newsletter_campaigns\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_deliveries_id\`) REFERENCES \`newsletter_deliveries\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`push_subscriptions_id\`) REFERENCES \`push_subscriptions\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`ad_campaigns_id\`) REFERENCES \`ad_campaigns\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`ad_metrics_id\`) REFERENCES \`ad_metrics\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`google_ad_metrics_id\`) REFERENCES \`google_ad_metrics\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "articles_id", "breaking_news_id", "categories_id", "authors_id", "media_id", "article_views_id", "article_metrics_daily_id", "subscribers_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "push_subscriptions_id", "ad_campaigns_id", "ad_metrics_id", "google_ad_metrics_id", "users_id") SELECT "id", "order", "parent_id", "path", "articles_id", "breaking_news_id", "categories_id", "authors_id", "media_id", "article_views_id", "article_metrics_daily_id", "subscribers_id", "newsletter_campaigns_id", "newsletter_deliveries_id", "push_subscriptions_id", "ad_campaigns_id", "ad_metrics_id", "google_ad_metrics_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_articles_id_idx\` ON \`payload_locked_documents_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_breaking_news_id_idx\` ON \`payload_locked_documents_rels\` (\`breaking_news_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_authors_id_idx\` ON \`payload_locked_documents_rels\` (\`authors_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_article_views_id_idx\` ON \`payload_locked_documents_rels\` (\`article_views_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_article_metrics_daily_id_idx\` ON \`payload_locked_documents_rels\` (\`article_metrics_daily_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_subscribers_id_idx\` ON \`payload_locked_documents_rels\` (\`subscribers_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_campaigns_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_deliveries_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_deliveries_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_push_subscriptions_id_idx\` ON \`payload_locked_documents_rels\` (\`push_subscriptions_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_ad_campaigns_id_idx\` ON \`payload_locked_documents_rels\` (\`ad_campaigns_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_ad_metrics_id_idx\` ON \`payload_locked_documents_rels\` (\`ad_metrics_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_google_ad_metrics_id_idx\` ON \`payload_locked_documents_rels\` (\`google_ad_metrics_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_articles\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`subtitle\` text,
  	\`image_id\` integer,
  	\`body\` text,
  	\`category_id\` integer,
  	\`author_id\` integer,
  	\`published_at\` text,
  	\`slug\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`meta_image_id\` integer,
  	\`editorial_status\` text DEFAULT 'draft',
  	\`review_notes\` text,
  	\`search_text\` text,
  	\`manchete\` integer DEFAULT false,
  	\`mais_lida\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_articles\`("id", "title", "subtitle", "image_id", "body", "category_id", "author_id", "published_at", "slug", "meta_title", "meta_description", "meta_image_id", "editorial_status", "review_notes", "search_text", "manchete", "mais_lida", "updated_at", "created_at", "_status") SELECT "id", "title", "subtitle", "image_id", "body", "category_id", "author_id", "published_at", "slug", "meta_title", "meta_description", "meta_image_id", "editorial_status", "review_notes", "search_text", "manchete", "mais_lida", "updated_at", "created_at", "_status" FROM \`articles\`;`)
  await db.run(sql`DROP TABLE \`articles\`;`)
  await db.run(sql`ALTER TABLE \`__new_articles\` RENAME TO \`articles\`;`)
  await db.run(sql`UPDATE \`articles\` SET \`editorial_status\` = 'draft' WHERE \`editorial_status\` = 'writing';`)
  await db.run(sql`CREATE INDEX \`articles_image_idx\` ON \`articles\` (\`image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_category_idx\` ON \`articles\` (\`category_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_author_idx\` ON \`articles\` (\`author_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`articles_slug_idx\` ON \`articles\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`articles_meta_meta_image_idx\` ON \`articles\` (\`meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_updated_at_idx\` ON \`articles\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`articles_created_at_idx\` ON \`articles\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`articles__status_idx\` ON \`articles\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`__new__articles_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_subtitle\` text,
  	\`version_image_id\` integer,
  	\`version_body\` text,
  	\`version_category_id\` integer,
  	\`version_author_id\` integer,
  	\`version_published_at\` text,
  	\`version_slug\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_meta_image_id\` integer,
  	\`version_editorial_status\` text DEFAULT 'draft',
  	\`version_review_notes\` text,
  	\`version_search_text\` text,
  	\`version_manchete\` integer DEFAULT false,
  	\`version_mais_lida\` integer DEFAULT false,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_category_id\`) REFERENCES \`categories\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_meta_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new__articles_v\`("id", "parent_id", "version_title", "version_subtitle", "version_image_id", "version_body", "version_category_id", "version_author_id", "version_published_at", "version_slug", "version_meta_title", "version_meta_description", "version_meta_image_id", "version_editorial_status", "version_review_notes", "version_search_text", "version_manchete", "version_mais_lida", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "latest") SELECT "id", "parent_id", "version_title", "version_subtitle", "version_image_id", "version_body", "version_category_id", "version_author_id", "version_published_at", "version_slug", "version_meta_title", "version_meta_description", "version_meta_image_id", "version_editorial_status", "version_review_notes", "version_search_text", "version_manchete", "version_mais_lida", "version_updated_at", "version_created_at", "version__status", "created_at", "updated_at", "latest" FROM \`_articles_v\`;`)
  await db.run(sql`DROP TABLE \`_articles_v\`;`)
  await db.run(sql`ALTER TABLE \`__new__articles_v\` RENAME TO \`_articles_v\`;`)
  await db.run(sql`UPDATE \`_articles_v\` SET \`version_editorial_status\` = 'draft' WHERE \`version_editorial_status\` = 'writing';`)
  await db.run(sql`CREATE INDEX \`_articles_v_parent_idx\` ON \`_articles_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_image_idx\` ON \`_articles_v\` (\`version_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_category_idx\` ON \`_articles_v\` (\`version_category_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_author_idx\` ON \`_articles_v\` (\`version_author_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_slug_idx\` ON \`_articles_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_meta_version_meta_image_idx\` ON \`_articles_v\` (\`version_meta_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_updated_at_idx\` ON \`_articles_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_created_at_idx\` ON \`_articles_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version__status_idx\` ON \`_articles_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_created_at_idx\` ON \`_articles_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_updated_at_idx\` ON \`_articles_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_latest_idx\` ON \`_articles_v\` (\`latest\`);`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` DROP COLUMN \`sent_count\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` DROP COLUMN \`failed_count\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` DROP COLUMN \`open_count\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` DROP COLUMN \`click_count\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_campaigns\` DROP COLUMN \`last_error\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` DROP COLUMN \`opened_at\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` DROP COLUMN \`open_count\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` DROP COLUMN \`clicked_at\`;`)
  await db.run(sql`ALTER TABLE \`newsletter_deliveries\` DROP COLUMN \`click_count\`;`)
}
