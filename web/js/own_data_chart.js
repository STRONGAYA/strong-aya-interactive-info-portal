/**
 * STRONG-AYA Info Portal — the trend chart of the own-data page
 * (web/own_data.html): one inline SVG per topic, drawn by hand (no library,
 * so the page needs no Plotly and keeps its strict security policy). The
 * coloured bands are the score ranges of the STRONG AYA groups, each with its
 * share out of 100; the visitor's own scores are a dark line on top.
 * docs/plan_own_data.md, section 3.8.
 *
 * The positions are computed by the pure function layout(options, width),
 * which the tests call directly; render() only draws what layout() returns.
 */
(function () {
    'use strict';

    var SVG_NS = 'http://www.w3.org/2000/svg';
    var YOU_COLOR = '#1c1c1c';
    var HEIGHT = 300;
    var MARGIN = { left: 44, right: 16, top: 12, bottom: 40 };
    var MIN_WIDTH = 280;

    // The vertical axis per scale (3.8): the domain that is drawn, the band
    // edges and the tick values. For the answer scale the ticks carry the
    // four answer labels instead of numbers.
    var SCALES = {
        hads: { domain: [0, 21], edges: [7.5, 10.5, 14.5], ticks: [0, 8, 11, 15, 21], tickLabels: null },
        qlqAya: { domain: [-8, 100], edges: [0.5, 33.5, 67], ticks: [0, 33, 67, 100], tickLabels: null },
        answer: { domain: [-16.67, 116.67], edges: [16.67, 50, 83.33], ticks: [0, 33.33, 66.67, 100], tickLabels: ['notAtAll', 'aLittle', 'quiteABit', 'veryMuch'] },
        functioning: { domain: [0, 100], edges: [], ticks: [0, 25, 50, 75, 100], tickLabels: null }
    };

    function t(key, params) {
        return typeof window.t === 'function' ? window.t(key, params) : key;
    }

    function scaleOf(topicId) {
        var conf = window.AYA_OWN_DATA.TOPICS[topicId];
        return SCALES[conf ? conf.scale : 'functioning'];
    }

    function lang() {
        if (typeof document !== 'undefined' && document.documentElement) return document.documentElement.lang || 'en-GB';
        return 'en-GB';
    }

    function formatNumber(n) {
        return window.AYA_OWN_DATA.formatNumber(n);
    }

    function dateMs(iso) {
        return Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10));
    }

    function formatTickDate(iso) {
        var d = new Date(dateMs(iso));
        if (typeof Intl !== 'undefined' && Intl.DateTimeFormat) {
            return new Intl.DateTimeFormat(lang(), { day: 'numeric', month: 'short', year: '2-digit' }).format(d);
        }
        return iso.slice(8, 10) + ' ' + iso.slice(5, 7) + ' ' + iso.slice(2, 4);
    }

    // The bands of a topic, from bottom to top: [{ id, label, color, from, to, share }].
    // legendEntries is the detailed legend of the topic (top band first),
    // shares maps each entry id to its number out of 100 (or null).
    function bandsFor(topicId, legendEntries, shares) {
        var scale = scaleOf(topicId);
        var edges = scale.edges;
        var bottomToTop = (legendEntries || []).slice().reverse();
        return bottomToTop.map(function (entry, i) {
            var from = i === 0 ? scale.domain[0] : edges[i - 1];
            var to = i === bottomToTop.length - 1 ? scale.domain[1] : edges[i];
            return {
                id: entry.id,
                label: entry.label,
                color: entry.color,
                from: from,
                to: to,
                share: shares ? (shares[entry.id] === undefined ? null : shares[entry.id]) : null
            };
        });
    }

    // layout(options, width): the pure geometry of one chart. options:
    // { topicId, entries (oldest first), bands (bottom to top) }.
    function layout(options, width, height) {
        var scale = scaleOf(options.topicId);
        var w = Math.max(MIN_WIDTH, Math.floor(width || MIN_WIDTH));
        var h = Math.max(HEIGHT, Math.round(height || HEIGHT));
        var plot = {
            x: MARGIN.left,
            y: MARGIN.top,
            w: w - MARGIN.left - MARGIN.right,
            h: h - MARGIN.top - MARGIN.bottom
        };
        var domain = scale.domain;
        var span = domain[1] - domain[0];

        function y(value) {
            return plot.y + (domain[1] - value) / span * plot.h;
        }

        var entries = (options.entries || []).slice().sort(function (a, b) {
            return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
        });
        var times = entries.map(function (e) { return dateMs(e.date); });
        var t0 = times.length ? times[0] : 0;
        var t1 = times.length ? times[times.length - 1] : 1;
        if (t1 === t0) { t0 -= 1; t1 += 1; } // one entry sits in the middle
        var pad = (t1 - t0) * 0.05;
        var lo = t0 - pad, hi = t1 + pad;

        function x(ms) {
            return plot.x + (ms - lo) / (hi - lo) * plot.w;
        }

        // x tick labels: every date when there are at most 6, else the first,
        // the last and up to 4 evenly spread ones; a label that would overlap
        // the one before it is dropped (the first and the last are kept)
        var xTicks = [];
        if (entries.length) {
            var indices;
            if (entries.length <= 6) {
                indices = entries.map(function (_, i) { return i; });
            } else {
                indices = [0, entries.length - 1];
                for (var k = 1; k <= 4; k++) {
                    indices.push(Math.round(k * (entries.length - 1) / 5));
                }
                indices = Array.from(new Set(indices)).sort(function (a, b) { return a - b; });
            }
            var approxCharW = 7; // enough to drop overlapping labels at 0.8rem
            var lastRight = -Infinity;
            indices.forEach(function (i) {
                var label = formatTickDate(entries[i].date);
                var cx = x(times[i]);
                var left = cx - label.length * approxCharW / 2;
                if (i !== 0 && i !== entries.length - 1 && left < lastRight + 4) return;
                lastRight = left + label.length * approxCharW;
                xTicks.push({ date: entries[i].date, label: label, x: cx });
            });
        }

        var yTicks = scale.ticks.map(function (value, i) {
            var label = scale.tickLabels ? t('legends.' + options.topicId + '.complex.' + scale.tickLabels[i] + '.label') : formatNumber(value);
            return { value: value, label: label, y: y(value) };
        });

        var bands = (options.bands || []).map(function (band) {
            return {
                id: band.id, label: band.label, color: band.color, share: band.share,
                x: plot.x, y: y(band.to), w: plot.w, h: y(band.from) - y(band.to),
                from: band.from, to: band.to
            };
        });

        var points = entries.map(function (entry, i) {
            return {
                date: entry.date, value: entry.value,
                x: x(times[i]), y: y(entry.value),
                newest: i === entries.length - 1
            };
        });

        return {
            width: w, height: h, margin: MARGIN, plot: plot,
            domain: domain, scale: scale,
            bands: bands, yTicks: yTicks, xTicks: xTicks, points: points,
            y: y, x: x
        };
    }

    function svgEl(tag, attrs) {
        var node = document.createElementNS(SVG_NS, tag);
        if (attrs) Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
        return node;
    }

    // render(container, options): draws the chart and the legend under it.
    // options: { topicId, entries, bands, title, summary }
    function render(container, options) {
        if (!container) return;
        var width = Math.max(MIN_WIDTH, container.clientWidth || MIN_WIDTH);
        draw(container, options, width, HEIGHT);
        // make the figure as tall as the legend beside it, so the row has
        // no white area under the shorter column (only when measurable)
        var legend = container.querySelector('.own-chart-legend');
        if (legend && legend.offsetHeight > HEIGHT) {
            draw(container, options, width, legend.offsetHeight);
        }
    }

    function draw(container, options, width, height) {
        var geom = layout(options, width, height);
        var id = 'own-chart-' + options.topicId;

        container.textContent = '';
        var svg = svgEl('svg', {
            viewBox: '0 0 ' + geom.width + ' ' + geom.height,
            width: '100%',
            role: 'img',
            'aria-labelledby': id + '-title ' + id + '-desc'
        });
        var title = svgEl('title', { id: id + '-title' });
        title.textContent = options.title || '';
        var desc = svgEl('desc', { id: id + '-desc' });
        desc.textContent = options.summary || '';
        svg.appendChild(title);
        svg.appendChild(desc);

        var body = svgEl('g', { 'aria-hidden': 'true' });
        svg.appendChild(body);

        // the plot area (a CanvasText outline in forced-colors mode)
        body.appendChild(svgEl('rect', {
            x: geom.plot.x, y: geom.plot.y, width: geom.plot.w, height: geom.plot.h,
            'class': 'own-chart-plot', fill: 'none'
        }));

        // y axis ticks
        geom.yTicks.forEach(function (tick) {
            body.appendChild(svgEl('line', {
                x1: geom.plot.x - 4, y1: tick.y, x2: geom.plot.x, y2: tick.y, 'class': 'own-chart-axis'
            }));
            var text = svgEl('text', {
                x: geom.plot.x - 7, y: tick.y + 4, 'text-anchor': 'end', 'class': 'own-chart-text'
            });
            text.textContent = tick.label;
            body.appendChild(text);
        });

        // bands: a translucent rect over the plot plus a full-colour strip at
        // the left edge, with the label right-aligned inside the band
        var narrow = geom.plot.w < 420;
        geom.bands.forEach(function (band) {
            body.appendChild(svgEl('rect', {
                x: band.x, y: band.y, width: band.w, height: band.h,
                fill: band.color, 'fill-opacity': '0.2'
            }));
            body.appendChild(svgEl('rect', {
                x: band.x, y: band.y, width: 6, height: band.h, fill: band.color
            }));
            var label = narrow ? band.label : t('ownData.bandLabel', { group: band.label, count: band.share });
            var text = svgEl('text', {
                x: band.x + band.w - 6, y: band.y + band.h / 2 + 4, 'text-anchor': 'end', 'class': 'own-chart-text'
            });
            text.textContent = label;
            body.appendChild(text);
        });

        // x axis ticks
        geom.xTicks.forEach(function (tick) {
            body.appendChild(svgEl('line', {
                x1: tick.x, y1: geom.plot.y + geom.plot.h, x2: tick.x, y2: geom.plot.y + geom.plot.h + 4,
                'class': 'own-chart-axis'
            }));
            var text = svgEl('text', {
                x: tick.x, y: geom.plot.y + geom.plot.h + 16, 'text-anchor': 'middle', 'class': 'own-chart-text'
            });
            text.textContent = tick.label;
            body.appendChild(text);
        });

        // the visitor's own scores: one dark line, one point per entry, the
        // newest a little larger with its value next to it
        if (geom.points.length) {
            body.appendChild(svgEl('polyline', {
                points: geom.points.map(function (p) { return p.x + ',' + p.y; }).join(' '),
                fill: 'none', stroke: YOU_COLOR, 'stroke-width': '2.5'
            }));
            geom.points.forEach(function (p) {
                body.appendChild(svgEl('circle', {
                    cx: p.x, cy: p.y, r: p.newest ? 7 : 5,
                    fill: YOU_COLOR, stroke: '#fff', 'stroke-width': '2'
                }));
            });
            var newest = geom.points[geom.points.length - 1];
            var inTop10 = newest.y < geom.plot.y + geom.plot.h * 0.1;
            var valueText = svgEl('text', {
                x: newest.x, y: inTop10 ? newest.y + 18 : newest.y - 12,
                'text-anchor': 'middle', 'class': 'own-chart-text own-chart-value'
            });
            valueText.textContent = formatNumber(newest.value);
            body.appendChild(valueText);
        }

        container.appendChild(svg);

        // the legend under the chart (top band first), plus the visitor's line
        if (geom.bands.length) {
            var legend = document.createElement('div');
            legend.className = 'legend-container own-chart-legend';
            var items = document.createElement('div');
            items.className = 'legend-items';
            geom.bands.slice().reverse().forEach(function (band) {
                var item = document.createElement('div');
                item.className = 'legend-item';
                var swatch = document.createElement('div');
                swatch.className = 'legend-color-box';
                swatch.style.background = band.color;
                swatch.setAttribute('aria-hidden', 'true');
                var labelBox = document.createElement('div');
                labelBox.className = 'legend-label';
                var strong = document.createElement('strong');
                strong.textContent = band.label;
                labelBox.appendChild(strong);
                if (band.share !== null && band.share !== undefined) {
                    var share = document.createElement('span');
                    share.textContent = t('ownData.share', { count: band.share });
                    labelBox.appendChild(share);
                }
                item.appendChild(swatch);
                item.appendChild(labelBox);
                items.appendChild(item);
            });
            var youItem = document.createElement('div');
            youItem.className = 'legend-item';
            var youSwatch = document.createElement('div');
            youSwatch.className = 'legend-color-box';
            youSwatch.style.background = YOU_COLOR;
            youSwatch.setAttribute('aria-hidden', 'true');
            var youLabel = document.createElement('div');
            youLabel.className = 'legend-label';
            var youStrong = document.createElement('strong');
            youStrong.textContent = t('ownData.legendYou');
            youLabel.appendChild(youStrong);
            youItem.appendChild(youSwatch);
            youItem.appendChild(youLabel);
            items.appendChild(youItem);
            legend.appendChild(items);
            var note = document.createElement('p');
            note.className = 'own-bands-note';
            note.textContent = t('ownData.bandsNote');
            legend.appendChild(note);
            container.appendChild(legend);
        }

        // draw again when the container's width changes
        if (typeof ResizeObserver !== 'undefined' && !container.__ownChartObserver) {
            var observer = new ResizeObserver(function () {
                var newWidth = Math.max(MIN_WIDTH, container.clientWidth || MIN_WIDTH);
                if (Math.abs(newWidth - geom.width) > 1) render(container, options);
            });
            observer.observe(container);
            container.__ownChartObserver = observer;
        } else if (typeof window !== 'undefined' && !container.__ownChartResize) {
            var timer = null;
            var onResize = function () {
                if (timer) clearTimeout(timer);
                timer = setTimeout(function () {
                    var newWidth = Math.max(MIN_WIDTH, container.clientWidth || MIN_WIDTH);
                    if (Math.abs(newWidth - geom.width) > 1) render(container, options);
                }, 150);
            };
            window.addEventListener('resize', onResize);
            container.__ownChartResize = onResize;
        }
    }

    window.AYA_OWN_DATA_CHART = {
        SCALES: SCALES,
        MIN_WIDTH: MIN_WIDTH,
        bandsFor: bandsFor,
        layout: layout,
        render: render
    };
})();
