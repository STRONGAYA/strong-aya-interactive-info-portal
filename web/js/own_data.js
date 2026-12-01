/**
 * STRONG-AYA Info Portal — "Explore your own data": the topics and details a
 * visitor can enter, the state kept in the sessionStorage of this tab, the
 * checks on what is entered, the groups of the STRONG AYA data, the idle
 * timer and the notices. Nothing leaves the browser: the only storage used
 * is the sessionStorage of the tab, and the only requests the feature makes
 * are the portal's own CSV files (from own_data_page.js).
 * See docs/plan_own_data.md, sections 3.2 to 3.6.
 *
 * This file must load on every page without visualisation.js or portal.js:
 * it only uses window.t, and the DOM, after the page is parsed.
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'aya-own-data';
    var ACTIVITY_KEY = 'aya-own-data-activity';
    var NOTICE_KEY = 'aya-own-data-notice';
    var IDLE_LIMIT_MS = 30 * 60 * 1000;
    var IDLE_WARN_MS = 28 * 60 * 1000;
    var MAX_ENTRIES = 500;
    var MIN_DATE = '1980-01-01';
    // The two limits of the change groups on the functioning topics are
    // provisional (docs/plan_own_data.md, section 8): published change sizes
    // for the QLQ-C30 are 5 to 10 points for groups, and their authors say
    // they do not apply to one person.
    var CHANGE_STEP = 10;
    var CHANGE_LARGE = 20;

    // The ten questionnaire topics a visitor can enter a score for
    // (docs/plan_own_data.md, 3.2). `input` is the check on the value,
    // `grouping` how the topic pages group a score, `scale` the bands of
    // levelGroup(). `standard` is the code of a common terminology where the
    // plan names one; `display` is the fixed English text of the file.
    var TOPICS = {
        anxiety: {
            page: 'module_c/anxiety.html', variable: 'hads_anx', input: 'whole', min: 0, max: 21,
            grouping: 'level', scale: 'hads', code: 'hads-anxiety',
            standard: { system: 'http://snomed.info/sct', code: '401319005', display: 'HAD scale: anxiety score' },
            display: 'HADS anxiety subscale score (0-21)'
        },
        depression: {
            page: 'module_c/depression.html', variable: 'hads_dep', input: 'whole', min: 0, max: 21,
            grouping: 'level', scale: 'hads', code: 'hads-depression',
            standard: { system: 'http://snomed.info/sct', code: '401320004', display: 'HAD scale: depression score' },
            display: 'HADS depression subscale score (0-21)'
        },
        physical_functioning: {
            page: 'module_b/physical_functioning.html', variable: 'pf', input: 'number', min: 0, max: 100,
            grouping: 'change', scale: 'functioning', code: 'eortc-qlq-c30-pf',
            standard: {
                system: 'http://ncicb.nci.nih.gov/xml/owl/EVS/Thesaurus.owl', code: 'C181143',
                display: 'EORTC QLQ-C30 Version 3 - EOR01-FS:Physical Functioning'
            },
            display: 'EORTC QLQ-C30 physical functioning scale score (0-100)'
        },
        role_functioning: {
            page: 'module_b/role_functioning.html', variable: 'rf', input: 'number', min: 0, max: 100,
            grouping: 'change', scale: 'functioning', code: 'eortc-qlq-c30-rf',
            standard: {
                system: 'http://ncicb.nci.nih.gov/xml/owl/EVS/Thesaurus.owl', code: 'C181144',
                display: 'EORTC QLQ-C30 Version 3 - EOR01-FS:Role Functioning'
            },
            display: 'EORTC QLQ-C30 role functioning scale score (0-100)'
        },
        emotional_functioning: {
            page: 'module_b/emotional_functioning.html', variable: 'ef', input: 'number', min: 0, max: 100,
            grouping: 'change', scale: 'functioning', code: 'eortc-qlq-c30-ef',
            standard: {
                system: 'http://ncicb.nci.nih.gov/xml/owl/EVS/Thesaurus.owl', code: 'C181145',
                display: 'EORTC QLQ-C30 Version 3 - EOR01-FS:Emotional Functioning'
            },
            display: 'EORTC QLQ-C30 emotional functioning scale score (0-100)'
        },
        worry: {
            page: 'module_c/worry.html', variable: 'qlq_aya_worry', input: 'number', min: 0, max: 100,
            grouping: 'level', scale: 'qlqAya', code: 'eortc-qlq-aya-worry', standard: null,
            display: 'EORTC QLQ-AYA worry scale score (0-100)'
        },
        relationships: {
            page: 'module_d/relationships.html', variable: 'qlq_aya_relationships', input: 'number', min: 0, max: 100,
            grouping: 'level', scale: 'qlqAya', code: 'eortc-qlq-aya-relationships', standard: null,
            display: 'EORTC QLQ-AYA relationships scale score (0-100)'
        },
        self_esteem: {
            page: 'module_d/self_esteem.html', variable: 'qlq_aya_self_esteem', input: 'number', min: 0, max: 100,
            grouping: 'level', scale: 'qlqAya', code: 'eortc-qlq-aya-self-esteem', standard: null,
            display: 'EORTC QLQ-AYA self-esteem scale score (0-100)'
        },
        romantic_life: {
            page: 'module_d/romantic_life.html', variable: 'qlq_aya_romantic_life', input: 'answer', min: 0, max: 100,
            grouping: 'level', scale: 'answer', code: 'eortc-qlq-aya-romantic-life', standard: null,
            display: 'EORTC QLQ-AYA romantic life item score (0-100)'
        },
        sex_life: {
            page: 'module_d/sex_life.html', variable: 'qlq_aya_sex_life', input: 'answer', min: 0, max: 100,
            grouping: 'level', scale: 'answer', code: 'eortc-qlq-aya-sex-life', standard: null,
            display: 'EORTC QLQ-AYA sex life item score (0-100)'
        }
    };

    // The optional details about the visitor (3.2). `answers` maps each value
    // to its own code (and a standard code where the plan names one).
    var DETAILS = {
        sex: {
            type: 'choice', values: ['male', 'female', 'intersex'], code: 'sex',
            display: 'Sex (self-reported)',
            standard: { system: 'http://loinc.org', code: '46098-0', display: 'Sex' },
            answers: {
                male: {
                    code: 'sex-male', display: 'Male',
                    standard: { system: 'http://snomed.info/sct', code: '248153007', display: 'Male' }
                },
                female: {
                    code: 'sex-female', display: 'Female',
                    standard: { system: 'http://snomed.info/sct', code: '248152002', display: 'Female' }
                },
                intersex: {
                    code: 'sex-intersex', display: 'Intersex',
                    standard: { system: 'http://snomed.info/sct', code: '32570691000036108', display: 'Intersex' }
                }
            }
        },
        cancerType: {
            type: 'choice', values: ['blood', 'solid', 'skin', 'brain'], code: 'cancer-type',
            display: 'Tumour type group (self-reported)',
            answers: {
                blood: {
                    code: 'cancer-type-blood', display: 'Blood cancers (leukaemia, lymphoma)',
                    standard: { system: 'http://snomed.info/sct', code: '127221002', display: 'Malignant hematopoietic neoplasm' }
                },
                solid: { code: 'cancer-type-solid', display: 'Solid tumours' },
                skin: { code: 'cancer-type-skin', display: 'Skin cancer (melanoma)' },
                brain: { code: 'cancer-type-brain', display: 'Brain and nervous system tumours' }
            }
        },
        chemotherapy: { type: 'yesno', code: 'treatment-chemotherapy', display: 'Received chemotherapy (self-reported)' },
        radiotherapy: { type: 'yesno', code: 'treatment-radiotherapy', display: 'Received radiotherapy (self-reported)' },
        hormonetherapy: { type: 'yesno', code: 'treatment-hormone-therapy', display: 'Received hormone therapy (self-reported)' },
        mental_health_support: { type: 'yesno', code: 'mental-health-support', display: 'Received mental health support (self-reported)' }
    };

    // The four answers of the two single-question topics, as the scores the
    // README already describes: "Not at all" = 0, "A little" = 33.33, ...
    var ANSWER_VALUES = { notAtAll: 0, aLittle: 33.33, quiteABit: 66.67, veryMuch: 100 };
    var ANSWER_IDS = ['notAtAll', 'aLittle', 'quiteABit', 'veryMuch'];

    var TOPIC_ORDER = Object.keys(TOPICS);
    function topicIndex(topic) { return TOPIC_ORDER.indexOf(topic); }

    function t(key, params) {
        return typeof window.t === 'function' ? window.t(key, params) : key;
    }

    // ---------------------------------------------------------------
    // Storage: sessionStorage of this tab; a memory fallback keeps the
    // page working when the browser blocks it (private mode), and the
    // own-data page then says so.
    // ---------------------------------------------------------------
    var memFallback = null;
    var storageOK = (function () {
        try {
            var probe = 'aya-own-data-probe';
            window.sessionStorage.setItem(probe, '1');
            window.sessionStorage.removeItem(probe);
            return true;
        } catch (e) {
            return false;
        }
    })();
    function makeMemStorage() {
        var data = {};
        return {
            getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
            setItem: function (k, v) { data[k] = String(v); },
            removeItem: function (k) { delete data[k]; }
        };
    }
    function store() {
        if (storageOK) return window.sessionStorage;
        if (!memFallback) memFallback = makeMemStorage();
        return memFallback;
    }

    // ---------------------------------------------------------------
    // The state (3.3)
    // ---------------------------------------------------------------
    function emptyState() {
        return { v: 1, entries: [], details: {}, hidden: [], saved: false };
    }

    var state = loadState();

    function loadState() {
        var fresh = emptyState();
        var raw = null;
        try { raw = store().getItem(STORAGE_KEY); } catch (e) { return fresh; }
        if (raw === null || raw === undefined || raw === '') return fresh;
        var parsed;
        try { parsed = JSON.parse(raw); } catch (e) { parsed = null; }
        if (!parsed || typeof parsed !== 'object' || parsed.v !== 1 || !Array.isArray(parsed.entries)) {
            try { store().removeItem(STORAGE_KEY); } catch (e) {}
            return fresh;
        }
        var next = emptyState();
        parsed.entries.forEach(function (entry) {
            if (!entry || typeof entry !== 'object') return;
            var check = validateEntry(entry.topic, entry.date, entry.value);
            if (check.ok) next.entries.push({ topic: entry.topic, date: entry.date, value: check.value });
        });
        next.entries.sort(compareEntries);
        if (parsed.details && typeof parsed.details === 'object') {
            Object.keys(parsed.details).forEach(function (key) {
                if (validDetailValue(key, parsed.details[key])) next.details[key] = parsed.details[key];
            });
        }
        if (Array.isArray(parsed.hidden)) {
            parsed.hidden.forEach(function (topic) {
                if (TOPICS[topic] && next.hidden.indexOf(topic) === -1) next.hidden.push(topic);
            });
        }
        next.saved = parsed.saved === true;
        return next;
    }

    function compareEntries(a, b) {
        var d = topicIndex(a.topic) - topicIndex(b.topic);
        if (d !== 0) return d;
        return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
    }

    function isEmptyState() {
        return state.entries.length === 0 && Object.keys(state.details).length === 0;
    }

    function fireChange(reason) {
        if (typeof document !== 'undefined' && document.dispatchEvent && typeof CustomEvent !== 'undefined') {
            document.dispatchEvent(new CustomEvent('aya-own-data-change', { detail: { reason: reason } }));
        }
    }

    // After every change: save, set saved to false (except in markSaved()),
    // record activity and tell the pages
    function commit(reason, keepSaved) {
        if (!keepSaved) state.saved = false;
        try { store().setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        touch();
        fireChange(reason);
    }

    // ---------------------------------------------------------------
    // "Today" and dates (3.4)
    // ---------------------------------------------------------------
    // the tests fix "today" through window.__AYA_TODAY before this file loads
    var todayOverride = (typeof window !== 'undefined' && window.__AYA_TODAY) || null;
    function pad2(n) { return (n < 10 ? '0' : '') + n; }
    // The visitor's local date, YYYY-MM-DD. The tests replace this through
    // _setToday(); in the browser it is built from the local parts of the
    // clock (toISOString() is UTC and is a day off around midnight).
    function today() {
        if (todayOverride) return todayOverride;
        var d = new Date();
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
    function localDateString(d) {
        return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
    }
    function isRealDate(date) {
        var y = +date.slice(0, 4), m = +date.slice(5, 7), d = +date.slice(8, 10);
        var dt = new Date(Date.UTC(y, m - 1, d));
        return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
    }

    function snapAnswer(num) {
        for (var i = 0; i < ANSWER_IDS.length; i++) {
            if (Math.abs(num - ANSWER_VALUES[ANSWER_IDS[i]]) < 0.5) return ANSWER_VALUES[ANSWER_IDS[i]];
        }
        return null;
    }

    // The checks of 3.4, used for typed values, for values read from
    // storage and for values read from a file
    function validateEntry(topic, date, value) {
        var conf = TOPICS[topic];
        if (!conf) return { ok: false, error: 'topic' };
        if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !isRealDate(date) ||
            date < MIN_DATE || date > today()) {
            return { ok: false, error: 'date' };
        }
        var text;
        if (typeof value === 'number') {
            if (!isFinite(value)) return { ok: false, error: conf.input };
            text = String(value);
        } else if (typeof value === 'string') {
            text = value.trim();
            if (text.indexOf(',') !== -1 && text.indexOf('.') === -1) text = text.replace(',', '.');
        } else {
            return { ok: false, error: conf.input };
        }
        // never parseFloat()/Number() on unchecked text: parseFloat('12abc') is 12
        if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return { ok: false, error: conf.input };
        var num = Number(text);
        if (conf.input === 'whole') {
            if (!Number.isInteger(num) || num < conf.min || num > conf.max) return { ok: false, error: 'whole' };
        } else if (conf.input === 'number') {
            if (num < conf.min || num > conf.max) return { ok: false, error: 'number' };
        } else {
            var snapped = snapAnswer(num);
            if (snapped === null) return { ok: false, error: 'answer' };
            num = snapped;
        }
        return { ok: true, value: num };
    }

    function findEntry(topic, date) {
        for (var i = 0; i < state.entries.length; i++) {
            var e = state.entries[i];
            if (e.topic === topic && e.date === date) return e;
        }
        return null;
    }

    function entries(topic) {
        return state.entries
            .filter(function (e) { return !topic || e.topic === topic; })
            .map(function (e) { return { topic: e.topic, date: e.date, value: e.value }; });
    }

    function addEntry(topic, date, value) {
        var check = validateEntry(topic, date, value);
        if (!check.ok) return check;
        var existing = findEntry(topic, date);
        if (existing) {
            existing.value = check.value;
            commit('add', false);
            return { ok: true, replaced: true };
        }
        if (state.entries.length >= MAX_ENTRIES) return { ok: false, error: 'full' };
        state.entries.push({ topic: topic, date: date, value: check.value });
        state.entries.sort(compareEntries);
        commit('add', false);
        return { ok: true, replaced: false };
    }

    function removeEntry(topic, date) {
        var existing = findEntry(topic, date);
        if (!existing) return false;
        state.entries.splice(state.entries.indexOf(existing), 1);
        commit('remove', false);
        return true;
    }

    function validDetailValue(key, value) {
        var conf = DETAILS[key];
        if (!conf) return false;
        if (conf.type === 'choice') return conf.values.indexOf(value) !== -1;
        return value === true || value === false;
    }

    function setDetail(key, value) {
        var conf = DETAILS[key];
        if (!conf) return false;
        if (value === null || value === undefined || value === '') {
            if (!Object.prototype.hasOwnProperty.call(state.details, key)) return true;
            delete state.details[key];
            commit('detail', false);
            return true;
        }
        if (!validDetailValue(key, value)) return false;
        state.details[key] = value;
        commit('detail', false);
        return true;
    }

    function details() {
        return Object.assign({}, state.details);
    }

    // Merge what a file holds into what the tab holds (3.10): an entry whose
    // topic and date are already here is not changed (the tab wins) and
    // counts as `already`; a detail is used only when the field is empty.
    function merge(parsed) {
        var added = 0, already = 0, changedState = false;
        (parsed && parsed.entries ? parsed.entries : []).forEach(function (e) {
            if (!e || typeof e !== 'object') return;
            var check = validateEntry(e.topic, e.date, e.value);
            if (!check.ok) return;
            if (findEntry(e.topic, e.date)) { already++; return; }
            if (state.entries.length >= MAX_ENTRIES) return;
            state.entries.push({ topic: e.topic, date: e.date, value: check.value });
            added++;
            changedState = true;
        });
        state.entries.sort(compareEntries);
        var fileDetails = (parsed && parsed.details && typeof parsed.details === 'object') ? parsed.details : {};
        Object.keys(fileDetails).forEach(function (key) {
            if (!validDetailValue(key, fileDetails[key])) return;
            if (Object.prototype.hasOwnProperty.call(state.details, key)) return;
            state.details[key] = fileDetails[key];
            changedState = true;
        });
        if (changedState) commit('merge', false);
        return { added: added, already: already };
    }

    function markSaved() {
        state.saved = true;
        try { store().setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
        touch();
        fireChange('saved');
    }

    function clear(reason) {
        state = emptyState();
        try {
            store().removeItem(STORAGE_KEY);
            store().removeItem(ACTIVITY_KEY);
            if (reason === 'idle') store().setItem(NOTICE_KEY, 'idle');
            else store().removeItem(NOTICE_KEY);
        } catch (e) {}
        lastTouch = 0;
        fireChange('clear:' + reason);
    }

    function isHidden(topic) {
        return state.hidden.indexOf(topic) !== -1;
    }

    function setHidden(topic, hidden) {
        if (!TOPICS[topic]) return false;
        var i = state.hidden.indexOf(topic);
        if (hidden && i === -1) state.hidden.push(topic);
        if (!hidden && i !== -1) state.hidden.splice(i, 1);
        commit('hidden', false);
        return true;
    }

    // ---------------------------------------------------------------
    // Groups (3.5)
    // ---------------------------------------------------------------
    function levelGroup(topic, value) {
        var conf = TOPICS[topic];
        if (!conf || conf.grouping !== 'level') return null;
        var v = Number(value);
        if (conf.scale === 'hads') {
            if (v <= 7) return 'none';
            if (v <= 10) return 'mild';
            if (v <= 14) return 'moderate';
            return 'severe';
        }
        if (conf.scale === 'qlqAya') {
            if (v < 0.5) return 'notAtAll';
            if (v <= 33.5) return 'aLittle';
            if (v <= 67) return 'quiteABit';
            return 'veryMuch';
        }
        // answer scale: the stored values are exactly the four answer values
        var best = null, bestDist = Infinity;
        ANSWER_IDS.forEach(function (id) {
            var d = Math.abs(v - ANSWER_VALUES[id]);
            if (d < bestDist) { bestDist = d; best = id; }
        });
        return bestDist < 0.5 ? best : null;
    }

    function round2(n) {
        return Math.round(n * 100) / 100;
    }

    function changeGroup(previous, latest) {
        var d = round2(latest - previous);
        if (d <= -CHANGE_LARGE) return 'significantly_declined';
        if (d <= -CHANGE_STEP) return 'declined';
        if (d >= CHANGE_STEP) return 'improved';
        return 'stable';
    }

    // What a page shows for a topic, or null when there is nothing to show
    function groupFor(topic) {
        var detailConf = DETAILS[topic];
        if (detailConf && detailConf.type === 'yesno' &&
            Object.prototype.hasOwnProperty.call(state.details, topic)) {
            var answer = state.details[topic] === true;
            return { kind: 'detail', id: answer ? 'received' : 'notReceived', answer: answer };
        }
        var conf = TOPICS[topic];
        if (!conf) return null;
        var list = entries(topic);
        if (!list.length) return null;
        var latest = list[list.length - 1];
        if (conf.grouping === 'level') {
            return { kind: 'level', id: levelGroup(topic, latest.value), latest: latest };
        }
        if (list.length === 1) return { kind: 'needsTwo', latest: latest };
        var previous = list[list.length - 2];
        return {
            kind: 'change',
            id: changeGroup(previous.value, latest.value),
            latest: latest,
            previous: previous,
            difference: round2(latest.value - previous.value)
        };
    }

    // The filters the topic pages pre-set from the details, or null
    function detailFilters() {
        var d = state.details;
        if (d.sex === undefined && d.cancerType === undefined) return null;
        return { cancerType: d.cancerType || 'all', sex: d.sex || 'all' };
    }

    // The legend entry that covers a group id (the entry itself or one whose
    // `categories` list contains it)
    function legendEntryFor(legendEntries, groupId) {
        for (var i = 0; i < (legendEntries || []).length; i++) {
            var item = legendEntries[i];
            if (item.id === groupId || (item.categories || []).indexOf(groupId) !== -1) return item;
        }
        return null;
    }

    // The personal sentence of a topic (3.12), as HTML built from the texts
    // of the strings file and checked numbers and dates only
    function sentenceHtml(topic, legendEntries, counts, filtered) {
        var group = groupFor(topic);
        if (!group) return '';
        var entry = group.id ? legendEntryFor(legendEntries, group.id) : null;
        var groupLabel = entry ? entry.label : (group.id || '');
        var html;
        if (group.kind === 'detail') {
            html = t(group.answer ? 'ownData.detailYes' : 'ownData.detailNo', { group: groupLabel });
        } else {
            var params = {
                score: formatNumber(group.latest.value),
                date: formatDate(group.latest.date),
                group: groupLabel
            };
            if (group.kind === 'level') {
                html = TOPICS[topic].input === 'answer'
                    ? t('ownData.latestAnswer', {
                        answer: t('legends.' + topic + '.complex.' + group.id + '.label'),
                        date: params.date, group: groupLabel
                    })
                    : t('ownData.latestScore', params);
            } else if (group.kind === 'needsTwo') {
                html = t('ownData.changeNeedsTwo', params);
            } else {
                var points = Math.abs(group.difference);
                var base = {
                    score: params.score, date: params.date, group: groupLabel,
                    previous: formatNumber(group.previous.value),
                    previousDate: formatDate(group.previous.date),
                    points: formatNumber(points), count: points
                };
                html = group.difference < 0 ? t('ownData.changeLower', base)
                    : group.difference > 0 ? t('ownData.changeHigher', base)
                    : t('ownData.changeSame', base);
            }
            if (counts && entry && counts[entry.id] !== undefined && group.kind !== 'needsTwo') {
                html += ' ' + t(filtered ? 'ownData.shareFiltered' : 'ownData.share', { count: counts[entry.id] });
            }
        }
        return html;
    }

    // ---------------------------------------------------------------
    // Idle timer (3.6)
    // ---------------------------------------------------------------
    var lastTouch = 0;
    function touch() {
        if (isEmptyState()) return; // nothing is recorded while the state is empty
        var now = Date.now();
        if (now - lastTouch < 5000) return;
        lastTouch = now;
        try { store().setItem(ACTIVITY_KEY, String(now)); } catch (e) {}
    }

    function idleState(now) {
        if (isEmptyState()) return 'active';
        var last = null;
        try { last = store().getItem(ACTIVITY_KEY); } catch (e) { return 'active'; }
        if (last === null || last === undefined || last === '') return 'active';
        var diff = now - Number(last);
        if (diff < IDLE_WARN_MS) return 'active';
        if (diff < IDLE_LIMIT_MS) return 'warn';
        return 'expired';
    }

    // ---------------------------------------------------------------
    // Formatting in the language of the page
    // ---------------------------------------------------------------
    function pageLang() {
        if (typeof document !== 'undefined' && document.documentElement) {
            return document.documentElement.lang || 'en-GB';
        }
        return 'en-GB';
    }
    var MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
        'August', 'September', 'October', 'November', 'December'];
    // "3 May 2026": the date is built with Date.UTC and read in UTC, so the
    // day never shifts. (The plain fallback is for engines without Intl.)
    function formatDate(iso) {
        var y = +iso.slice(0, 4), m = +iso.slice(5, 7), d = +iso.slice(8, 10);
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
            return new Intl.DateTimeFormat(pageLang(), {
                day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
            }).format(new Date(Date.UTC(y, m - 1, d)));
        }
        return d + ' ' + MONTHS_EN[m - 1] + ' ' + y;
    }
    // "66.67"
    function formatNumber(n) {
        if (typeof Intl !== 'undefined' && Intl.NumberFormat) {
            return new Intl.NumberFormat(pageLang(), { maximumFractionDigits: 2 }).format(n);
        }
        return String(Math.round(n * 100) / 100);
    }

    // ---------------------------------------------------------------
    // The notices and the idle warning on every page (3.6)
    // ---------------------------------------------------------------
    var noticeEl = null;
    var idleDialog = null;
    var warnShown = false;

    function ensureNotice() {
        if (noticeEl || typeof document === 'undefined') return;
        var strip = document.querySelector('main .accessibility-strip');
        if (!strip || !strip.parentNode) return;
        noticeEl = document.createElement('p');
        noticeEl.className = 'own-notice';
        noticeEl.setAttribute('role', 'status');
        strip.parentNode.insertBefore(noticeEl, strip.nextSibling);
    }

    function showNoticeFromStorage() {
        var raw = null;
        try { raw = store().getItem(NOTICE_KEY); } catch (e) { return; }
        if (raw === 'idle') {
            try { store().removeItem(NOTICE_KEY); } catch (e) {}
            if (noticeEl) noticeEl.textContent = t('ownData.idleRemoved');
        }
    }

    function getIdleDialog() {
        if (idleDialog) return idleDialog;
        var dialog = document.createElement('dialog');
        dialog.className = 'portal-modal own-idle-dialog';
        dialog.setAttribute('aria-labelledby', 'own-idle-title');
        var h = document.createElement('h3');
        h.id = 'own-idle-title';
        h.textContent = t('ownData.idleTitle');
        var p = document.createElement('p');
        p.className = 'modal-intro';
        p.textContent = t('ownData.idleText');
        var footer = document.createElement('div');
        footer.className = 'modal-footer';
        var download = document.createElement('button');
        download.type = 'button';
        download.className = 'modal-close modal-cancel';
        download.textContent = t('ownData.idleDownload');
        download.addEventListener('click', function () {
            if (window.AYA_OWN_DATA_FILE && typeof window.AYA_OWN_DATA_FILE.download === 'function') {
                window.AYA_OWN_DATA_FILE.download();
            }
            clear('visitor');
            dialog.close();
            if (noticeEl) noticeEl.textContent = t('ownData.downloadedAndRemoved');
        });
        var keep = document.createElement('button');
        keep.type = 'button';
        keep.className = 'modal-action';
        keep.textContent = t('ownData.idleKeep');
        keep.addEventListener('click', function () {
            touch();
            dialog.close();
        });
        footer.appendChild(download);
        footer.appendChild(keep);
        dialog.appendChild(h);
        dialog.appendChild(p);
        dialog.appendChild(footer);
        // closing the dialog with Escape counts as "Keep my data" (the
        // visitor acted)
        dialog.addEventListener('close', function () { touch(); });
        document.body.appendChild(dialog);
        idleDialog = dialog;
        return dialog;
    }

    function checkIdle() {
        var st = idleState(Date.now());
        if (st === 'expired') {
            if (idleDialog && idleDialog.open) idleDialog.close();
            clear('idle');
            showNoticeFromStorage();
        } else if (st === 'warn') {
            if (!warnShown) {
                warnShown = true;
                var dialog = getIdleDialog();
                if (!dialog.open) dialog.showModal();
            }
        } else {
            warnShown = false;
        }
    }

    if (typeof document !== 'undefined' && typeof window !== 'undefined') {
        // activity is recorded on every interaction, at most once per 5 s
        document.addEventListener('pointerdown', touch, { capture: true, passive: true });
        document.addEventListener('keydown', touch, { capture: true, passive: true });
        document.addEventListener('scroll', touch, { capture: true, passive: true });
        document.addEventListener('visibilitychange', function () {
            if (document.visibilityState === 'visible') checkIdle();
        });
        window.addEventListener('pageshow', checkIdle);
        // the check when the script loads, then every 15 seconds; browsers
        // slow timers in background tabs, so the check on return is what counts
        ensureNotice();
        showNoticeFromStorage();
        checkIdle();
        setInterval(checkIdle, 15000);
    }

    window.AYA_OWN_DATA = {
        TOPICS: TOPICS,
        DETAILS: DETAILS,
        ANSWER_VALUES: ANSWER_VALUES,
        IDLE_LIMIT_MS: IDLE_LIMIT_MS,
        IDLE_WARN_MS: IDLE_WARN_MS,
        entries: entries,
        details: details,
        count: function () { return state.entries.length; },
        isEmpty: isEmptyState,
        isSaved: function () { return state.saved; },
        storageAvailable: function () { return storageOK; },
        validateEntry: validateEntry,
        addEntry: addEntry,
        removeEntry: removeEntry,
        setDetail: setDetail,
        merge: merge,
        markSaved: markSaved,
        clear: clear,
        isHidden: isHidden,
        setHidden: setHidden,
        levelGroup: levelGroup,
        changeGroup: changeGroup,
        groupFor: groupFor,
        detailFilters: detailFilters,
        touch: touch,
        idleState: idleState,
        formatDate: formatDate,
        formatNumber: formatNumber,
        legendEntryFor: legendEntryFor,
        sentenceHtml: sentenceHtml,
        localDateString: localDateString,
        _setToday: function (iso) { todayOverride = iso; window.__AYA_TODAY = iso; }
    };
})();
