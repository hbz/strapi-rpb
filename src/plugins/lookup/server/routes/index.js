module.exports = [
  {
    method: 'POST',
    path: '/gnd',
    handler: 'lookupController.gnd',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/resources',
    handler: 'lookupController.resources',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/rpb',
    handler: 'lookupController.rpb',
    config: {
      policies: [],
    },
  },
  {
    method: 'POST',
    path: '/rppd',
    handler: 'lookupController.rppd',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/label',
    handler: 'lookupController.label',
    config: {
      policies: [],
    },
  },
  {
    method: 'GET',
    path: '/config',
    handler: 'lookupController.config',
    config: {
      policies: [],
    },
  },
];
