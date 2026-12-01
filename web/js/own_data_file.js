/**
 * STRONG-AYA Info Portal — the file of the visitor's own data (one HL7 FHIR
 * R4 JSON file): build, read and download. Nothing is sent anywhere: the
 * file is made in the browser and offered as a download.
 * docs/plan_own_data.md, sections 3.9 and 3.10. The build, read and download
 * land with milestone 2 of that plan; until then download() is a stub, so
 * that this script can already be loaded on every page (the idle warning's
 * "Download and remove" calls it).
 */
(function () {
    'use strict';

    // namespace of the portal's own codes; to be confirmed by the maintainers
    // before the portal goes public (docs/plan_own_data.md, section 8)
    var CODE_SYSTEM = 'https://strongaya.github.io/strong-aya-info-portal/fhir/CodeSystem/own-data';
    var FILE_FORMAT_VERSION = '1.0.0';

    window.AYA_OWN_DATA_FILE = {
        CODE_SYSTEM: CODE_SYSTEM,
        FILE_FORMAT_VERSION: FILE_FORMAT_VERSION,
        download: function () { /* filled in by milestone 2 of docs/plan_own_data.md */ }
    };
})();
