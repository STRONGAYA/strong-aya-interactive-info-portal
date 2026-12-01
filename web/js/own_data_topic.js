/**
 * STRONG-AYA Info Portal — the personal block on a topic page: one sentence
 * under the headline statement that says which group of the STRONG AYA data
 * the visitor's latest score falls in, a "You" tag on that group in the
 * legend, and a "Hide my score" button. The wording never diagnoses and never
 * judges a change. docs/plan_own_data.md, section 3.12.
 *
 * The block is marked translate="no" and data-read="personal", so browser
 * translation leaves it alone and read aloud only reads it with a voice of
 * the device itself. It is ordinary page content (no aria-live), read in
 * order after the statement.
 */
(function () {
    'use strict';

    function t(key, params) {
        return typeof window.t === 'function' ? window.t(key, params) : key;
    }

    document.addEventListener('DOMContentLoaded', function () {
        var OD = window.AYA_OWN_DATA;
        if (!OD) return;
        var topicId = (window.location.pathname.split('/').pop() || '').replace(/\.html$/, '');
        var statement = document.querySelector('.vis-card .vis-statement');
        if (!statement || !statement.parentNode) return;

        var block = document.createElement('div');
        block.className = 'own-topic notranslate';
        block.setAttribute('translate', 'no');
        block.setAttribute('data-read', 'personal');
        block.hidden = true;
        var sentence = document.createElement('p');
        sentence.className = 'own-sentence';
        var note = document.createElement('p');
        note.className = 'own-topic-note';
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'own-topic-toggle';
        block.appendChild(sentence);
        block.appendChild(note);
        block.appendChild(toggle);
        statement.parentNode.insertBefore(block, statement.nextSibling);

        var lastVis = null;
        document.addEventListener('aya-vis-render', function (event) {
            lastVis = event.detail && event.detail.vis;
            update();
        });
        document.addEventListener('aya-own-data-change', update);

        function removeYouTags() {
            var container = document.getElementById('visualisation-container');
            if (!container) return;
            container.querySelectorAll('.own-you-tag').forEach(function (tag) { tag.remove(); });
        }

        function update() {
            var group = OD.groupFor(topicId);
            removeYouTags();
            if (!group) {
                block.hidden = true;
                return;
            }
            block.hidden = false;
            var conf = OD.TOPICS[topicId];
            var isAnswer = group.kind === 'detail' || (conf && conf.input === 'answer');
            if (OD.isHidden(topicId)) {
                sentence.textContent = '';
                note.textContent = '';
                toggle.textContent = t(isAnswer ? 'ownData.showAnswer' : 'ownData.showScore');
                return;
            }
            var legendEntries = lastVis ? lastVis.legendData : [];
            var counts = (lastVis && !lastVis.insufficientData) ? lastVis.categoryCounts : null;
            var filtered = !!(lastVis && Object.keys(lastVis.filters || {})
                .some(function (key) { return lastVis.filters[key] && lastVis.filters[key] !== 'all'; }));
            sentence.innerHTML = OD.sentenceHtml(topicId, legendEntries, counts, filtered);
            note.textContent = t('ownData.notDiagnosis');
            toggle.textContent = t(isAnswer ? 'ownData.hideAnswer' : 'ownData.hideScore');

            // the "You" tag on the legend entry that is shown and covers the group
            if (lastVis && group.id && !lastVis.insufficientData) {
                var entry = OD.legendEntryFor(legendEntries, group.id);
                if (entry) {
                    var container = document.getElementById('visualisation-container');
                    var item = container && container.querySelector('.legend-item[data-legend-id="' + entry.id + '"]');
                    var strong = item && item.querySelector('strong');
                    if (strong) {
                        var tag = document.createElement('span');
                        tag.className = 'own-you-tag';
                        tag.textContent = t('ownData.youTag');
                        var spoken = document.createElement('span');
                        spoken.className = 'visually-hidden';
                        spoken.textContent = ' ' + t('ownData.youTagSpoken');
                        tag.appendChild(spoken);
                        strong.appendChild(tag);
                    }
                }
            }
        }

        toggle.addEventListener('click', function () {
            OD.setHidden(topicId, !OD.isHidden(topicId)); // fires aya-own-data-change, which updates the block
            toggle.focus();
        });
    });
})();
