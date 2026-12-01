/**
 * STRONG-AYA Info Portal — the behaviour of web/own_data.html ("Explore your
 * own data"). Everything the visitor enters stays in this tab: the state lives
 * in window.AYA_OWN_DATA (js/own_data.js), the file is handled by
 * window.AYA_OWN_DATA_FILE (js/own_data_file.js), the chart by
 * js/own_data_chart.js. See docs/plan_own_data.md, section 3.7.
 *
 * Milestone 1 of that plan wires the status line, the details, the entry form,
 * the scores table, the ?topic= deep link and "Remove my data"; the download,
 * upload, print and the chart come with the later milestones.
 */
(function () {
    'use strict';

    function t(key, params) {
        return typeof window.t === 'function' ? window.t(key, params) : key;
    }

    // The subjects the topic select groups its options under, with the topics
    // of 3.2 of the plan in their order
    var TOPIC_GROUPS = [
        ['functioning', ['physical_functioning', 'role_functioning', 'emotional_functioning']],
        ['mental_health', ['anxiety', 'depression', 'worry']],
        ['relationships', ['relationships', 'self_esteem', 'romantic_life', 'sex_life']]
    ];

    var OD = window.AYA_OWN_DATA;

    // The topic pages follow the details again after they changed
    function resetFilterChoice() {
        if (typeof saveVisState === 'function') saveVisState({ filters: {}, filtersBy: null });
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var statusEl = document.querySelector('.own-status');
        var messageEl = document.querySelector('.own-message');
        var scoresEl = document.getElementById('own-scores');
        var scoresTitle = document.getElementById('own-scores-title');
        var dataBtn = document.getElementById('own-panel-btn');
        var topicSelect = document.getElementById('own-topic');
        var topicError = document.getElementById('own-topic-error');
        var dateInput = document.getElementById('own-date');
        var dateError = document.getElementById('own-date-error');
        var valueField = document.getElementById('own-value-field');
        var form = document.getElementById('own-add-form');
        var fileInput = document.getElementById('own-file');
        var buttons = {};
        document.querySelectorAll('[data-own]').forEach(function (btn) {
            buttons[btn.getAttribute('data-own')] = btn;
        });
        if (!statusEl || !messageEl || !scoresEl || !topicSelect || !form) return;

        // the "My data" toolbar button opens the panel with the data actions
        var panelBtn = document.getElementById('own-panel-btn');
        var panel = document.getElementById('own-panel');
        if (panelBtn && panel) {
            var closePanel = function () {
                panel.hidden = true;
                panelBtn.setAttribute('aria-expanded', 'false');
            };
            panelBtn.addEventListener('click', function (event) {
                event.stopPropagation();
                var open = panel.hidden;
                panel.hidden = !open;
                panelBtn.setAttribute('aria-expanded', String(open));
            });
            document.addEventListener('click', function (event) {
                if (!panel.hidden && !panel.contains(event.target) && !panelBtn.contains(event.target)) closePanel();
            });
            panel.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && !panel.hidden) {
                    closePanel();
                    panelBtn.focus();
                    event.stopPropagation();
                }
            });
            // choosing an action closes the panel
            panel.querySelectorAll('[data-own]').forEach(function (btn) {
                btn.addEventListener('click', closePanel);
            });
            // the "Read more" link in the intro opens the same panel
            var moreLink = document.getElementById('own-more-link');
            if (moreLink) {
                moreLink.addEventListener('click', function (event) {
                    event.preventDefault();
                    // stop the document-level outside-click handler from
                    // closing the panel again in the same click
                    event.stopPropagation();
                    if (panel.hidden) panelBtn.click();
                    panelBtn.focus();
                });
            }
        }

        scoresTitle.setAttribute('tabindex', '-1');

        // the boxed step toggle: "1 Add my answers" shows the forms,
        // "2 See my results" shows the scores; one group at a time
        var stepGroups = {
            answers: document.getElementById('own-answers'),
            results: document.getElementById('own-results')
        };
        var stepButtons = {};
        document.querySelectorAll('.own-step[data-step]').forEach(function (btn) {
            stepButtons[btn.getAttribute('data-step')] = btn;
            btn.addEventListener('click', function () { showStep(btn.getAttribute('data-step')); });
        });
        function showStep(name) {
            Object.keys(stepGroups).forEach(function (key) {
                if (!stepGroups[key]) return;
                stepGroups[key].hidden = key !== name;
                if (stepButtons[key]) {
                    stepButtons[key].classList.toggle('active', key === name);
                    stepButtons[key].setAttribute('aria-pressed', key === name ? 'true' : 'false');
                }
            });
        }

        if (!OD.storageAvailable()) messageEl.textContent = t('ownData.storageOff');

        // --- 1. status line ---
        function updateStatus() {
            var empty = OD.isEmpty();
            var text;
            if (empty) {
                text = t('ownData.statusNone');
            } else if (OD.count() === 0) {
                text = t('ownData.statusDetails');
            } else {
                text = t('ownData.statusCount', { count: OD.count() });
            }
            text += ' ' + (OD.isSaved() ? t('ownData.statusSaved') : t('ownData.statusUnsaved'));
            statusEl.textContent = text;
            buttons.remove.disabled = empty;
            buttons.download.disabled = empty;
            buttons.print.disabled = empty;
        }

        // --- 2. About you ---
        var detailSelects = Array.prototype.slice.call(document.querySelectorAll('select[data-detail]'));
        function syncDetailSelects() {
            var d = OD.details();
            detailSelects.forEach(function (sel) {
                var value = d[sel.getAttribute('data-detail')];
                sel.value = value === undefined ? '' : String(value);
            });
        }
        detailSelects.forEach(function (sel) {
            sel.addEventListener('change', function () {
                OD.setDetail(sel.getAttribute('data-detail'), sel.value);
                resetFilterChoice();
                messageEl.textContent = t('ownData.detailsSaved');
            });
        });

        // --- 3. topic select ---
        function fillTopicSelect() {
            topicSelect.textContent = '';
            var first = el('option', '', t('ownData.chooseTopic'));
            first.value = '';
            topicSelect.appendChild(first);
            TOPIC_GROUPS.forEach(function (group) {
                var optgroup = el('optgroup');
                optgroup.label = t('subjects.' + group[0]);
                group[1].forEach(function (id) {
                    var option = el('option', '', t('topics.' + id));
                    option.value = id;
                    optgroup.appendChild(option);
                });
                topicSelect.appendChild(optgroup);
            });
        }

        // --- 4. date ---
        var todayIso = OD.localDateString(new Date());
        dateInput.value = todayIso;
        dateInput.max = todayIso;
        dateInput.min = '1980-01-01';

        // --- 5. value field ---
        function clearErrors() {
            [topicError, dateError].forEach(function (p) { p.textContent = ''; });
            var valueError = document.getElementById('own-value-error');
            if (valueError) valueError.textContent = '';
            topicSelect.removeAttribute('aria-invalid');
            dateInput.removeAttribute('aria-invalid');
            var valueControl = document.getElementById('own-value');
            if (valueControl) valueControl.removeAttribute('aria-invalid');
        }

        function showFieldError(errorEl, control, error, conf) {
            errorEl.textContent = t('ownData.errors.' + error, { min: conf ? conf.min : 0, max: conf ? conf.max : 0 });
            control.setAttribute('aria-invalid', 'true');
            control.focus();
        }

        function buildValueField(topicId) {
            valueField.textContent = '';
            if (!topicId) {
                valueField.hidden = true;
                return;
            }
            valueField.hidden = false;
            var conf = OD.TOPICS[topicId];
            var hint = el('p', 'own-hint');
            hint.id = 'own-value-hint';
            var error = el('p', 'own-error');
            error.id = 'own-value-error';
            if (conf.input === 'answer') {
                var fieldset = el('fieldset', 'own-choices');
                fieldset.setAttribute('aria-describedby', 'own-value-hint own-value-error');
                var legend = el('legend', '', t('ownData.answerLabel'));
                fieldset.appendChild(legend);
                Object.keys(OD.ANSWER_VALUES).forEach(function (id) {
                    var label = el('label');
                    var radio = document.createElement('input');
                    radio.type = 'radio';
                    radio.name = 'own-value';
                    radio.value = String(OD.ANSWER_VALUES[id]);
                    label.appendChild(radio);
                    label.appendChild(document.createTextNode(t('legends.' + topicId + '.complex.' + id + '.label')));
                    fieldset.appendChild(label);
                });
                hint.textContent = t('ownData.what.' + topicId);
                fieldset.appendChild(hint);
                fieldset.appendChild(error);
                valueField.appendChild(fieldset);
            } else {
                var label = el('label', '', t('ownData.scoreLabel'));
                label.setAttribute('for', 'own-value');
                var input = document.createElement('input');
                input.type = 'number';
                input.id = 'own-value';
                input.setAttribute('inputmode', 'decimal');
                input.min = String(conf.min);
                input.max = String(conf.max);
                input.step = conf.input === 'whole' ? '1' : '0.01';
                input.setAttribute('aria-describedby', 'own-value-hint own-value-error');
                hint.textContent = t('ownData.what.' + topicId) + ' ' + t('ownData.direction.' + topicId);
                valueField.appendChild(label);
                valueField.appendChild(input);
                valueField.appendChild(hint);
                valueField.appendChild(error);
            }
        }

        topicSelect.addEventListener('change', function () {
            clearErrors();
            buildValueField(topicSelect.value);
        });

        // --- 6. submit ---
        function readValue(topicId) {
            var conf = OD.TOPICS[topicId];
            if (conf.input === 'answer') {
                var checked = valueField.querySelector('input[name="own-value"]:checked');
                return checked ? checked.value : '';
            }
            var input = document.getElementById('own-value');
            return input ? input.value : ''; // the typed text, not valueAsNumber
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            clearErrors();
            var topicId = topicSelect.value;
            var date = dateInput.value;
            var conf = OD.TOPICS[topicId];
            var result = OD.addEntry(topicId, date, readValue(topicId));
            if (!result.ok) {
                if (result.error === 'topic') {
                    showFieldError(topicError, topicSelect, 'topic', conf);
                } else if (result.error === 'date') {
                    showFieldError(dateError, dateInput, 'date', conf);
                } else if (result.error === 'full') {
                    messageEl.textContent = t('ownData.errors.full');
                } else {
                    var valueControl = document.getElementById('own-value') ||
                        valueField.querySelector('input[name="own-value"]');
                    showFieldError(document.getElementById('own-value-error'), valueControl, result.error, conf);
                }
                return;
            }
            var valueControl = document.getElementById('own-value');
            if (valueControl) valueControl.value = '';
            valueField.querySelectorAll('input[name="own-value"]').forEach(function (r) { r.checked = false; });
            messageEl.textContent = t(result.replaced ? 'ownData.changed' : 'ownData.added', {
                topic: t('topics.' + topicId), date: OD.formatDate(date)
            });
            drawScores();
        });

        // --- the shares of the STRONG AYA groups, from the topic's CSV ---
        // topicId -> { shares: { legendId: out of 100 }, bands: [...] } or null when the CSV failed
        var csvCache = {};

        function legendFor(topicId) {
            if (typeof VISUALISATION_CONFIGS === 'undefined') return [];
            var config = VISUALISATION_CONFIGS[topicId];
            if (config && config.legend && config.legend.complex) return config.legend.complex;
            if (typeof LEGEND_CONFIGS !== 'undefined' && LEGEND_CONFIGS.functioning) return LEGEND_CONFIGS.functioning.complex;
            return [];
        }

        function loadCsvData() {
            if (typeof VISUALISATION_CONFIGS === 'undefined' || typeof parseCountsCsv === 'undefined') return;
            Object.keys(OD.TOPICS).forEach(function (topicId) {
                var config = VISUALISATION_CONFIGS[topicId];
                if (!config || !config.dataUrl) { csvCache[topicId] = null; return; }
                fetch(config.dataUrl).then(function (response) {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.text();
                }).then(function (text) {
                    var raw = parseCountsCsv(text);
                    var legend = legendFor(topicId);
                    var sharesArr = (typeof peopleOutOf100 === 'function' && typeof rawCountForEntry === 'function')
                        ? peopleOutOf100(legend.map(function (item) { return rawCountForEntry(raw, item); }))
                        : legend.map(function () { return null; });
                    var shares = {};
                    legend.forEach(function (item, i) { shares[item.id] = sharesArr[i]; });
                    csvCache[topicId] = {
                        shares: shares,
                        bands: OD.TOPICS[topicId].grouping === 'change' ? [] :
                            window.AYA_OWN_DATA_CHART.bandsFor(topicId, legend, shares)
                    };
                    drawScores();
                }).catch(function () {
                    csvCache[topicId] = null; // no bands, no share
                    drawScores();
                });
            });
        }

        // --- 7. your scores ---
        function groupLabelFor(topicId, groupId, isFunctioning) {
            return isFunctioning
                ? t('legends.functioning.complex.' + groupId + '.label')
                : t('legends.' + topicId + '.complex.' + groupId + '.label');
        }

        // --- one topic at a time in the results step: a card per topic on
        // top, and only the selected topic's block below ---
        var cardsEl = document.getElementById('own-cards');
        var selectedTopic = null;
        var chartOptions = {};
        function showTopic(topicId) {
            selectedTopic = topicId;
            scoresEl.querySelectorAll('.own-topic-block').forEach(function (b) {
                b.hidden = b.id !== 'own-topic-' + topicId;
            });
            // the block was hidden while drawn, so its chart could not be
            // matched to the legend height; redraw it now that it is visible
            if (chartOptions[topicId] && window.AYA_OWN_DATA_CHART) {
                var div = document.querySelector('#own-topic-' + topicId + ' .own-chart');
                if (div) window.AYA_OWN_DATA_CHART.render(div, chartOptions[topicId]);
            }
            if (cardsEl) cardsEl.querySelectorAll('.own-card-btn').forEach(function (c) {
                var on = c.getAttribute('data-topic') === topicId;
                c.classList.toggle('active', on);
                c.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
        }

        function drawScores() {
            scoresEl.textContent = '';
            if (cardsEl) cardsEl.textContent = '';
            if (OD.count() === 0) {
                scoresEl.appendChild(el('p', '', t('ownData.empty')));
                if (cardsEl) cardsEl.hidden = true;
                return;
            }
            var withEntries = [];
            Object.keys(OD.TOPICS).forEach(function (topicId) {
                var list = OD.entries(topicId);
                if (!list.length) return;
                withEntries.push(topicId);
                var conf = OD.TOPICS[topicId];
                var isFunctioning = conf.grouping === 'change';

                var block = el('section', 'own-topic-block');
                block.id = 'own-topic-' + topicId;
                var heading = el('h3', '', t('topics.' + topicId));
                heading.id = 'own-topic-' + topicId + '-title';
                heading.setAttribute('tabindex', '-1');
                block.setAttribute('aria-labelledby', heading.id);
                block.appendChild(heading);
                block.appendChild(el('p', 'own-direction', t('ownData.direction.' + topicId)));
                var chartDiv = el('div', 'own-chart');
                block.appendChild(chartDiv);
                var sentence = el('p', 'own-sentence');
                block.appendChild(sentence);
                block.appendChild(el('p', 'own-topic-note', t('ownData.notDiagnosis')));

                block.appendChild(el('h4', 'own-table-title', t('ownData.tableTitle', { topic: t('topics.' + topicId) })));
                var wrapper = el('div', 'data-table-wrapper');
                var table = el('table', 'data-table own-table');
                var caption = document.createElement('caption');
                caption.textContent = t('ownData.tableCaption', { topic: t('topics.' + topicId) });
                table.appendChild(caption);
                var thead = document.createElement('thead');
                var headRow = document.createElement('tr');
                [t('ownData.tableDate'),
                    conf.input === 'answer' ? t('ownData.tableAnswer') : t('ownData.tableScore'),
                    t('ownData.tableGroup')
                ].forEach(function (text) {
                    var th = document.createElement('th');
                    th.scope = 'col';
                    th.textContent = text;
                    headRow.appendChild(th);
                });
                var removeHead = document.createElement('th');
                removeHead.scope = 'col';
                removeHead.className = 'visually-hidden';
                removeHead.textContent = t('ownData.tableRemove');
                headRow.appendChild(removeHead);
                thead.appendChild(headRow);
                table.appendChild(thead);

                var tbody = document.createElement('tbody');
                for (var r = 0; r < list.length; r++) {
                    var entry = list[list.length - 1 - r]; // newest first
                    var row = document.createElement('tr');
                    var dateCell = document.createElement('th');
                    dateCell.scope = 'row';
                    dateCell.textContent = OD.formatDate(entry.date);
                    row.appendChild(dateCell);
                    var valueCell = el('td');
                    valueCell.textContent = conf.input === 'answer'
                        ? t('legends.' + topicId + '.complex.' + OD.levelGroup(topicId, entry.value) + '.label')
                        : OD.formatNumber(entry.value);
                    row.appendChild(valueCell);
                    var groupCell = el('td');
                    if (isFunctioning) {
                        var chronological = list.length - 1 - r; // position in oldest-first order
                        groupCell.textContent = chronological === 0
                            ? t('ownData.noGroupYet')
                            : groupLabelFor(topicId, OD.changeGroup(list[chronological - 1].value, entry.value), true);
                    } else {
                        groupCell.textContent = groupLabelFor(topicId, OD.levelGroup(topicId, entry.value), false);
                    }
                    row.appendChild(groupCell);
                    var removeCell = el('td');
                    var removeBtn = el('button', 'own-remove');
                    removeBtn.type = 'button';
                    removeBtn.setAttribute('aria-label', t('ownData.removeEntry', { date: OD.formatDate(entry.date) }));
                    removeBtn.appendChild(el('i', 'fas fa-trash'));
                    removeBtn.firstChild.setAttribute('aria-hidden', 'true');
                    removeBtn.addEventListener('click', function (tid, iso) {
                        return function () {
                            OD.removeEntry(tid, iso);
                            messageEl.textContent = t('ownData.removed', {
                                topic: t('topics.' + tid), date: OD.formatDate(iso)
                            });
                            drawScores();
                            var headingAfter = document.getElementById('own-topic-' + tid + '-title');
                            (headingAfter || scoresTitle).focus();
                        };
                    }(topicId, entry.date));
                    removeCell.appendChild(removeBtn);
                    row.appendChild(removeCell);
                    tbody.appendChild(row);
                }
                table.appendChild(tbody);
                wrapper.appendChild(table);
                block.appendChild(wrapper);

                var linkP = el('p');
                var link = el('a', 'own-btn own-topic-link', t('ownData.topicLink'));
                link.href = conf.page;
                linkP.appendChild(link);
                block.appendChild(linkP);

                // the personal sentence (with the share) and the trend chart
                var cache = csvCache[topicId];
                var legendEntries = legendFor(topicId);
                sentence.innerHTML = OD.sentenceHtml(topicId, legendEntries, cache ? cache.shares : null, false);
                if (window.AYA_OWN_DATA_CHART && list.length) {
                    var count = list.length;
                    var summary = count > 1
                        ? t('ownData.chartSummary', {
                            count: count, topic: t('topics.' + topicId),
                            first: OD.formatDate(list[0].date), last: OD.formatDate(list[count - 1].date)
                        })
                        : t('ownData.chartSummaryOne', { topic: t('topics.' + topicId), date: OD.formatDate(list[0].date) });
                    var chartOpts = {
                        topicId: topicId,
                        entries: list,
                        bands: cache && cache.bands ? cache.bands : [],
                        title: t('ownData.chartTitle', { topic: t('topics.' + topicId) }),
                        summary: summary
                    };
                    chartOptions[topicId] = chartOpts;
                    window.AYA_OWN_DATA_CHART.render(chartDiv, chartOpts);
                }

                scoresEl.appendChild(block);
            });

            // the summary cards, one per topic with entries
            if (cardsEl) {
                withEntries.forEach(function (topicId) {
                    var list = OD.entries(topicId);
                    var conf = OD.TOPICS[topicId];
                    var latest = list[list.length - 1];
                    var group = OD.groupFor(topicId);
                    var valueText = conf.input === 'answer'
                        ? t('legends.' + topicId + '.complex.' + OD.levelGroup(topicId, latest.value) + '.label')
                        : OD.formatNumber(latest.value);
                    var line;
                    if (group && (group.kind === 'level' || group.kind === 'change')) {
                        line = t(conf.input === 'answer' ? 'ownData.cardLatestAnswer' : 'ownData.cardLatest', {
                            value: valueText,
                            group: groupLabelFor(topicId, group.id, group.kind === 'change')
                        });
                    } else {
                        line = t(conf.input === 'answer' ? 'ownData.cardFirstAnswer' : 'ownData.cardFirst', {
                            value: valueText
                        });
                    }
                    var btn = el('button', 'own-card-btn');
                    btn.type = 'button';
                    btn.setAttribute('data-topic', topicId);
                    btn.setAttribute('aria-pressed', 'false');
                    btn.appendChild(el('strong', '', t('topics.' + topicId)));
                    btn.appendChild(el('span', 'own-card-line', line));
                    btn.addEventListener('click', function () {
                        showTopic(topicId);
                        var h = document.getElementById('own-topic-' + topicId + '-title');
                        if (h) h.focus();
                    });
                    cardsEl.appendChild(btn);
                });
                cardsEl.hidden = withEntries.length === 0;
            }
            var wanted = (selectedTopic && OD.entries(selectedTopic).length) ? selectedTopic : withEntries[0];
            if (wanted) showTopic(wanted);
        }

        // --- 8. ?topic=<id> ---
        function applyTopicParam() {
            var wanted = null;
            try { wanted = new URLSearchParams(window.location.search).get('topic'); } catch (e) {}
            if (!wanted || !OD.TOPICS[wanted]) return;
            topicSelect.value = wanted;
            buildValueField(wanted);
            if (OD.entries(wanted).length) {
                var heading = document.getElementById('own-topic-' + wanted + '-title');
                if (heading) {
                    showStep('results');
                    showTopic(wanted);
                    heading.scrollIntoView();
                    heading.focus();
                    return;
                }
            }
            showStep('answers');
            topicSelect.focus();
        }

        // --- 9. download ---
        if (buttons.download) {
            buttons.download.addEventListener('click', function () {
                window.AYA_OWN_DATA_FILE.download();
                messageEl.textContent = t('ownData.downloaded');
            });
        }

        // --- 10. upload ---
        function handleFile(file) {
            if (!file) return;
            if (file.size > 1000000) {
                messageEl.textContent = t('ownData.uploadTooLarge');
                return;
            }
            file.text().then(function (text) {
                var parsed = null;
                try { parsed = JSON.parse(text); } catch (e) { parsed = null; }
                var result = parsed ? window.AYA_OWN_DATA_FILE.fromBundle(parsed) : null;
                if (!result || !result.ok) {
                    messageEl.textContent = t('ownData.uploadUnreadable');
                    return;
                }
                var counts = OD.merge(result);
                var msg;
                if (counts.added === 0 && counts.already === 0 && result.skipped === 0) {
                    msg = t('ownData.uploadNothing');
                } else {
                    msg = t('ownData.uploadAdded', { count: counts.added });
                    if (counts.already > 0) msg += ' ' + t('ownData.uploadAlready', { count: counts.already });
                    if (result.skipped > 0) msg += ' ' + t('ownData.uploadSkipped', { count: result.skipped });
                }
                messageEl.textContent = msg;
            }).catch(function () {
                messageEl.textContent = t('ownData.uploadUnreadable');
            });
        }
        if (buttons.upload && fileInput) {
            buttons.upload.addEventListener('click', function () { fileInput.click(); });
            fileInput.addEventListener('change', function () {
                handleFile(fileInput.files && fileInput.files[0]);
                fileInput.value = ''; // the same file can be chosen again
            });
        }

        // --- 11. print or save as PDF ---
        var printHeader = document.querySelector('.own-print-header');
        function fillPrintHeader() {
            if (!printHeader) return;
            printHeader.textContent = '';
            var heading = el('h2', '', t('ownData.printTitle'));
            printHeader.appendChild(heading);
            printHeader.appendChild(el('p', '', t('ownData.printNote', {
                date: OD.formatDate(OD.localDateString(new Date()))
            })));
            var d = OD.details();
            var items = [];
            detailSelects.forEach(function (sel) {
                var key = sel.getAttribute('data-detail');
                if (d[key] === undefined) return;
                var label = sel.closest('.own-field').querySelector('label');
                items.push((label ? label.textContent : key) + ': ' + sel.options[sel.selectedIndex].textContent);
            });
            if (items.length) {
                var list = el('ul');
                items.forEach(function (item) { list.appendChild(el('li', '', item)); });
                printHeader.appendChild(list);
            }
        }
        if (buttons.print) {
            buttons.print.addEventListener('click', function () {
                fillPrintHeader();
                window.print();
            });
        }
        window.addEventListener('beforeprint', fillPrintHeader);

        // --- 12. remove my data ---
        if (buttons.remove) {
            buttons.remove.addEventListener('click', function () {
                if (typeof window.AYA_PORTAL === 'undefined' || !window.AYA_PORTAL.openModal) return;
                window.AYA_PORTAL.openModal(
                    t('ownData.removeTitle'), t('ownData.removeText'), '',
                    {
                        label: t('ownData.removeConfirm'),
                        run: function () {
                            OD.clear('visitor');
                            resetFilterChoice();
                            messageEl.textContent = t('ownData.removedAll');
                            if (dataBtn) dataBtn.focus();
                        }
                    }
                );
            });
        }

        // --- 13. draw everything ---
        function drawAll() {
            updateStatus();
            syncDetailSelects();
            drawScores();
        }
        fillTopicSelect();
        drawAll();
        loadCsvData();
        applyTopicParam();
        document.addEventListener('aya-own-data-change', drawAll);
        window.addEventListener('pageshow', drawAll);
    });
})();
