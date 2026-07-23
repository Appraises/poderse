import * as migration_20260707_161243_portal_features from './20260707_161243_portal_features';
import * as migration_20260723_003616_google_ad_metrics from './20260723_003616_google_ad_metrics';

export const migrations = [
  {
    up: migration_20260707_161243_portal_features.up,
    down: migration_20260707_161243_portal_features.down,
    name: '20260707_161243_portal_features',
  },
  {
    up: migration_20260723_003616_google_ad_metrics.up,
    down: migration_20260723_003616_google_ad_metrics.down,
    name: '20260723_003616_google_ad_metrics'
  },
];
