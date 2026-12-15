'use strict';

module.exports = ({ strapi }) => ({
  async gnd(ctx) {
    ctx.body = await strapi
      .plugin('lookup')
      .service('lookup')
      .lookupGnd(ctx.request.body.prompt, ctx.request.body.filter);
  },
  async resources(ctx) {
    ctx.body = await strapi
      .plugin('lookup')
      .service('lookup')
      .lookupResources(ctx.request.body.prompt, ctx.request.body.filter);
  },
  async rpb(ctx) {
    ctx.body = await strapi
      .plugin('lookup')
      .service('lookup')
      .lookupRpb(ctx.request.body.prompt, ctx.request.body.filter);
  },
  async rppd(ctx) {
    ctx.body = await strapi
      .plugin('lookup')
      .service('lookup')
      .lookupRppd(ctx.request.body.prompt, ctx.request.body.filter);
  },
  async label(ctx) {
    const id = ctx.query.id;
    ctx.body = {
      label: id ? await strapi
        .plugin('lookup')
        .service('labels')
        .labelFor(id) : null,
    };
  },
  async config(ctx) {
    ctx.body = {
      links: strapi.config.get('plugin.lookup.links'),
    };
  },
});