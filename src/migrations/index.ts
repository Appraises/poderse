import * as migration_20260707_161243_portal_features from './20260707_161243_portal_features';
import * as migration_20260723_003616_google_ad_metrics from './20260723_003616_google_ad_metrics';
import * as migration_20260729_041059_editorial_metrics_seo from './20260729_041059_editorial_metrics_seo';
import * as migration_20260729_234557_editorial_workflow_newsletter_push_seo from './20260729_234557_editorial_workflow_newsletter_push_seo';

export const migrations = [
  {
    up: migration_20260707_161243_portal_features.up,
    down: migration_20260707_161243_portal_features.down,
    name: '20260707_161243_portal_features',
  },
  {
    up: migration_20260723_003616_google_ad_metrics.up,
    down: migration_20260723_003616_google_ad_metrics.down,
    name: '20260723_003616_google_ad_metrics',
  },
  {
    up: migration_20260729_041059_editorial_metrics_seo.up,
    down: migration_20260729_041059_editorial_metrics_seo.down,
    name: '20260729_041059_editorial_metrics_seo',
  },
  {
    up: migration_20260729_234557_editorial_workflow_newsletter_push_seo.up,
    down: migration_20260729_234557_editorial_workflow_newsletter_push_seo.down,
    name: '20260729_234557_editorial_workflow_newsletter_push_seo'
  },
];
