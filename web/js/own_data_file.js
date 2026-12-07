/**
 * STRONG-AYA Info Portal — the file of the visitor's own data: one HL7 FHIR
 * R4 (4.0.1) JSON file, a Bundle of type "collection" with one anonymous
 * Patient, one Device (this page and the file format version), one
 * Observation per detail and per score, and one Provenance. The file is made
 * and read in the browser; nothing is sent anywhere. It is the FHIR release
 * the draft EEHRxF is built on, but it sets no profile and the portal never
 * claims that the file complies with the EEHRxF or the EHDS.
 * docs/plan_own_data.md, sections 3.9 and 3.10; the target structure is
 * docs/examples/own_data_sample.json.
 *
 * Reading a file never trusts it: only known codes are read, every value goes
 * through the same checks as a typed value, lookups use prototype-less maps
 * (a code like "__proto__" finds nothing), and no text of the file (text,
 * note, method, display) is ever read or copied.
 */
(function () {
    'use strict';

    // namespace of the portal's own codes; to be confirmed by the maintainers
    // before the portal goes public (docs/plan_own_data.md, section 8)
    // TEMPORARY on the test fork (strong-aya-interactive-info-portal); revert to the production
    // address before this branch merges to main.
    var CODE_SYSTEM = 'https://strongaya.github.io/strong-aya-interactive-info-portal/fhir/CodeSystem/own-data';
    var FILE_FORMAT_VERSION = '1.0.0';

    var PATRPT = {
        system: 'http://terminology.hl7.org/CodeSystem/v3-ObservationValue',
        code: 'PATRPT',
        display: 'patient reported'
    };
    var SURVEY_CATEGORY = [{
        coding: [{
            system: 'http://terminology.hl7.org/CodeSystem/observation-category',
            code: 'survey',
            display: 'Survey'
        }]
    }];
    var SELF_REPORTED = 'Self-reported: typed in by the person on a public web page; not verified by a health professional';
    var XHTML = 'http://www.w3.org/1999/xhtml';
    var UNIT_SCORE = { unit: 'score', system: 'http://unitsofmeasure.org', code: '1' };

    function t(key, params) {
        return typeof window.t === 'function' ? window.t(key, params) : key;
    }

    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    // local YYYY-MM-DD of a Date (the clock's own zone, not UTC)
    function localDateString(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
    function lowercaseFirst(text) {
        return text.charAt(0).toLowerCase() + text.slice(1);
    }
    function div(text) {
        return '<div xmlns="' + XHTML + '">' + text + '</div>';
    }

    // A version 4 UUID; crypto.randomUUID() where it exists
    function makeUuid() {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
            return crypto.randomUUID();
        }
        var bytes = new Uint8Array(16);
        crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 0x0f) | 0x40;
        bytes[8] = (bytes[8] & 0x3f) | 0x80;
        var hex = [];
        for (var i = 0; i < 16; i++) hex.push((bytes[i] < 16 ? '0' : '') + bytes[i].toString(16));
        return hex.slice(0, 4).join('') + '-' + hex.slice(4, 6).join('') + '-' + hex.slice(6, 8).join('') +
            '-' + hex.slice(8, 10).join('') + '-' + hex.slice(10, 16).join('');
    }

    function topics() { return window.AYA_OWN_DATA.TOPICS; }
    function detailsConf() { return window.AYA_OWN_DATA.DETAILS; }
    function topicOrder() { return Object.keys(topics()); }

    // --- build (3.9) ---

    // The Observation of one score
    function scoreObservation(conf, entry, patientRef, nowIso, makeId, fullUrlOf) {
        var codings = [{
            system: CODE_SYSTEM,
            code: conf.code,
            display: conf.display
        }];
        if (conf.standard) {
            codings.push({ system: conf.standard.system, code: conf.standard.code, display: conf.standard.display });
        }
        var divText = conf.display + ': ' + String(entry.value) + ' on ' + entry.date + ' (self-reported)';
        return {
            fullUrl: 'urn:uuid:' + makeId(),
            resource: {
                resourceType: 'Observation',
                text: { status: 'generated', div: div(divText) },
                meta: { security: [PATRPT] },
                status: 'final',
                category: SURVEY_CATEGORY,
                code: { coding: codings, text: conf.display },
                subject: { reference: patientRef },
                effectiveDateTime: entry.date,
                issued: nowIso,
                performer: [{ reference: patientRef }],
                valueQuantity: {
                    value: entry.value,
                    unit: UNIT_SCORE.unit,
                    system: UNIT_SCORE.system,
                    code: UNIT_SCORE.code
                },
                method: { text: SELF_REPORTED }
            }
        };
    }

    // The Observation of one detail (a choice or a yes/no answer)
    function detailObservation(key, value, conf, patientRef, todayIso, nowIso, makeId) {
        var codings = [{ system: CODE_SYSTEM, code: conf.code, display: conf.display }];
        if (conf.standard) {
            codings.push({ system: conf.standard.system, code: conf.standard.code, display: conf.standard.display });
        }
        var resource = {
            resourceType: 'Observation',
            text: { status: 'generated', div: div('') },
            meta: { security: [PATRPT] },
            status: 'final',
            category: SURVEY_CATEGORY,
            code: { coding: codings, text: conf.display },
            subject: { reference: patientRef },
            effectiveDateTime: todayIso,
            issued: nowIso,
            performer: [{ reference: patientRef }],
            method: { text: SELF_REPORTED }
        };
        if (conf.type === 'yesno') {
            resource.text.div = div(conf.display + ': ' + (value ? 'yes' : 'no'));
            resource.valueBoolean = value === true;
        } else {
            var answer = conf.answers[value];
            var valueCodings = [{ system: CODE_SYSTEM, code: answer.code, display: answer.display }];
            if (answer.standard) {
                valueCodings.push({
                    system: answer.standard.system, code: answer.standard.code, display: answer.standard.display
                });
            }
            resource.text.div = div(conf.display + ': ' + lowercaseFirst(answer.display));
            resource.valueCodeableConcept = { coding: valueCodings, text: answer.display };
        }
        return { fullUrl: 'urn:uuid:' + makeId(), resource: resource };
    }

    // toBundle(state, now, makeId): pure; state is { entries, details }, now a
    // Date, makeId an optional id maker (the tests give fixed ids)
    function toBundle(state, now, makeId) {
        makeId = makeId || makeUuid;
        var nowIso = now.toISOString();
        var todayIso = localDateString(now);

        var patient = {
            fullUrl: 'urn:uuid:' + makeId(),
            resource: {
                resourceType: 'Patient',
                text: {
                    status: 'generated',
                    div: div('Anonymous person who entered their own details and scores. No identifying data is stored in this file.')
                }
            }
        };
        var device = {
            fullUrl: 'urn:uuid:' + makeId(),
            resource: {
                resourceType: 'Device',
                text: {
                    status: 'generated',
                    div: div('STRONG-AYA Info Portal, page "Explore your own data" (file format version ' + FILE_FORMAT_VERSION + ')')
                },
                deviceName: [{ name: 'STRONG-AYA Info Portal: Explore your own data', type: 'user-friendly-name' }],
                version: [{ value: FILE_FORMAT_VERSION }]
            }
        };
        var patientRef = patient.fullUrl;

        var observationEntries = [];
        // the details in the order of 3.2
        Object.keys(detailsConf()).forEach(function (key) {
            if (!state.details || state.details[key] === undefined) return;
            observationEntries.push(detailObservation(key, state.details[key], detailsConf()[key], patientRef, todayIso, nowIso, makeId));
        });
        // the scores sorted by topic (order of 3.2) and date
        var entries = (state.entries || []).slice().sort(function (a, b) {
            var d = topicOrder().indexOf(a.topic) - topicOrder().indexOf(b.topic);
            return d !== 0 ? d : (a.date < b.date ? -1 : (a.date > b.date ? 1 : 0));
        });
        entries.forEach(function (entry) {
            observationEntries.push(scoreObservation(topics()[entry.topic], entry, patientRef, nowIso, makeId));
        });

        var provenance = {
            fullUrl: 'urn:uuid:' + makeId(),
            resource: {
                resourceType: 'Provenance',
                text: {
                    status: 'generated',
                    div: div('Entered by the person themselves on a self-service web page on ' + todayIso)
                },
                target: observationEntries.map(function (e) { return { reference: e.fullUrl }; }),
                recorded: nowIso,
                agent: [
                    {
                        type: {
                            coding: [{
                                system: 'http://terminology.hl7.org/CodeSystem/provenance-participant-type',
                                code: 'author',
                                display: 'Author'
                            }]
                        },
                        who: { reference: patientRef }
                    },
                    {
                        type: {
                            coding: [{
                                system: 'http://terminology.hl7.org/CodeSystem/provenance-participant-type',
                                code: 'composer',
                                display: 'Composer'
                            }]
                        },
                        who: { reference: device.fullUrl }
                    }
                ]
            }
        };

        return {
            resourceType: 'Bundle',
            meta: { security: [PATRPT] },
            type: 'collection',
            timestamp: nowIso,
            entry: [patient, device].concat(observationEntries, [provenance])
        };
    }

    // --- read (3.10) ---

    // prototype-less lookup tables, so a code like "__proto__" or
    // "constructor" in a file finds nothing
    function ownScoreCodes() {
        var map = Object.create(null);
        Object.keys(topics()).forEach(function (id) { map[topics()[id].code] = id; });
        return map;
    }
    function ownDetailCodes() {
        var map = Object.create(null);
        Object.keys(detailsConf()).forEach(function (key) { map[detailsConf()[key].code] = key; });
        return map;
    }
    function standardScoreCodes() {
        var map = Object.create(null);
        Object.keys(topics()).forEach(function (id) {
            var standard = topics()[id].standard;
            if (standard) map[standard.system + ' ' + standard.code] = id;
        });
        return map;
    }
    function ownAnswerCodes() {
        var map = Object.create(null);
        Object.keys(detailsConf()).forEach(function (key) {
            var conf = detailsConf()[key];
            if (conf.type !== 'choice') return;
            conf.values.forEach(function (value) {
                map[conf.answers[value].code] = { key: key, value: value };
            });
        });
        return map;
    }

    function findCoding(codings, system) {
        if (!Array.isArray(codings)) return null;
        for (var i = 0; i < codings.length; i++) {
            var c = codings[i];
            if (c && typeof c === 'object' && c.system === system && typeof c.code === 'string') return c;
        }
        return null;
    }

    // fromBundle(object): pure; returns { ok, entries, details, skipped, error }
    function fromBundle(object) {
        if (!object || typeof object !== 'object' || Array.isArray(object) ||
            object.resourceType !== 'Bundle' || !Array.isArray(object.entry)) {
            return { ok: false, error: 'notBundle' };
        }
        var scoreCodes = ownScoreCodes();
        var detailCodes = ownDetailCodes();
        var standardCodes = standardScoreCodes();
        var answerCodes = ownAnswerCodes();
        var OD = window.AYA_OWN_DATA;

        var entries = [];
        var details = {};
        var skipped = 0;

        object.entry.forEach(function (entry) {
            var resource = entry && typeof entry === 'object' ? entry.resource : null;
            if (!resource || typeof resource !== 'object' || resource.resourceType !== 'Observation') return;
            var code = resource.code;
            var codings = code && typeof code === 'object' ? code.coding : null;
            if (!Array.isArray(codings)) return;

            // the own code first (FHIR gives the order of the codings no
            // meaning, so all are searched); else a standard code of 3.2
            var own = findCoding(codings, CODE_SYSTEM);
            var topic = null;
            var detailKey = null;
            if (own) {
                if (scoreCodes[own.code]) topic = scoreCodes[own.code];
                else if (detailCodes[own.code]) detailKey = detailCodes[own.code];
                else return; // a known system but an unknown code: ignored
            } else {
                for (var i = 0; i < codings.length; i++) {
                    var c = codings[i];
                    if (c && typeof c === 'object' && typeof c.system === 'string' && typeof c.code === 'string' &&
                        standardCodes[c.system + ' ' + c.code]) {
                        topic = standardCodes[c.system + ' ' + c.code];
                        break;
                    }
                }
                if (!topic) return; // no known code: ignored without counting
            }

            if (topic) {
                var value = null;
                if (resource.valueQuantity && typeof resource.valueQuantity === 'object' &&
                    typeof resource.valueQuantity.value === 'number') {
                    value = resource.valueQuantity.value;
                } else if (typeof resource.valueInteger === 'number') {
                    value = resource.valueInteger;
                }
                var date = typeof resource.effectiveDateTime === 'string'
                    ? resource.effectiveDateTime.slice(0, 10) : null;
                var check = value === null || date === null
                    ? { ok: false } : OD.validateEntry(topic, date, value);
                if (!check.ok) { skipped++; return; }
                entries.push({ topic: topic, date: date, value: check.value });
                return;
            }

            // a detail
            var conf = detailsConf()[detailKey];
            if (conf.type === 'yesno') {
                if (resource.valueBoolean === true || resource.valueBoolean === false) {
                    details[detailKey] = resource.valueBoolean;
                } else {
                    skipped++;
                }
                return;
            }
            var valueConcept = resource.valueCodeableConcept;
            var answerCoding = valueConcept && typeof valueConcept === 'object'
                ? findCoding(valueConcept.coding, CODE_SYSTEM) : null;
            if (answerCoding && answerCodes[answerCoding.code]) {
                var mapped = answerCodes[answerCoding.code];
                details[mapped.key] = mapped.value;
            } else {
                skipped++;
            }
        });

        return { ok: true, entries: entries, details: details, skipped: skipped };
    }

    // --- download ---

    function currentState() {
        var OD = window.AYA_OWN_DATA;
        return { entries: OD.entries(), details: OD.details() };
    }

    function download() {
        var now = new Date();
        var bundle = toBundle(currentState(), now);
        var text = JSON.stringify(bundle, null, 2);
        var blob = new Blob([text], { type: 'application/fhir+json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'strong-aya-my-scores-' + localDateString(now) + '.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        window.AYA_OWN_DATA.markSaved();
    }

    window.AYA_OWN_DATA_FILE = {
        CODE_SYSTEM: CODE_SYSTEM,
        FILE_FORMAT_VERSION: FILE_FORMAT_VERSION,
        toBundle: toBundle,
        fromBundle: fromBundle,
        download: download
    };
})();
