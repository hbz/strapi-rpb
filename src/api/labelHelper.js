const fetch = require("node-fetch");

const lastSegment = (uri) => uri && uri.substring(uri.lastIndexOf("/") + 1);
const uriFragment = (uri) => uri && uri.substring(uri.lastIndexOf("#") + 1);

// TODO: move to config, reuse from plugin, see https://docs.strapi.io/dev-docs/configurations/guides/access-configuration-values
// Moving it to e.g. server.js and using from here works fine, but can't access that config from plugin
const supportedIdPrefixes = (value) => ({
    "https://d-nb.info/gnd/": { url: `http://quaoar11.hbz-nrw.de:7100/gnd/search?format=json&q=id:"${value}"`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].preferredName },
    "http://rppd.lobid.org/": { url: `http://rpb1.hbz-nrw.de:1993/search?format=json&q=rppdId:"${lastSegment(value)}"+OR+gndIdentifier:"${lastSegment(value)}"`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].preferredName },
    "http://lobid.org/resources": { url: `http://quaoar11.hbz-nrw.de:7507/resources/${lastSegment(value)}.json`, test: (r) => r, process: (r) => r.title },
    "http://rpb.lobid.org": { url: `http://rpb1.hbz-nrw.de:1991/${lastSegment(value)}?format=json`, test: (r) => r.member && r.member.length > 0, process: (r) => r.member[0].title },
    "http://rpb.lobid.org/sw/": { url: `http://metadaten-nrw.hbz-nrw.de:1339/api/rpb-authorities?pagination[limit]=1&filters[rpbId][$eq]=${lastSegment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.preferredName },
    "http://purl.org/lobid/rpb": { url: `http://metadaten-nrw.hbz-nrw.de:1339/api/rpb-notations?pagination[limit]=1&filters[uri][$endsWith]=${uriFragment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel },
    "https://rpb.lobid.org/spatial": { url: `http://metadaten-nrw.hbz-nrw.de:1339/api/rpb-spatials?pagination[limit]=1&filters[uri][$endsWith]=${uriFragment(value)}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel },
    "https://w3id.org/lobid/rpb-fachgebiete/": { url: `http://metadaten-nrw.hbz-nrw.de:1339/api/fachgebiete?pagination[limit]=1&filters[uri][$eq]=${value}`, test: (r) => r.data.length > 0, process: (r) => r.data[0].attributes.prefLabel }
});


const fetchLabel = async (source) => {
    const response = await fetch(source.url);
    if (!response.ok) {
        console.log(`Unexpected response; status ${response.status} for url ${source.url}`);
        return source.url;
    } else {
        const json = await response.json();
        return source.test(json) ? source.process(json) : null;
    }
}

const withNumbering = (component, string) => {
    return component.numbering ? `${string} ; ${component.numbering}` : string
}

module.exports = {
    fetchLabel: async (source) => {
        return fetchLabel(source);
    },
    labelFor: async (component) => {
        if (component.subjectComponent) {
            return component.subjectComponent.map(c => c["label"]).join(" | ");
        } else if (component.value) {
            const value = component.value.replace(/(http.+):\s.+$/g, '$1');
            const prefixMapping = supportedIdPrefixes(value);
            for (const key in prefixMapping) {
                if (value && value.startsWith(key)) {
                    const label = await fetchLabel(prefixMapping[key]);
                    if (label) {
                        return withNumbering(component, label);
                    }
                }
            }
            return withNumbering(component, value);
        } else {
            console.log("No label found for component: ", component);
        }
    },
    componentsFor: (field, result) => {
        const [mainField, subField] = field.split(".");
        const components = subField ? result[mainField].flatMap(e => e[subField]) : result[field];
        return [components].flat().filter((c) => c && (c.value || c.subjectComponent));
    },
    trimmed: (value) => {
        return value.length > 250 ? value.substring(0, 249) + "..." : value;
    },
};
