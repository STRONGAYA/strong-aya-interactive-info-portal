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

    NEW_SCRIPTS = ['js/own_data.js', 'js/own_data_file.js', 'js/own_data_page.js']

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
        "2 See my results" (the scores): a step nav links to the two groups."""
        src = read('own_data.html')
        self.assertIn('class="own-steps"', src)
        self.assertIn('href="#own-answers"', src)
        self.assertIn('href="#own-results"', src)
        self.assertIn('Add my answers', src)
        self.assertIn('See my results', src)
        # step 1 wraps About you and Add a score; step 2 is the scores section
        answers = src.index('id="own-answers"')
        results = src.index('id="own-results"')
        self.assertLess(answers, src.index('own-about-title'))
        self.assertLess(src.index('own-add-form'), results)
        self.assertLess(answers, results)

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


if __name__ == '__main__':
    unittest.main()
