// Lookups and labels are resolved by the lookup plugin,
// see src/plugins/lookup/server/services/labels.js
const labels = () => strapi.plugin('lookup').service('labels');


const withNumbering = (component, string) => {
    return component.numbering ? `${string} ; ${component.numbering}` : string
}

module.exports = {
    fetchLabel: async (source) => {
        return labels().fetchLabel(source);
    },
    labelFor: async (component) => {
        if (component.subjectComponent) {
            return component.subjectComponent.map(c => c["label"]).join(" | ");
        } else if (component.value) {
            const value = component.value.replace(/(http.+):\s.+$/g, '$1');
            const label = await labels().labelFor(value);
            if (label) {
                return withNumbering(component, label);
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
