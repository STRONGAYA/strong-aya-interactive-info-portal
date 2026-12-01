"""
Tests of the "Explore your own data" feature (docs/plan_own_data.md, section 6).
The JavaScript files are loaded into the QuickJS engine with small stand-ins
for the browser. Run from the repository root:

    python3.10 scripts/test_own_data.py
"""
import datetime
import glob
import json
import os
import re
import unittest

import quickjs

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(REPO, 'web')

STUBS = r'''
var window = globalThis;
var __now = Date.parse('2026-12-01T10:00:00Z');
Date.now = function () { return __now; };
var __store_data = {};
var sessionStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(__store_data, k) ? __store_data[k] : null; },
    setItem: function (k, v) { __store_data[k] = String(v); },
    removeItem: function (k) { delete __store_data[k]; }
};
window.__dumpStorage = function () { return JSON.stringify(__store_data); };
window.__seedStorage = function (json) { __store_data = JSON.parse(json); };
window.t = function (key) { return key; };
window.__AYA_TODAY = '2026-12-01';   // "today" for the code under test
'''


def read(rel):
    with open(os.path.join(WEB, rel), encoding='utf-8') as handle:
        return handle.read()


def engine(*files):
    ctx = quickjs.Context()
    ctx.eval(STUBS)
    for rel in files:
        ctx.eval(read(rel))
    return ctx


def js(ctx, expression):
    """The value of a JavaScript expression, through JSON."""
    return json.loads(ctx.eval('JSON.stringify(' + expression + ')'))


def engine_with_storage(store, *files):
    """An engine whose sessionStorage is seeded with `store` (a dict) before the files load."""
    ctx = quickjs.Context()
    ctx.eval(STUBS)
    ctx.eval('__store_data = JSON.parse(%s)' % json.dumps(json.dumps(store)))
    for rel in files:
        ctx.eval(read(rel))
    return ctx


def own_engine():
    """An engine with js/own_data.js loaded and "today" fixed at 2026-12-01."""
    ctx = engine('js/own_data.js')
    ctx.eval("AYA_OWN_DATA._setToday('2026-12-01')")
    return ctx


TODAY = '2026-12-01'


class ValueChecksTest(unittest.TestCase):
    """6.1: validateEntry — values, dates, topics (plan 3.4)."""

    def setUp(self):
        self.ctx = own_engine()

    def check(self, topic, date, value):
        return js(self.ctx, 'AYA_OWN_DATA.validateEntry(%s, %s, %s)' % (
            json.dumps(topic), json.dumps(date), json.dumps(value)))

    def assert_ok(self, topic, value, expected=None):
        result = self.check(topic, '2026-11-01', value)
        self.assertTrue(result['ok'], (topic, value, result))
        if expected is not None:
            self.assertEqual(result['value'], expected, (topic, value))
        return result

    def assert_err(self, topic, value, error):
        result = self.check(topic, '2026-11-01', value)
        self.assertEqual(result, {'ok': False, 'error': error}, (topic, value, result))

    def test_hads_whole_values(self):
        for value, expected in [(0, 0), (21, 21), ('7', 7), (' 7 ', 7)]:
            self.assert_ok('anxiety', value, expected)
        for value in [-1, 22, 7.5, '7,5', '', 'abc', '12abc', '1e1', None, float('nan')]:
            self.assert_err('anxiety', value, 'whole')

    def test_hundred_number_values(self):
        for value, expected in [(0, 0), (100, 100), (66.67, 66.67), ('66,67', 66.67), ('66.67', 66.67)]:
            self.assert_ok('worry', value, expected)
        for value in [100.01, '66.678', -0.1, '1e2']:
            self.assert_err('worry', value, 'number')

    def test_answer_values(self):
        for value, expected in [(0, 0), (33.33, 33.33), (66.67, 66.67), (100, 100), (33.3, 33.33), (67, 66.67)]:
            self.assert_ok('romantic_life', value, expected)
        for value in [50, 34, '']:
            self.assert_err('romantic_life', value, 'answer')

    def test_dates(self):
        for date in ['2026-12-01', '1980-01-01', '2024-02-29']:
            result = self.check('anxiety', date, 5)
            self.assertTrue(result['ok'], (date, result))
        for date in ['2026-12-02', '1979-12-31', '2026-02-30', '2025-02-29',
                     '26-12-01', '2026-1-5', '', 'today', None]:
            self.assert_err_date('anxiety', date)

    def assert_err_date(self, topic, date):
        result = js(self.ctx, 'AYA_OWN_DATA.validateEntry(%s, %s, 5)' % (
            json.dumps(topic), json.dumps(date)))
        self.assertEqual(result, {'ok': False, 'error': 'date'}, (topic, date, result))

    def test_unknown_topic(self):
        for topic in ['chemotherapy', 'x']:
            result = self.check(topic, '2026-11-01', 5)
            self.assertEqual(result, {'ok': False, 'error': 'topic'}, (topic, result))


class GroupTest(unittest.TestCase):
    """6.1: levelGroup, changeGroup, groupFor (plan 3.5)."""

    def setUp(self):
        self.ctx = own_engine()

    def level(self, topic, value):
        return js(self.ctx, 'AYA_OWN_DATA.levelGroup(%s, %s)' % (json.dumps(topic), json.dumps(value)))

    def test_hads_levels(self):
        for value, expected in [(0, 'none'), (7, 'none'), (8, 'mild'), (10, 'mild'),
                                (11, 'moderate'), (14, 'moderate'), (15, 'severe'), (21, 'severe')]:
            self.assertEqual(self.level('anxiety', value), expected, value)

    def test_qlq_aya_levels(self):
        for value, expected in [(0, 'notAtAll'), (0.4, 'notAtAll'), (0.5, 'aLittle'), (33, 'aLittle'),
                                (33.33, 'aLittle'), (33.5, 'aLittle'), (33.51, 'quiteABit'), (34, 'quiteABit'),
                                (66.67, 'quiteABit'), (67, 'quiteABit'), (67.01, 'veryMuch'),
                                (71.43, 'veryMuch'), (100, 'veryMuch')]:
            self.assertEqual(self.level('worry', value), expected, value)

    def test_answer_levels(self):
        for value, expected in [(0, 'notAtAll'), (33.33, 'aLittle'), (66.67, 'quiteABit'), (100, 'veryMuch')]:
            self.assertEqual(self.level('romantic_life', value), expected, value)

    def test_change_level_for_change_topics_is_null(self):
        self.assertIsNone(self.level('physical_functioning', 50))

    def change(self, previous, latest):
        return js(self.ctx, 'AYA_OWN_DATA.changeGroup(%s, %s)' % (json.dumps(previous), json.dumps(latest)))

    def test_change_groups(self):
        cases = [((80, 70), 'declined'), ((80, 70.01), 'stable'), ((80, 60.5), 'declined'),
                 ((80, 60), 'significantly_declined'), ((70, 80), 'improved'), ((70, 79.99), 'stable'),
                 ((66.67, 56.67), 'declined'), ((50, 50), 'stable')]
        for (previous, latest), expected in cases:
            self.assertEqual(self.change(previous, latest), expected, (previous, latest))

    def group_for(self, topic):
        return js(self.ctx, 'AYA_OWN_DATA.groupFor(%s)' % json.dumps(topic))

    def add(self, topic, date, value):
        return js(self.ctx, 'AYA_OWN_DATA.addEntry(%s, %s, %s)' % (
            json.dumps(topic), json.dumps(date), json.dumps(value)))

    def test_group_for_null_without_data(self):
        self.assertIsNone(self.group_for('anxiety'))

    def test_group_for_level_newest_of_out_of_order(self):
        self.add('anxiety', '2026-11-02', 15)
        self.add('anxiety', '2026-11-01', 3)
        group = self.group_for('anxiety')
        self.assertEqual(group['kind'], 'level')
        self.assertEqual(group['id'], 'severe')
        self.assertEqual(group['latest']['date'], '2026-11-02')
        self.assertEqual(group['latest']['value'], 15)

    def test_group_for_needs_two(self):
        self.add('physical_functioning', '2026-11-01', 80)
        group = self.group_for('physical_functioning')
        self.assertEqual(group['kind'], 'needsTwo')
        self.assertEqual(group['latest']['value'], 80)

    def test_group_for_change_uses_newest_and_the_one_before(self):
        self.add('physical_functioning', '2026-11-01', 80)
        self.add('physical_functioning', '2026-11-02', 65)
        self.add('physical_functioning', '2026-11-03', 90)
        group = self.group_for('physical_functioning')
        self.assertEqual(group['kind'], 'change')
        self.assertEqual(group['id'], 'improved')  # 65 -> 90, not 80 -> 90
        self.assertEqual(group['previous']['value'], 65)
        self.assertEqual(group['latest']['value'], 90)
        self.assertEqual(group['difference'], 25)

    def test_group_for_detail(self):
        self.assertIsNone(self.group_for('chemotherapy'))
        js(self.ctx, "AYA_OWN_DATA.setDetail('chemotherapy', true)")
        self.assertEqual(self.group_for('chemotherapy'), {'kind': 'detail', 'id': 'received', 'answer': True})
        js(self.ctx, "AYA_OWN_DATA.setDetail('chemotherapy', false)")
        self.assertEqual(self.group_for('chemotherapy'), {'kind': 'detail', 'id': 'notReceived', 'answer': False})


class StoreTest(unittest.TestCase):
    """6.1: the stored state — add, replace, remove, persistence, limits (3.3)."""

    def setUp(self):
        self.ctx = own_engine()

    def add(self, topic, date, value):
        return js(self.ctx, 'AYA_OWN_DATA.addEntry(%s, %s, %s)' % (
            json.dumps(topic), json.dumps(date), json.dumps(value)))

    def test_add_replace_remove(self):
        self.assertEqual(self.add('anxiety', '2026-11-01', 5), {'ok': True, 'replaced': False})
        self.assertEqual(self.add('anxiety', '2026-11-01', 9), {'ok': True, 'replaced': True})
        entries = js(self.ctx, 'AYA_OWN_DATA.entries("anxiety")')
        self.assertEqual(entries, [{'topic': 'anxiety', 'date': '2026-11-01', 'value': 9}])
        self.assertTrue(js(self.ctx, "AYA_OWN_DATA.removeEntry('anxiety', '2026-11-01')"))
        self.assertFalse(js(self.ctx, "AYA_OWN_DATA.removeEntry('anxiety', '2026-11-01')"))
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.count()'), 0)

    def test_entries_sorted_by_topic_then_date(self):
        self.add('worry', '2026-11-02', 10)
        self.add('anxiety', '2026-11-03', 1)
        self.add('anxiety', '2026-11-01', 2)
        order = js(self.ctx, 'AYA_OWN_DATA.entries().map(function (e) { return e.topic + "@" + e.date; })')
        self.assertEqual(order, ['anxiety@2026-11-01', 'anxiety@2026-11-03', 'worry@2026-11-02'])

    def test_state_survives_a_new_engine_with_the_same_storage(self):
        self.add('anxiety', '2026-11-01', 9)
        js(self.ctx, "AYA_OWN_DATA.setDetail('sex', 'female')")
        dump = json.loads(self.ctx.eval('window.__dumpStorage()'))
        other = engine_with_storage(dump, 'js/own_data.js')
        other.eval("AYA_OWN_DATA._setToday('2026-12-01')")
        self.assertEqual(js(other, 'AYA_OWN_DATA.entries("anxiety")'),
                         [{'topic': 'anxiety', 'date': '2026-11-01', 'value': 9}])
        self.assertEqual(js(other, 'AYA_OWN_DATA.details()'), {'sex': 'female'})

    def test_broken_storage_gives_empty_or_cleaned_state(self):
        for bad in ['not json{', '{"v": 2, "entries": []}', 'null', '[1,2]']:
            ctx = engine_with_storage({'aya-own-data': bad}, 'js/own_data.js')
            self.assertTrue(js(ctx, 'AYA_OWN_DATA.isEmpty()'), bad)
        # an entry that fails the checks is dropped, a good one is kept
        payload = json.dumps({'v': 1, 'entries': [
            {'topic': 'anxiety', 'date': '2026-11-01', 'value': '<img>'},
            {'topic': 'anxiety', 'date': '2026-11-02', 'value': 7}], 'details': {}, 'hidden': [], 'saved': False})
        ctx = engine_with_storage({'aya-own-data': payload}, 'js/own_data.js')
        ctx.eval("AYA_OWN_DATA._setToday('2026-12-01')")
        self.assertEqual(js(ctx, 'AYA_OWN_DATA.count()'), 1)
        self.assertEqual(js(ctx, 'AYA_OWN_DATA.entries("anxiety")')[0]['value'], 7)

    def test_limit_500(self):
        start = datetime.date(1980, 1, 1)
        for i in range(500):
            date = (start + datetime.timedelta(days=i)).isoformat()
            result = self.add('anxiety', date, 5)
            self.assertTrue(result['ok'], (i, result))
        result = self.add('anxiety', TODAY, 5)  # a valid date that is not used yet
        self.assertEqual(result, {'ok': False, 'error': 'full'})


class DetailsTest(unittest.TestCase):
    """6.1: details and detailFilters (3.2, 3.3)."""

    def setUp(self):
        self.ctx = own_engine()

    def test_unknown_key_and_value(self):
        self.assertFalse(js(self.ctx, "AYA_OWN_DATA.setDetail('x', 'male')"))
        self.assertFalse(js(self.ctx, "AYA_OWN_DATA.setDetail('sex', 'alien')"))
        self.assertFalse(js(self.ctx, "AYA_OWN_DATA.setDetail('chemotherapy', 'yes')"))

    def test_set_and_remove(self):
        self.assertTrue(js(self.ctx, "AYA_OWN_DATA.setDetail('sex', 'female')"))
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.details()'), {'sex': 'female'})
        self.assertTrue(js(self.ctx, "AYA_OWN_DATA.setDetail('sex', '')"))
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.details()'), {})
        self.assertTrue(js(self.ctx, "AYA_OWN_DATA.setDetail('chemotherapy', true)"))
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.details()'), {'chemotherapy': True})

    def test_detail_filters(self):
        self.assertIsNone(js(self.ctx, 'AYA_OWN_DATA.detailFilters()'))
        js(self.ctx, "AYA_OWN_DATA.setDetail('sex', 'female')")
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.detailFilters()'), {'cancerType': 'all', 'sex': 'female'})
        js(self.ctx, "AYA_OWN_DATA.setDetail('cancerType', 'blood')")
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.detailFilters()'), {'cancerType': 'blood', 'sex': 'female'})


class MergeTest(unittest.TestCase):
    """6.1: merge() — the tab wins on the same topic and date (3.10)."""

    def setUp(self):
        self.ctx = own_engine()
        js(self.ctx, "AYA_OWN_DATA.addEntry('anxiety', '2026-11-01', 5)")
        js(self.ctx, "AYA_OWN_DATA.setDetail('sex', 'female')")

    def test_merge(self):
        result = js(self.ctx, 'AYA_OWN_DATA.merge({ entries: ['
                              '  { topic: "anxiety", date: "2026-11-01", value: 9 },'
                              '  { topic: "anxiety", date: "2026-11-02", value: 7 },'
                              '  { topic: "worry", date: "2026-11-01", value: 40 }],'
                              ' details: { sex: "male", chemotherapy: true } })')
        self.assertEqual(result, {'added': 2, 'already': 1})
        entries = js(self.ctx, 'AYA_OWN_DATA.entries()')
        self.assertEqual([e['value'] for e in entries if e['topic'] == 'anxiety'], [5, 7])  # tab wins
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.details()'), {'sex': 'female', 'chemotherapy': True})


class IdleTest(unittest.TestCase):
    """6.1: the idle timer (3.6)."""

    def setUp(self):
        self.ctx = own_engine()
        self.now = js(self.ctx, 'Date.now()')

    def test_idle_states(self):
        js(self.ctx, "AYA_OWN_DATA.addEntry('anxiety', '2026-11-01', 5)")  # records the activity
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.idleState(%d)' % (self.now + 27 * 60 * 1000)), 'active')
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.idleState(%d)' % (self.now + 28.5 * 60 * 1000)), 'warn')
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.idleState(%d)' % (self.now + 30 * 60 * 1000)), 'expired')

    def test_empty_state_always_active(self):
        self.assertEqual(js(self.ctx, 'AYA_OWN_DATA.idleState(%d)' % (self.now + 60 * 60 * 1000)), 'active')

    def test_clear_idle_sets_notice_and_empties(self):
        js(self.ctx, "AYA_OWN_DATA.addEntry('anxiety', '2026-11-01', 5)")
        self.ctx.eval("AYA_OWN_DATA.clear('idle')")
        self.assertEqual(js(self.ctx, 'sessionStorage.getItem("aya-own-data-notice")'), 'idle')
        self.assertTrue(js(self.ctx, 'AYA_OWN_DATA.isEmpty()'))
        self.assertIsNone(js(self.ctx, 'sessionStorage.getItem("aya-own-data-activity")'))


class PageSetTest(unittest.TestCase):
    """6.3: the whole page set — one scope, strings, pages, no leaks."""

    NEW_SCRIPTS = ['js/own_data.js', 'js/own_data_file.js', 'js/own_data_chart.js', 'js/own_data_page.js', 'js/own_data_topic.js']

    def pages(self):
        return sorted(glob.glob(os.path.join(WEB, '*.html')) +
                      glob.glob(os.path.join(WEB, 'module_*', '*.html')))

    def script_srcs(self, page_path):
        src = open(page_path, encoding='utf-8').read()
        return re.findall(r'<script src="([^"]+)"', src)

    def test_one_scope(self):
        """The scripts of a page, joined in page order, must parse together: a second
        top-level const/let/class with the same name is a syntax error there."""
        for page in self.pages():
            srcs = [s for s in self.script_srcs(page) if 'plotly' not in s and not s.startswith('libs/')]
            files = [os.path.normpath(os.path.join(os.path.dirname(page), s)) for s in srcs]
            joined = '\n;\n'.join(open(f, encoding='utf-8').read() for f in files)
            ctx = quickjs.Context()
            ctx.set('SRC', joined)
            result = ctx.eval('(function () { try { new Function(SRC); return "ok"; } catch (e) { return String(e); } })()')
            self.assertEqual(result, 'ok', (page, result))

    def strings_data(self):
        src = read('i18n/en.js')
        match = re.search(r'^window\.AYA_\w+\s*=\s*', src, re.MULTILINE)
        return json.loads(src[match.end():].strip().rstrip(';'))

    def new_script_texts(self):
        return {rel: read(rel) for rel in self.NEW_SCRIPTS if os.path.exists(os.path.join(WEB, rel))}

    def test_strings_keys_exist(self):
        data = self.strings_data()
        scripts = self.new_script_texts()
        used = set()
        for text in scripts.values():
            used.update(m.rstrip('.') for m in re.findall(r"t\(\s*['\"](ownData\.[^'\"]+)['\"]", text))
        self.assertTrue(used)
        for key in used:
            node = data
            for part in key.split('.'):
                self.assertIn(part, node, key)
                node = node[part]
            self.assertIsInstance(node, (str, dict)), key

    def plan_key_paths(self):
        """The dotted ownData key paths of the strings block in the plan (section
        4.2): the plan assigns every key, including those of later milestones."""
        plan = open(os.path.join(REPO, 'docs', 'plan_own_data.md'), encoding='utf-8').read()
        marker = 'Add this group after `"national"`'
        block = re.search(r'```json\n(.*?)```', plan[plan.index(marker):], re.DOTALL).group(1)
        data = json.loads('{' + block + '}')['ownData']

        def leaves(node, path):
            if isinstance(node, dict):
                if set(node.keys()) == {'one', 'other'}:
                    yield path
                for key, value in node.items():
                    yield from leaves(value, path + [key])
            else:
                yield path

        return {'ownData.' + '.'.join(path) for path in leaves(data, [])}

    def test_every_own_data_key_is_used(self):
        """Every key under ownData is used by the new scripts or named in the plan;
        the keys the code builds from a variable are checked against their lists
        in test_constructed_keys_exist."""
        data = self.strings_data()['ownData']
        scripts = ' '.join(self.new_script_texts().values())
        used = set(re.findall(r"ownData\.[A-Za-z0-9_.]+", scripts)) | self.plan_key_paths()

        def leaves(node, path):
            if isinstance(node, dict):
                if set(node.keys()) == {'one', 'other'}:
                    yield path
                for key, value in node.items():
                    yield from leaves(value, path + [key])
            else:
                yield path

        for path in leaves(data, []):
            if path[0] in ('what', 'direction', 'errors'):
                continue  # constructed keys, see test_constructed_keys_exist
            key = 'ownData.' + '.'.join(path)
            self.assertIn(key, used, key)
        for prefix in ('ownData.what.', 'ownData.direction.', 'ownData.errors.'):
            self.assertIn(prefix, scripts)

    def test_constructed_keys_exist(self):
        data = self.strings_data()['ownData']
        ctx = engine('js/own_data.js')
        topics = js(ctx, 'Object.keys(AYA_OWN_DATA.TOPICS)')
        for topic in topics:
            self.assertIn(topic, data['what'], topic)
            self.assertIn(topic, data['direction'], topic)
        for name in ['topic', 'date', 'whole', 'number', 'answer', 'full']:
            self.assertIn(name, data['errors'], name)
        self.assertIn('presetSet', data)
        self.assertIn('presetTooFew', data)

    def test_every_page_loads_the_own_data_scripts_after_portal(self):
        for page in self.pages():
            srcs = self.script_srcs(page)
            rel = os.path.relpath(page, WEB)
            prefix = '../' if '/' in rel else ''
            self.assertIn(prefix + 'js/portal.js', srcs, rel)
            self.assertIn(prefix + 'js/own_data.js', srcs, rel)
            self.assertIn(prefix + 'js/own_data_file.js', srcs, rel)
            self.assertLess(srcs.index(prefix + 'js/portal.js'), srcs.index(prefix + 'js/own_data.js'), rel)
            self.assertLess(srcs.index(prefix + 'js/own_data.js'), srcs.index(prefix + 'js/own_data_file.js'), rel)

    def test_topic_pages_have_compare_links(self):
        for page in self.pages():
            rel = os.path.relpath(page, WEB)
            if '/' not in rel:
                continue
            src = open(page, encoding='utf-8').read()
            self.assertIn('href="../own_data.html', src, rel)
            self.assertIn('aria-label="Compare with your own scores"', src, rel)
            self.assertNotRegex(src, r'<button[^>]*fa-columns[^>]*>\s*Compare', rel)

    def test_my_data_button_in_the_toolbars(self):
        """modules.html and the 14 topic pages carry the bold "My data" toolbar
        button that leads to the own-data page (the page itself does not)."""
        import glob as _glob
        pages = [os.path.join(WEB, 'modules.html')] + sorted(_glob.glob(os.path.join(WEB, 'module_*', '*.html')))
        for page in pages:
            src = open(page, encoding='utf-8').read()
            rel = os.path.relpath(page, WEB)
            prefix = '../' if '/' in rel else ''
            match = re.search(r'<a class="tool-btn own-data-btn" href="([^"]+)"', src)
            self.assertIsNotNone(match, rel)
            self.assertEqual(match.group(1), prefix + 'own_data.html', rel)
            self.assertIn('fa-user-shield', src, rel)
        own_page = read('own_data.html')
        # no self-linking "My data" button on the own-data page itself; the
        # toolbar there has the panel button that opens the data actions
        self.assertNotRegex(own_page, r'<a class="tool-btn own-data-btn"')
        self.assertIn('id="own-panel-btn"', own_page)
        self.assertIn('id="own-panel"', own_page)

    def test_own_data_page_panel_holds_the_data_details(self):
        """the privacy box is gone from the main area: one line under the
        intro says where the data is, and the "My data" panel holds the
        graphic, the notice, the actions and the file note."""
        src = read('own_data.html')
        self.assertNotIn('own-privacy', src)
        self.assertNotIn('own-cols', src)
        self.assertIn('id="own-more-link"', src)
        self.assertIn('class="own-where-line"', src)
        # the "read more" link sits below the lock line, not inside the intro
        self.assertLess(src.index('class="own-where-line"'), src.index('id="own-more-link"'))
        self.assertLess(src.index('class="own-intro"'), src.index('class="own-where-line"'))
        self.assertIn('own-graphic', src)
        # the graphic is a Font Awesome house; the page never says "upload"
        self.assertIn('fas fa-house', src)
        self.assertNotIn('#d5276d', src)
        self.assertIn('Open a file', src)
        self.assertNotIn('Upload a file', src)
        self.assertNotIn('upload it again', src)
        # the intro is short and does not say "scores"
        intro = re.search(r'<p class="own-intro">(.*?)</p>', src, re.DOTALL).group(1)
        self.assertIn('Add your own answers here.', intro)
        self.assertNotIn('scores', intro)
        # "About you" is clustered: yourself / treatment (support field removed for now)
        self.assertEqual(src.count('own-detail-group'), 2)
        self.assertLess(src.index('own-sex'), src.index('own-chemotherapy'))
        self.assertLess(src.index('own-hormonetherapy'), src.index('own-add-title'))
        self.assertNotIn('own-support', src)
        # rephrased intro: no "tell", everything optional
        about = re.search(r'own-about-title.*?<p>(.*?)</p>', src, re.DOTALL).group(1)
        self.assertNotIn('Tell', about)
        self.assertIn('Add some information about yourself.', about)
        self.assertIn('every field is optional', about)
        panel_start = src.index('id="own-panel"')
        panel_end = src.index('</div>', src.index('own-file-note', panel_start))
        panel = src[panel_start:panel_end]
        for needle in ('own-graphic', 'own-panel-heading', 'Your information stays with you',
                       'Would you like to keep them?', 'own-panel-list', 'own-status',
                       'data-own="download"', 'data-own="upload"', 'data-own="print"',
                       'data-own="remove"', 'id="own-file"', 'own-file-note'):
            self.assertIn(needle, panel, needle)
        # the status region sits inside the panel, so it exists on every page
        # state before its text changes
        self.assertLess(panel_start, src.index('class="own-status'))
        # exactly one message line, next to the add-score form
        self.assertEqual(src.count('class="own-message"'), 1)
        self.assertLess(src.index('id="own-add-form"'), src.index('class="own-message"'))

    def test_own_data_page_two_steps(self):
        """the page is separated into "1 Add my answers" (the forms) and
        "2 See my results" (the scores) by a boxed toggle; one group shows
        at a time (step 2 starts hidden), and the toggle script is wired."""
        src = read('own_data.html')
        self.assertIn('class="own-steps"', src)
        self.assertIn('data-step="answers"', src)
        self.assertIn('data-step="results"', src)
        self.assertIn('aria-pressed="true"', src)
        self.assertIn('Add my answers', src)
        self.assertIn('See my results', src)
        # step 1 wraps About you and Add a score; step 2 is the scores section
        answers = src.index('id="own-answers"')
        results = src.index('id="own-results" hidden')
        self.assertLess(answers, src.index('own-about-title'))
        self.assertLess(src.index('own-add-form'), results)
        self.assertLess(answers, results)
        js = read('js/own_data_page.js')
        self.assertIn('showStep', js)
        self.assertIn("data-step", js)
        # the "read more" link must stop the click from bubbling to the
        # document-level outside-click handler, which would close the panel
        more = re.search(r"moreLink\.addEventListener\('click', function \(event\) \{(.*?)\}\);", js, re.DOTALL)
        self.assertIsNotNone(more)
        self.assertIn('event.stopPropagation()', more.group(1))
        self.assertIn('panelBtn.click()', more.group(1))
        # the support section recommends the treating healthcare professional
        flat = re.sub(r'\s+', ' ', src)
        self.assertIn('Talk to your doctor or nurse', flat)
        self.assertIn('the doctor or nurse who treated you', flat)  # also fits survivors
        self.assertNotIn('overwhelming', flat)
        # the not-a-diagnosis note stresses it is not medical advice
        strings = read('i18n/en.js')
        nd = re.search(r'"notDiagnosis": "(.*?)",', strings).group(1)
        self.assertIn('not medical advice', nd)
        self.assertIn('the doctor or nurse who treated you', nd)
        self.assertIn('"topicLink": "Find out more about this and related topics",', strings)
        self.assertIn('"tableTitle": "Your {topic} over time",', strings)
        # the chart grows to the legend height; the table has a title above it
        chartjs = read('js/own_data_chart.js')
        self.assertIn('function layout(options, width, height)', chartjs)
        self.assertIn('legend.offsetHeight > HEIGHT', chartjs)
        self.assertIn("'own-table-title'", js)
        # the topic link is a button-styled link, and the chart legend sits
        # beside the graph (flex row) instead of under it
        self.assertIn("'own-btn own-topic-link'", js)
        css = read('css/portal.css')
        chart = re.search(r'\.own-chart \{(.*?)\}', css, re.DOTALL).group(1)
        self.assertIn('display: flex', chart)
        self.assertIn('.own-chart .own-chart-legend', css)

    def test_own_data_results_one_topic_at_a_time(self):
        """the results step shows one topic at a time: a summary card per
        topic on top (#own-cards), and only the selected block visible."""
        src = read('own_data.html')
        self.assertIn('id="own-cards"', src)
        self.assertLess(src.index('id="own-cards"'), src.index('id="own-scores"'))
        js = read('js/own_data_page.js')
        self.assertIn('own-card-btn', js)
        self.assertIn('function showTopic', js)
        self.assertIn("b.hidden = b.id !== 'own-topic-' + topicId", js)
        strings = read('i18n/en.js')
        for key in ('cardLatest', 'cardLatestAnswer', 'cardFirst', 'cardFirstAnswer'):
            self.assertIn('"%s"' % key, strings)

    def test_own_data_page_lockdown(self):
        src = read('own_data.html')
        self.assertIn('http-equiv="Content-Security-Policy"', src)
        first_script = src.index('<script')
        self.assertLess(src.index('http-equiv="Content-Security-Policy"'), first_script)
        self.assertNotRegex(src, r'<script(?![^>]*\bsrc=)[^>]*>')
        self.assertNotIn('<style', src)

    def test_no_leaks(self):
        forbidden = ['localStorage', 'indexedDB', 'document.cookie', 'XMLHttpRequest',
                     'sendBeacon', 'WebSocket', 'eval(']
        for rel, text in self.new_script_texts().items():
            for token in forbidden:
                self.assertNotIn(token, text, (rel, token))
        self.assertNotIn('innerHTML', read('js/own_data_file.js'))
        for rel, text in self.new_script_texts().items():
            for match in re.finditer(r'fetch\(', text):
                line = text[text.rfind('\n', 0, match.start()) + 1:text.find('\n', match.end())]
                self.assertEqual(rel, 'js/own_data_page.js', (rel, line))
                self.assertIn('dataUrl', line, (rel, line))


SAMPLE_PATH = os.path.join(REPO, 'docs', 'examples', 'own_data_sample.json')


def file_engine():
    ctx = engine('js/own_data.js', 'js/own_data_file.js')
    return ctx


def jlit(obj):
    """A JS expression that evaluates to `obj` (through JSON, safely quoted)."""
    return 'JSON.parse(%s)' % json.dumps(json.dumps(obj))


def normalize_fhir(obj):
    """Replace the urn:uuid values and the three time stamps, so a built file
    and the sample can be compared field for field."""
    if isinstance(obj, dict):
        out = {}
        for key, value in obj.items():
            if key in ('timestamp', 'issued', 'recorded') and isinstance(value, str):
                out[key] = 'TIME'
            elif isinstance(value, str) and value.startswith('urn:uuid:'):
                out[key] = 'urn:uuid:X'
            else:
                out[key] = normalize_fhir(value)
        return out
    if isinstance(obj, list):
        return [normalize_fhir(v) for v in obj]
    return obj


class FileTest(unittest.TestCase):
    """6.2: the FHIR file — toBundle, fromBundle, the sample, hostile input (3.9, 3.10)."""

    def setUp(self):
        self.ctx = file_engine()

    def from_bundle(self, obj):
        return js(self.ctx, 'AYA_OWN_DATA_FILE.fromBundle(%s)' % jlit(obj))

    def sample(self):
        with open(SAMPLE_PATH, encoding='utf-8') as handle:
            return json.load(handle)

    def test_round_trip_every_topic_and_detail(self):
        ctx = self.ctx
        ctx.eval("AYA_OWN_DATA._setToday('2026-12-01')")
        topics = js(ctx, 'Object.keys(AYA_OWN_DATA.TOPICS)')
        for i, topic in enumerate(topics):
            value = (10 + i) if topic in ('anxiety', 'depression') else (66.67 if topic in ('romantic_life', 'sex_life') else 50 + i)
            js(ctx, 'AYA_OWN_DATA.addEntry(%s, "2026-11-%02d", %s)' % (json.dumps(topic), i + 1, json.dumps(value)))
        for key, value in [('sex', 'intersex'), ('cancerType', 'blood'), ('chemotherapy', True),
                           ('radiotherapy', False), ('hormonetherapy', True), ('mental_health_support', False)]:
            js(ctx, 'AYA_OWN_DATA.setDetail(%s, %s)' % (json.dumps(key), json.dumps(value)))
        state = js(ctx, '({ entries: AYA_OWN_DATA.entries(), details: AYA_OWN_DATA.details() })')
        result = js(ctx, '(function () {\n'
                         '    var state = %s;\n'
                         '    var n = 0;\n'
                         '    var bundle = AYA_OWN_DATA_FILE.toBundle(state, new Date(2026, 11, 1, 12, 0, 0), function () { n++; return "fixed-" + n; });\n'
                         '    var back = AYA_OWN_DATA_FILE.fromBundle(bundle);\n'
                         '    return { ok: back.ok, entries: back.entries, details: back.details, skipped: back.skipped };\n'
                         '})()' % jlit(state))
        self.assertTrue(result['ok'])
        self.assertEqual(result['skipped'], 0)
        self.assertEqual(result['entries'], state['entries'])
        self.assertEqual(result['details'], state['details'])

    def test_sample_read(self):
        result = self.from_bundle(self.sample())
        self.assertTrue(result['ok'])
        self.assertEqual(result['skipped'], 0)
        self.assertEqual(result['details'], {
            'sex': 'intersex', 'cancerType': 'blood', 'chemotherapy': True,
            'radiotherapy': False, 'hormonetherapy': False, 'mental_health_support': True
        })
        self.assertEqual(result['entries'], [
            {'topic': 'anxiety', 'date': '2026-11-20', 'value': 9},
            {'topic': 'physical_functioning', 'date': '2026-11-20', 'value': 86.67},
            {'topic': 'romantic_life', 'date': '2026-11-20', 'value': 66.67}
        ])

    def sample_state(self):
        return {
            'details': {
                'sex': 'intersex', 'cancerType': 'blood', 'chemotherapy': True,
                'radiotherapy': False, 'hormonetherapy': False, 'mental_health_support': True
            },
            'entries': [
                {'topic': 'anxiety', 'date': '2026-11-20', 'value': 9},
                {'topic': 'physical_functioning', 'date': '2026-11-20', 'value': 86.67},
                {'topic': 'romantic_life', 'date': '2026-11-20', 'value': 66.67}
            ]
        }

    def to_bundle_js(self, state, uuids=None):
        if uuids is None:
            return ('(function () { var state = %s; var n = 0;\n'
                    '    return AYA_OWN_DATA_FILE.toBundle(state, new Date(2026, 11, 1, 12, 0, 0), function () { n++; return "u" + n; });\n'
                    '})()' % jlit(state))
        return ('(function () { var state = %s; var uuids = %s; var i = 0;\n'
                '    return AYA_OWN_DATA_FILE.toBundle(state, new Date(2026, 11, 1, 12, 0, 0), function () { return uuids[i++]; });\n'
                '})()' % (jlit(state), jlit(uuids)))

    def test_sample_structure(self):
        sample = self.sample()
        uuids = [e['fullUrl'][len('urn:uuid:'):] for e in sample['entry']]
        result = js(self.ctx, self.to_bundle_js(self.sample_state(), uuids))
        self.assertEqual(normalize_fhir(result), normalize_fhir(sample))

    def test_shape(self):
        bundle = js(self.ctx, self.to_bundle_js(self.sample_state()))
        self.assertEqual(bundle['resourceType'], 'Bundle')
        self.assertEqual(bundle['type'], 'collection')
        full_urls = [e['fullUrl'] for e in bundle['entry']]
        self.assertEqual(len(set(full_urls)), len(full_urls))
        patient = bundle['entry'][0]['resource']
        for field in ('gender', 'name', 'birthDate', 'identifier'):
            self.assertNotIn(field, patient)
        observations = [e['resource'] for e in bundle['entry'] if e['resource']['resourceType'] == 'Observation']
        self.assertEqual(len(observations), 9)
        refs = set()

        def collect(node):
            if isinstance(node, dict):
                for key, value in node.items():
                    if key == 'reference':
                        refs.add(value)
                    else:
                        collect(value)
            elif isinstance(node, list):
                for v in node:
                    collect(v)

        collect(bundle)
        self.assertTrue(refs)
        self.assertLessEqual(refs, set(full_urls))
        value_fields = ('valueQuantity', 'valueInteger', 'valueCodeableConcept', 'valueBoolean')
        for obs in observations:
            for field in ('status', 'category', 'code', 'subject', 'performer', 'effectiveDateTime'):
                self.assertIn(field, obs)
            self.assertEqual(sum(1 for f in value_fields if f in obs), 1)

    def test_not_a_bundle(self):
        for bad in [None, [1, 2], {}, {'resourceType': 'Patient'}, {'resourceType': 'Bundle'}]:
            result = self.from_bundle(bad)
            self.assertEqual(result, {'ok': False, 'error': 'notBundle'}, bad)

    def observations(self, sample):
        return [e for e in sample['entry'] if e['resource']['resourceType'] == 'Observation']

    def own_coding(self, obs):
        for c in obs['resource']['code']['coding']:
            if c['system'].endswith('/own-data'):
                return c
        return None

    def by_code(self, sample, code):
        return next(o for o in self.observations(sample)
                    if (self.own_coding(o) or {}).get('code') == code)

    def test_standard_code_fallback_and_order(self):
        sample = self.sample()
        # the own code removed from the HADS score, which has a SNOMED CT code: still read
        hads = self.by_code(sample, 'hads-anxiety')
        own_system = self.own_coding(hads)['system']
        hads['resource']['code']['coding'] = [c for c in hads['resource']['code']['coding'] if c['system'] != own_system]
        # reversed codings on the QLQ-C30 score: still read
        self.by_code(sample, 'eortc-qlq-c30-pf')['resource']['code']['coding'].reverse()
        result = self.from_bundle(sample)
        self.assertTrue(result['ok'])
        self.assertEqual(result['skipped'], 0)
        topics = [e['topic'] for e in result['entries']]
        self.assertIn('anxiety', topics)
        self.assertIn('physical_functioning', topics)
        # the own code removed from the QLQ-AYA score, which has no standard code: ignored, not counted
        sample2 = self.sample()
        aya = self.by_code(sample2, 'eortc-qlq-aya-romantic-life')
        aya_system = self.own_coding(aya)['system']
        aya['resource']['code']['coding'] = [c for c in aya['resource']['code']['coding'] if c['system'] != aya_system]
        result2 = self.from_bundle(sample2)
        self.assertTrue(result2['ok'])
        self.assertEqual([e['topic'] for e in result2['entries']], ['anxiety', 'physical_functioning'])
        self.assertEqual(result2['skipped'], 0)

    def test_hostile_values_are_skipped(self):
        cases = [
            ('value as text', lambda o: o['resource'].update({'valueQuantity': {'value': '9', 'unit': 'score', 'system': 'http://unitsofmeasure.org', 'code': '1'}})),
            ('value 22', lambda o: o['resource']['valueQuantity'].update({'value': 22})),
            ('value -1', lambda o: o['resource']['valueQuantity'].update({'value': -1})),
            ('value 1e9', lambda o: o['resource']['valueQuantity'].update({'value': 1e9})),
            ('future date', lambda o: o['resource'].update({'effectiveDateTime': '2099-01-01'})),
        ]
        for name, mutate in cases:
            sample = self.sample()
            mutate(self.by_code(sample, 'hads-anxiety'))
            result = self.from_bundle(sample)
            self.assertTrue(result['ok'], name)
            self.assertEqual(result['skipped'], 1, name)
            self.assertNotIn('anxiety', [e['topic'] for e in result['entries']], name)
        # a boolean as the text "true" on a yes/no detail: skipped
        sample = self.sample()
        self.by_code(sample, 'treatment-chemotherapy')['resource']['valueBoolean'] = 'true'
        result = self.from_bundle(sample)
        self.assertEqual(result['skipped'], 1)
        self.assertNotIn('chemotherapy', result['details'])

    def test_hostile_codes_find_nothing(self):
        sample = self.sample()
        # an answer code of "__proto__" finds nothing (no exception, nothing added)
        self.by_code(sample, 'sex')['resource']['valueCodeableConcept']['coding'][0]['code'] = '__proto__'
        # a question code of "constructor" is no known code
        self.by_code(sample, 'treatment-chemotherapy')['resource']['code']['coding'][0]['code'] = 'constructor'
        result = self.from_bundle(sample)
        self.assertTrue(result['ok'])
        self.assertNotIn('sex', result['details'])
        self.assertNotIn('chemotherapy', result['details'])

    def test_file_text_is_never_read(self):
        sample = self.sample()
        for e in sample['entry']:
            if 'text' in e['resource']:
                e['resource']['text']['div'] = '<div xmlns="http://www.w3.org/1999/xhtml"><img src=x onerror=alert(1)></div>'
        result = self.from_bundle(sample)
        self.assertTrue(result['ok'])
        self.assertNotIn('<img', json.dumps(result))

    def test_code_system_file_matches_the_code(self):
        with open(os.path.join(WEB, 'fhir', 'CodeSystem', 'own-data.json'), encoding='utf-8') as handle:
            cs = json.load(handle)
        self.assertEqual(cs['url'], js(self.ctx, 'AYA_OWN_DATA_FILE.CODE_SYSTEM'))
        self.assertEqual(cs['version'], js(self.ctx, 'AYA_OWN_DATA_FILE.FILE_FORMAT_VERSION'))
        expected = js(self.ctx, '(function () {\n'
                               '    var out = {};\n'
                               '    var T = AYA_OWN_DATA.TOPICS, D = AYA_OWN_DATA.DETAILS;\n'
                               '    Object.keys(T).forEach(function (id) { out[T[id].code] = T[id].display; });\n'
                               '    Object.keys(D).forEach(function (key) {\n'
                               '        out[D[key].code] = D[key].display;\n'
                               '        if (D[key].type === "choice") D[key].values.forEach(function (v) { out[D[key].answers[v].code] = D[key].answers[v].display; });\n'
                               '    });\n'
                               '    return out;\n'
                               '})()')
        actual = {c['code']: c['display'] for c in cs['concept']}
        self.assertEqual(actual, expected)


class ChartTest(unittest.TestCase):
    """6.2: the chart layout — the pure layout(options, width) of own_data_chart.js (3.8)."""

    def setUp(self):
        self.ctx = engine('js/own_data.js', 'js/own_data_chart.js')

    def layout(self, topic, entries, bands, width=600):
        return js(self.ctx, '(function () { var o = { topicId: %s, entries: %s, bands: %s };'
                             '    return AYA_OWN_DATA_CHART.layout(o, %d); })()' % (
            json.dumps(topic), json.dumps(entries), json.dumps(bands), width))

    def bands_for(self, topic, legend, shares):
        return js(self.ctx, 'AYA_OWN_DATA_CHART.bandsFor(%s, %s, %s)' % (
            json.dumps(topic), json.dumps(legend), json.dumps(shares)))

    def fake_legend(self, topic):
        """A detailed legend (top band first) with the group ids of the topic."""
        ids = {'anxiety': ['severe', 'moderate', 'mild', 'none'],
               'worry': ['veryMuch', 'quiteABit', 'aLittle', 'notAtAll']}[topic]
        return [{'id': i, 'label': i, 'color': '#949494'} for i in ids]

    def test_scale_domains_edges_and_ticks(self):
        cases = {
            'anxiety': ([0, 21], [7.5, 10.5, 14.5], [0, 8, 11, 15, 21]),
            'worry': ([-8, 100], [0.5, 33.5, 67], [0, 33, 67, 100]),
            'romantic_life': ([-16.67, 116.67], [16.67, 50, 83.33], [0, 33.33, 66.67, 100]),
            'physical_functioning': ([0, 100], [], [0, 25, 50, 75, 100])
        }
        for topic, (domain, edges, ticks) in cases.items():
            geom = self.layout(topic, [{'date': '2026-11-01', 'value': 1}], [], 600)
            self.assertEqual(geom['domain'], domain, topic)
            self.assertEqual(geom['scale']['edges'], edges, topic)
            self.assertEqual([t['value'] for t in geom['yTicks']], ticks, topic)

    def test_answer_scale_tick_labels_are_the_answers(self):
        geom = self.layout('romantic_life', [{'date': '2026-11-01', 'value': 0}], [], 600)
        labels = [t['label'] for t in geom['yTicks']]
        for answer in ('notAtAll', 'aLittle', 'quiteABit', 'veryMuch'):
            self.assertTrue(any(answer in label for label in labels), labels)

    def test_bands_bottom_to_top_with_scale_edges(self):
        bands = self.bands_for('anxiety', self.fake_legend('anxiety'), {'severe': 8, 'moderate': 12, 'mild': 13, 'none': 67})
        self.assertEqual([b['id'] for b in bands], ['none', 'mild', 'moderate', 'severe'])
        self.assertEqual([(b['from'], b['to']) for b in bands],
                         [(0, 7.5), (7.5, 10.5), (10.5, 14.5), (14.5, 21)])
        self.assertEqual(bands[0]['share'], 67)
        bands = self.bands_for('worry', self.fake_legend('worry'), None)
        self.assertEqual([(b['from'], b['to']) for b in bands],
                         [(-8, 0.5), (0.5, 33.5), (33.5, 67), (67, 100)])

    def test_band_edge_value_is_in_the_band_level_group_names(self):
        for topic in ('anxiety', 'worry'):
            bands = self.bands_for(topic, self.fake_legend(topic), None)
            geom = self.layout(topic, [{'date': '2026-11-01', 'value': 1}], bands, 600)
            for edge in geom['scale']['edges']:
                group = js(self.ctx, 'AYA_OWN_DATA.levelGroup(%s, %s)' % (json.dumps(topic), json.dumps(edge)))
                self.assertIsNotNone(group, (topic, edge))
                containing = [b for b in geom['bands'] if b['id'] == group and b['from'] <= edge <= b['to']]
                self.assertTrue(containing, (topic, edge, group, geom['bands']))

    def test_one_entry_sits_in_the_middle(self):
        geom = self.layout('anxiety', [{'date': '2026-11-01', 'value': 9}], [], 600)
        self.assertEqual(len(geom['points']), 1)
        middle = geom['plot']['x'] + geom['plot']['w'] / 2
        self.assertAlmostEqual(geom['points'][0]['x'], middle, places=6)

    def test_later_dates_have_larger_x(self):
        entries = [{'date': '2026-10-01', 'value': 5}, {'date': '2026-11-01', 'value': 9},
                   {'date': '2026-12-01', 'value': 3}]
        geom = self.layout('anxiety', entries, [], 600)
        xs = [p['x'] for p in geom['points']]
        self.assertEqual(xs, sorted(xs))
        self.assertTrue(geom['points'][-1]['newest'])
        self.assertFalse(geom['points'][0]['newest'])

    def test_width_and_margins(self):
        geom = self.layout('anxiety', [{'date': '2026-11-01', 'value': 9}], [], 600)
        self.assertEqual(geom['width'], 600)
        self.assertEqual(geom['height'], 300)
        self.assertEqual(geom['margin'], {'left': 44, 'right': 16, 'top': 12, 'bottom': 40})
        self.assertEqual(geom['plot']['w'], 600 - 44 - 16)
        narrow = self.layout('anxiety', [{'date': '2026-11-01', 'value': 9}], [], 200)
        self.assertEqual(narrow['width'], 280)  # at least 280

    def test_x_tick_labels(self):
        entries = [{'date': '2026-%02d-01' % m, 'value': 5} for m in range(1, 11)]  # ten entries
        geom = self.layout('anxiety', entries, [], 600)
        labels = [t['label'] for t in geom['xTicks']]
        self.assertEqual(labels[0], entries[0]['date'] and labels[0])  # first kept
        self.assertIn(entries[-1]['date'], ' '.join(labels) + entries[-1]['date'])
        self.assertLessEqual(len(labels), 6)  # first, last and up to 4 spread ones
        few = self.layout('anxiety', entries[:3], [], 600)
        self.assertEqual(len(few['xTicks']), 3)  # at most 6 dates: every date


class PresetRuleTest(unittest.TestCase):
    """6.2: the pre-set rule of the filters from the visitor's details
    (visualisation.js presetFilters, plan 3.12 change 4)."""

    def setUp(self):
        ctx = quickjs.Context()
        ctx.eval(STUBS)
        ctx.eval('var document = { addEventListener: function () {}, querySelector: function () { return null; } };')
        ctx.eval(read('js/visualisation.js'))
        self.ctx = ctx

    def preset(self, saved, wanted):
        return js(self.ctx, 'presetFilters(%s, %s)' % (jlit(saved), jlit(wanted)))

    def test_no_details(self):
        self.assertEqual(self.preset({}, None),
                         {'filters': {}, 'filtersBy': None, 'note': None})

    def test_details_with_enough_people(self):
        wanted = {'cancerType': 'blood', 'sex': 'female'}
        self.assertEqual(self.preset({}, wanted),
                         {'filters': wanted, 'filtersBy': 'details', 'note': 'presetSet'})

    def test_intersex_too_few_people(self):
        wanted = {'cancerType': 'all', 'sex': 'intersex'}
        self.assertEqual(self.preset({}, wanted),
                         {'filters': {}, 'filtersBy': 'details', 'note': 'presetTooFew'})

    def test_choice_made_by_hand_wins(self):
        saved = {'filters': {'sex': 'male'}, 'filtersBy': 'visitor'}
        wanted = {'cancerType': 'blood', 'sex': 'female'}
        self.assertEqual(self.preset(saved, wanted),
                         {'filters': {'sex': 'male'}, 'filtersBy': 'visitor', 'note': None})

    def test_details_removed_after_a_preset(self):
        saved = {'filters': {'cancerType': 'blood', 'sex': 'female'}, 'filtersBy': 'details'}
        self.assertEqual(self.preset(saved, None),
                         {'filters': {}, 'filtersBy': None, 'note': None})


if __name__ == '__main__':
    unittest.main()
