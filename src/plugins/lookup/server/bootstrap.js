'use strict';

module.exports = ({ strapi }) => {
  const lookupConfig = strapi.config.get('plugin.lookup') || {};
  for (const [key, value] of Object.entries(lookupConfig)) {
    if (value === undefined) {
      throw new Error(`Missing required environment variable for lookup config key "${key}"`);
    }
  }
  for (const [key, value] of Object.entries(lookupConfig.push || {})) {
    if (value === undefined) {
      throw new Error(`Missing required environment variable for lookup push key "${key}"`);
    }
  }
  for (const [key, value] of Object.entries(lookupConfig.links || {})) {
    if (value === undefined) {
      throw new Error(`Missing required environment variable for lookup links key "${key}"`);
    }
  }
};
