'use strict';

const axios = require('axios');

const lastSegment = (uri) => uri && uri.substring(uri.lastIndexOf('/') + 1);
const uriFragment = (uri) => uri && uri.substring(uri.lastIndexOf('#') + 1);

module.exports = ({ strapi }) => {
  const lookupConfig = strapi.config.get('plugin.lookup');

  const supportedIdPrefixes = (value) => ({
    "https://d-nb.info/gnd/": { url: `${lookupConfig.gnd}/search?format=json&q=id:"${value}"`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].preferredName },
    "http://rppd.lobid.org/": { url: `${lookupConfig.rppd}/search?format=json&q=rppdId:"${lastSegment(value)}"+OR+gndIdentifier:"${lastSegment(value)}"`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].preferredName },
    "http://lobid.org/resources": { url: `${lookupConfig.resources}/${lastSegment(value)}.json`, test: (r) => r, process: (r) => r.title },
    "http://rpb.lobid.org": { url: `${lookupConfig.rpb}/${lastSegment(value)}?format=json`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].title },
    "http://rpb.lobid.org/sw/": { url: `${lookupConfig.strapi}/api/rpb-authorities?pagination[limit]=1&filters[rpbId][$eq]=${lastSegment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.preferredName },
    "http://purl.org/lobid/rpb": { url: `${lookupConfig.strapi}/api/rpb-notations?pagination[limit]=1&filters[uri][$endsWith]=${uriFragment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel },
    "https://rpb.lobid.org/spatial": { url: `${lookupConfig.strapi}/api/rpb-spatials?pagination[limit]=1&filters[uri][$endsWith]=${uriFragment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel },
    "https://w3id.org/lobid/rpb-fachgebiete/": { url: `${lookupConfig.strapi}/api/fachgebiete?pagination[limit]=1&filters[uri][$eq]=${value}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel },
  });

  const fetchLabel = async (source) => {
    const response = await axios.get(source.url, { validateStatus: () => true });
    if (response.status < 200 || response.status >= 300) {
      console.log(`Unexpected response; status ${response.status} for url ${source.url}`);
      return source.url;
    }
    const json = response.data;
    return source.test(json) ? source.process(json) : null;
  };

  return {
    // Same contract as the old labelHelper.fetchLabel (returns the url on failure)
    fetchLabel,
    // Label for a single id value; null if unknown or not resolvable
    async labelFor(value) {
      const mapping = supportedIdPrefixes(value);
      for (const key in mapping) {
        if (value && value.startsWith(key)) {
          const label = await fetchLabel(mapping[key]);
          if (label) return label;
        }
      }
      return null;
    },
  };
};
