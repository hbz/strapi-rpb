'use strict';

module.exports = {
  default: ({ env }) => ({
    // All values must be provided via environment variables (see .env.example)
    gnd: env('LOOKUP_GND'),
    resources: env('LOOKUP_RESOURCES'),
    rpb: env('LOOKUP_RPB'),
    rpbResources: env('LOOKUP_RPB_RESOURCES'),
    rppd: env('LOOKUP_RPPD'),
    strapi: env('LOOKUP_STRAPI'),
    push: {
      rpb: env('PUSH_RPB'),
      biblioVino: env('PUSH_BIBLIOVINO'),
    },
    links: {
      rpb: env('LINK_RPB'),
      biblioVino: env('LINK_BIBLIOVINO'),
      rppd: env('LINK_RPPD'),
    },
  }),
  validator() {},
};
