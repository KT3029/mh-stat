
/* ==================================================
   M.H. STAT
   UNIT 05 — SAMPLING & STATISTICAL INFERENCE

   14 lessons
   42 mastery questions
   14 interactive activities
   Progressive cheat sheet
   Exam-specific distribution sketching exercises

   All example datasets are hypothetical.
================================================== */


/* ==================================================
   1. SHARED HELPERS
================================================== */

function el(tag, text, className) {
    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    if (className) {
        node.className = className;
    }

    return node;
}

function format(value, digits = 4) {
    return Number(value.toFixed(digits));
}

function percent(value, digits = 2) {
    return `${format(value * 100, digits)}%`;
}

function mean(values) {
    return values.reduce((a, b) => a + b, 0)
        / values.length;
}

function mc(question, options, answer, explanation) {
    return {
        question,
        options,
        answer,
        explanation
    };
}

function tf(question, answer, explanation) {
    return mc(
        question,
        ["True", "False"],
        answer ? 0 : 1,
        explanation
    );
}

function numeric(
    question,
    answer,
    explanation,
    tolerance = 0.01
) {
    return {
        question,
        type: "number",
        answer,
        tolerance,
        explanation
    };
}

function formula(
    name,
    equation,
    when,
    variables,
    scenario,
    steps,
    interpretation
) {
    return {
        name,
        equation,
        when,

        variables: variables.map(
            ([symbol, meaning]) => ({
                symbol,
                meaning
            })
        ),

        example: {
            scenario,
            steps,
            interpretation
        }
    };
}


/* ==================================================
   2. STATISTICAL CALCULATIONS
================================================== */


/* Standard normal probability density */

function normalPDF(x, mu = 0, sigma = 1) {
    const z = (x - mu) / sigma;

    return Math.exp(-0.5 * z ** 2)
        / (sigma * Math.sqrt(2 * Math.PI));
}


/* Standard normal cumulative probability */

function normalCDF(z) {

    if (z === 0) return 0.5;
    if (z === Infinity) return 1;
    if (z === -Infinity) return 0;

    const x = Math.abs(z);
    const t = 1 / (1 + 0.2316419 * x);

    const polynomial =
        0.319381530 * t
        - 0.356563782 * t ** 2
        + 1.781477937 * t ** 3
        - 1.821255978 * t ** 4
        + 1.330274429 * t ** 5;

    const tail = normalPDF(x) * polynomial;

    return z >= 0
        ? 1 - tail
        : tail;
}


/* Inverse standard normal CDF */

function inverseNormal(p) {

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;

    let low = -10;
    let high = 10;

    for (let i = 0; i < 80; i++) {

        const mid = (low + high) / 2;

        if (normalCDF(mid) < p) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}


/* Generate a random normal observation */

function randomNormal(mu = 0, sigma = 1) {

    const u1 = Math.max(
        Number.EPSILON,
        Math.random()
    );

    const u2 = Math.random();

    const z =
        Math.sqrt(-2 * Math.log(u1))
        * Math.cos(2 * Math.PI * u2);

    return mu + sigma * z;
}


/* Log gamma function for t-distribution */

function logGamma(z) {

    const coefficients = [
        676.5203681218851,
        -1259.1392167224028,
        771.3234287776531,
        -176.6150291621406,
        12.507343278686905,
        -0.13857109526572012,
        9.984369578019572e-6,
        1.5056327351493116e-7
    ];

    if (z < 0.5) {
        return Math.log(Math.PI)
            - Math.log(Math.sin(Math.PI * z))
            - logGamma(1 - z);
    }

    z -= 1;

    let a = 0.9999999999998099;

    coefficients.forEach((value, i) => {
        a += value / (z + i + 1);
    });

    const t = z + coefficients.length - 0.5;

    return 0.5 * Math.log(2 * Math.PI)
        + (z + 0.5) * Math.log(t)
        - t
        + Math.log(a);
}


/* Student t probability density */

function tPDF(x, df) {

    return Math.exp(
        logGamma((df + 1) / 2)
        - logGamma(df / 2)
        - 0.5 * Math.log(df * Math.PI)
        - (df + 1) / 2
            * Math.log(1 + x ** 2 / df)
    );
}


/* Numerical integration using Simpson's rule */

function integrate(fn, a, b, segments = 400) {

    if (segments % 2 !== 0) {
        segments++;
    }

    const h = (b - a) / segments;

    let total = fn(a) + fn(b);

    for (let i = 1; i < segments; i++) {

        total +=
            (i % 2 === 0 ? 2 : 4)
            * fn(a + i * h);
    }

    return total * h / 3;
}


/* Student t cumulative probability */

function tCDF(x, df) {

    if (x === 0) return 0.5;

    const area = integrate(
        value => tPDF(value, df),
        0,
        Math.abs(x),
        600
    );

    const result = x > 0
        ? 0.5 + area
        : 0.5 - area;

    return Math.max(0, Math.min(1, result));
}


/* Student t critical value */

function inverseT(p, df) {

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;

    if (p === 0.5) return 0;

    if (p < 0.5) {
        return -inverseT(1 - p, df);
    }

    let low = 0;
    let high = 1;

    while (tCDF(high, df) < p && high < 1000) {
        high *= 2;
    }

    for (let i = 0; i < 45; i++) {

        const mid = (low + high) / 2;

        if (tCDF(mid, df) < p) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}


/* Two-sided z-test power */

function calculatePower(muTrue, mu0, sigma, n, alpha) {

    const se = sigma / Math.sqrt(n);

    const delta = (muTrue - mu0) / se;

    const critical = inverseNormal(1 - alpha / 2);

    const beta =
        normalCDF(critical - delta)
        - normalCDF(-critical - delta);

    return {
        se,
        delta,
        critical,
        beta,
        power: 1 - beta
    };
}


/* ==================================================
   3. VISUALIZATION HELPERS
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

const colors = {
    purple: "#a18bd1",
    blue: "#829fc9",
    green: "#68a987",
    amber: "#d4ad68",
    red: "#cf7272",
    muted: "#91919f",
    grid: "#383840",
    surface: "#25252d",
    background: "#17171b",
    text: "#e5e5e9"
};

function svgEl(tag, attributes = {}, text = "") {

    const node = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(
        ([key, value]) =>
            node.setAttribute(key, value)
    );

    if (text !== "") {
        node.textContent = text;
    }

    return node;
}

function chart(height = 280, label = "Statistical graph") {

    const svg = svgEl("svg", {
        viewBox: `0 0 540 ${height}`,
        role: "img",
        "aria-label": label
    });

    svg.style.width = "100%";
    svg.style.display = "block";
    svg.style.margin = "16px auto";

    return svg;
}

function text(
    svg,
    x,
    y,
    value,
    color = colors.text,
    size = 12,
    anchor = "middle"
) {

    svg.append(
        svgEl("text", {
            x,
            y,
            fill: color,
            "font-size": size,
            "text-anchor": anchor
        }, String(value))
    );
}

function line(
    svg,
    x1,
    y1,
    x2,
    y2,
    color = colors.grid,
    width = 1,
    dashed = false
) {

    const attrs = {
        x1,
        y1,
        x2,
        y2,
        stroke: color,
        "stroke-width": width
    };

    if (dashed) {
        attrs["stroke-dasharray"] = "5 4";
    }

    svg.append(svgEl("line", attrs));
}

function rect(svg, x, y, width, height, fill) {

    svg.append(
        svgEl("rect", {
            x,
            y,
            width,
            height,
            fill,
            rx: 3
        })
    );
}


/* --------------------------------------------------
   Histogram for sampling simulations
-------------------------------------------------- */

function histogram(
    values,
    minimum,
    maximum,
    bins = 20,
    title = "Sampling distribution",
    reference = null
) {

    const svg = chart(270, title);

    const left = 50;
    const right = 515;
    const top = 35;
    const bottom = 220;

    const binWidth = (maximum - minimum) / bins;

    const counts = Array(bins).fill(0);

    values.forEach(value => {

        if (value < minimum || value > maximum) {
            return;
        }

        const index = Math.min(
            bins - 1,
            Math.floor((value - minimum) / binWidth)
        );

        counts[index]++;
    });

    const maxCount = Math.max(...counts, 1);

    const sx = x =>
        left + (x - minimum)
        / (maximum - minimum)
        * (right - left);

    text(svg, 270, 18, title);

    counts.forEach((count, i) => {

        const height =
            count / maxCount * (bottom - top);

        const x = left
            + i * (right - left) / bins;

        rect(
            svg,
            x,
            bottom - height,
            (right - left) / bins - 1,
            height,
            colors.purple
        );
    });

    for (let i = 0; i <= 5; i++) {

        const value = minimum
            + (maximum - minimum) * i / 5;

        text(
            svg,
            sx(value),
            bottom + 18,
            format(value, 1),
            colors.muted
        );
    }

    line(svg, left, bottom, right, bottom, colors.muted);

    line(svg, left, top, left, bottom, colors.muted);

    text(svg, 42, top + 4, maxCount, colors.muted, 11, "end");
    text(svg, 42, bottom + 4, 0, colors.muted, 11, "end");

    if (
        reference !== null &&
        reference >= minimum &&
        reference <= maximum
    ) {

        line(
            svg,
            sx(reference),
            top,
            sx(reference),
            bottom,
            colors.green,
            2,
            true
        );

        text(
            svg,
            sx(reference),
            top - 6,
            `μ = ${reference}`,
            colors.green
        );
    }

    text(
        svg,
        280,
        259,
        "Observed value or sample mean",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Density curves with shaded probability regions

   Each curve has:
   fn, label, color, dashed

   Each region has:
   fn, from, to, color
-------------------------------------------------- */

function densityChart({
    title = "Sampling distribution",
    xmin = -4,
    xmax = 4,
    curves = [],
    regions = [],
    markers = [],
    axis = "Standardized test statistic",
    ticks = null
} = {}) {

    const svg = chart(310, title);

    const left = 50;
    const right = 515;
    const top = 44;
    const bottom = 225;

    const points = Array.from(
        { length: 401 },
        (_, i) => xmin + (xmax - xmin) * i / 400
    );

    const maximum = Math.max(
        0.001,
        ...curves.flatMap(
            curve => points.map(x => curve.fn(x))
        )
    ) * 1.15;

    const sx = x =>
        left + (x - xmin)
        / (xmax - xmin)
        * (right - left);

    const sy = y =>
        bottom - y / maximum * (bottom - top);

    text(svg, 270, 18, title);

    regions.forEach(region => {

        const a = Math.max(xmin, region.from);
        const b = Math.min(xmax, region.to);

        if (a >= b) return;

        let path = `M ${sx(a)} ${bottom} `;

        for (let i = 0; i <= 160; i++) {

            const x = a + (b - a) * i / 160;

            path +=
                `L ${sx(x)} ${sy(region.fn(x))} `;
        }

        path += `L ${sx(b)} ${bottom} Z`;

        svg.append(
            svgEl("path", {
                d: path,
                fill: region.color,
                "fill-opacity": 0.42
            })
        );
    });

    curves.forEach(curve => {

        const path = points.map(
            (x, i) =>
                `${i === 0 ? "M" : "L"} ` +
                `${sx(x)} ${sy(curve.fn(x))}`
        ).join(" ");

        const attributes = {
            d: path,
            fill: "none",
            stroke: curve.color,
            "stroke-width": curve.dashed ? 2 : 3
        };

        if (curve.dashed) {
            attributes["stroke-dasharray"] = "6 5";
        }

        svg.append(svgEl("path", attributes));
    });

    const axisTicks = ticks || Array.from(
        { length: 9 },
        (_, i) => xmin + (xmax - xmin) * i / 8
    );

    axisTicks.forEach(value => {

        if (value < xmin || value > xmax) {
            return;
        }

        line(
            svg,
            sx(value),
            bottom,
            sx(value),
            bottom + 5,
            colors.muted
        );

        text(
            svg,
            sx(value),
            bottom + 19,
            format(value, 2),
            colors.muted,
            11
        );
    });

    markers.forEach(marker => {

        if (marker.x < xmin || marker.x > xmax) {
            return;
        }

        line(
            svg,
            sx(marker.x),
            top,
            sx(marker.x),
            bottom,
            marker.color || colors.amber,
            1.5,
            true
        );

        text(
            svg,
            sx(marker.x),
            marker.labelY || top - 7,
            marker.label,
            marker.color || colors.amber,
            11
        );
    });

    line(
        svg, left, bottom, right, bottom,
        colors.muted
    );

    text(svg, 280, 269, axis, colors.muted);

    curves.forEach((curve, i) => {

        const x = 55 + i * 235;

        line(
            svg,
            x,
            292,
            x + 25,
            292,
            curve.color,
            3,
            curve.dashed
        );

        text(
            svg,
            x + 33,
            296,
            curve.label,
            curve.color,
            11,
            "start"
        );
    });

    return svg;
}


/* --------------------------------------------------
   Confidence interval coverage chart
-------------------------------------------------- */

function confidenceChart(intervals, mu) {

    const svg = chart(
        410,
        "Repeated confidence intervals"
    );

    const left = 50;
    const right = 510;

    const all = intervals.flatMap(
        interval => [interval.lo, interval.hi]
    );

    const xmin = Math.min(mu - 5, ...all) - 0.5;
    const xmax = Math.max(mu + 5, ...all) + 0.5;

    const sx = x =>
        left + (x - xmin)
        / (xmax - xmin)
        * (right - left);

    line(
        svg,
        sx(mu),
        30,
        sx(mu),
        365,
        colors.text,
        2,
        true
    );

    text(
        svg,
        sx(mu),
        18,
        `True μ = ${mu}`,
        colors.text
    );

    intervals.forEach((interval, i) => {

        const y = 42 + i * 16;

        const color = interval.cover
            ? colors.green
            : colors.red;

        line(
            svg,
            sx(interval.lo),
            y,
            sx(interval.hi),
            y,
            color,
            2.5
        );

        svg.append(
            svgEl("circle", {
                cx: sx(interval.center),
                cy: y,
                r: 3.5,
                fill: color
            })
        );
    });

    line(svg, left, 365, right, 365, colors.muted);

    for (let i = 0; i <= 5; i++) {

        const value = xmin + (xmax - xmin) * i / 5;

        text(
            svg,
            sx(value),
            385,
            format(value, 1),
            colors.muted,
            11
        );
    }

    text(
        svg,
        270,
        405,
        "Population mean and confidence intervals",
        colors.muted
    );

    return svg;
}


/* ==================================================
   4. ACTIVITY BUILDERS
================================================== */

function activityOutput() {

    const output = el(
        "div",
        undefined,
        "activity-output"
    );

    output.style.whiteSpace = "pre-line";

    output.setAttribute(
        "aria-live",
        "polite"
    );

    return output;
}

function activityButton(label, action) {

    const button = el(
        "button",
        label,
        "activity-button"
    );

    button.type = "button";

    button.addEventListener("click", action);

    return button;
}

function choiceActivity(title, description, choices) {

    return function(container) {

        container.append(
            el("h3", title),
            el("p", description)
        );

        const controls = el(
            "div",
            undefined,
            "activity-controls"
        );

        const visual = el("div");

        const output = activityOutput();

        const buttons = [];

        function select(index) {

            buttons.forEach((button, i) => {

                button.classList.toggle(
                    "selected",
                    i === index
                );

                button.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );
            });

            visual.replaceChildren();

            if (choices[index].chart) {
                visual.append(choices[index].chart());
            }

            output.textContent =
                choices[index].explanation;
        }

        choices.forEach((choice, i) => {

            const button = activityButton(
                choice.label,
                () => select(i)
            );

            buttons.push(button);
            controls.append(button);
        });

        container.append(
            controls,
            visual,
            output
        );

        select(0);
    };
}

function slidersActivity(
    title,
    instructions,
    configurations,
    render
) {

    return function(container) {

        container.append(
            el("h3", title),
            el("p", instructions)
        );

        const controls = el("div");
        const visual = el("div");

        const output = activityOutput();

        const sliders = {};

        function redraw() {

            const values = {};

            configurations.forEach(config => {

                const item = sliders[config.key];

                values[config.key] =
                    Number(item.input.value);

                item.label.textContent =
                    `${config.label}: ${item.input.value}`;
            });

            visual.replaceChildren();
            output.replaceChildren();

            render(values, visual, output);
        }

        configurations.forEach(config => {

            const label = el("label");

            const input = document.createElement("input");

            input.type = "range";
            input.min = config.min;
            input.max = config.max;
            input.step = config.step || 1;
            input.value = config.value;

            input.setAttribute(
                "aria-label",
                config.label
            );

            sliders[config.key] = { input, label };

            input.addEventListener("input", redraw);

            controls.append(label, input);
        });

        container.append(
            controls,
            visual,
            output
        );

        redraw();
    };
}


/* ==================================================
   5. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   5.1 — Sampling distributions
-------------------------------------------------- */

function samplingActivity(container) {

    container.append(

        el("h3", "The Baseball Sampling Laboratory"),

        el(
            "p",
            "Suppose fastball velocities follow a normal population distribution with mean 90 mph and SD 6 mph. Generate random samples and collect their sample means."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const label = el("label");

    const slider = document.createElement("input");

    slider.type = "range";
    slider.min = 1;
    slider.max = 50;
    slider.value = 9;

    slider.setAttribute(
        "aria-label",
        "Sample size"
    );

    let sampleMeans = [];
    let latestSample = [];

    const visual = el("div");

    const output = activityOutput();

    function redraw() {

        const n = Number(slider.value);

        label.textContent = `Sample size: ${n}`;

        visual.replaceChildren();

        if (latestSample.length > 0) {

            visual.append(
                histogram(
                    latestSample,
                    60,
                    120,
                    20,
                    "Most recent sample of individual pitches"
                )
            );
        }

        visual.append(
            histogram(
                sampleMeans,
                60,
                120,
                30,
                "Distribution of repeated sample means",
                90
            )
        );

        output.textContent =
            "Population mean: 90 mph\n" +
            "Population SD: 6 mph\n\n" +

            `Samples collected: ${sampleMeans.length}\n` +

            `Latest sample mean: ${
                latestSample.length
                    ? format(mean(latestSample), 3)
                    : "Not generated"
            }\n` +

            `Average of sample means: ${
                sampleMeans.length
                    ? format(mean(sampleMeans), 3)
                    : "Not generated"
            }\n\n` +

            `Theoretical SE = 6/√${n}\n` +
            `= ${format(6 / Math.sqrt(n))} mph\n\n` +

            "The sample distribution contains individual observations. The sampling distribution contains statistics from repeated samples.";
    }

    function generate(count) {

        const n = Number(slider.value);

        for (let i = 0; i < count; i++) {

            latestSample = Array.from(
                { length: n },
                () => randomNormal(90, 6)
            );

            sampleMeans.push(mean(latestSample));
        }

        redraw();
    }

    controls.append(

        activityButton(
            "Generate 1 sample",
            () => generate(1)
        ),

        activityButton(
            "Generate 100 samples",
            () => generate(100)
        ),

        activityButton(
            "Generate 1,000 samples",
            () => generate(1000)
        ),

        activityButton(
            "Reset",
            () => {

                sampleMeans = [];
                latestSample = [];
                redraw();
            }
        )
    );

    slider.addEventListener("input", () => {

        sampleMeans = [];
        latestSample = [];

        redraw();
    });

    container.append(
        label,
        slider,
        controls,
        visual,
        output
    );

    generate(100);
}


/* --------------------------------------------------
   5.2 — Point estimates
-------------------------------------------------- */

function pointEstimateActivity(container) {

    container.append(

        el("h3", "Estimate the Exchange Attendance Rate"),

        el(
            "p",
            "In a hypothetical population of fraternity members, the true probability of attending an exchange is 60%. Draw independent survey observations and estimate that probability."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    let n = 20;

    let estimates = [];

    let lastSuccesses = 0;

    function generate(size, count = 1) {

        if (n !== size) {
            estimates = [];
        }

        n = size;

        for (let j = 0; j < count; j++) {

            lastSuccesses = 0;

            for (let i = 0; i < n; i++) {

                if (Math.random() < 0.60) {
                    lastSuccesses++;
                }
            }

            estimates.push(lastSuccesses / n);
        }

        visual.replaceChildren(

            histogram(
                estimates,
                0,
                1,
                20,
                "Repeated sample proportions",
                0.6
            )
        );

        const latest = estimates[estimates.length - 1];

        output.textContent =
            "True population proportion p = .60\n\n" +

            `Sample size n = ${n}\n` +

            `Attendance count x = ${lastSuccesses}\n\n` +

            `p̂ = x/n = ${lastSuccesses}/${n}\n` +

            `p̂ = ${format(latest)}\n\n` +

            `Estimation error = p̂ − p\n` +

            `= ${format(latest - 0.6)}\n\n` +

            `Average of ${estimates.length} estimates = ` +
            `${format(mean(estimates))}\n\n` +

            "An unbiased estimator can still overestimate or underestimate the parameter in any individual sample.";
    }

    controls.append(

        activityButton(
            "Sample 20",
            () => generate(20)
        ),

        activityButton(
            "Sample 100",
            () => generate(100)
        ),

        activityButton(
            "Sample 500",
            () => generate(500)
        ),

        activityButton(
            "Repeat 200 times",
            () => generate(n, 200)
        )
    );

    container.append(
        controls,
        visual,
        output
    );

    generate(20, 200);
}


/* --------------------------------------------------
   5.3 — Standard error
-------------------------------------------------- */

const standardErrorActivity = slidersActivity(

    "The Sample Size Laboratory",

    "Suppose basketball performance has a normally distributed population mean of 30 points. Adjust the population SD and sample size.",

    [
        {
            key: "n",
            label: "Sample size",
            min: 1,
            max: 200,
            value: 25
        },
        {
            key: "sigma",
            label: "Population SD",
            min: 5,
            max: 15,
            value: 10
        }
    ],

    ({ n, sigma }, visual, output) => {

        const se = sigma / Math.sqrt(n);

        visual.append(

            densityChart({

                title: "Population versus sampling distribution",

                xmin: 30 - 4 * sigma,
                xmax: 30 + 4 * sigma,

                curves: [

                    {
                        fn: x => normalPDF(x, 30, sigma),
                        color: colors.blue,
                        label: "Individual observations"
                    },

                    {
                        fn: x => normalPDF(x, 30, se),
                        color: colors.purple,
                        label: "Sample means"
                    }
                ],

                markers: [
                    {
                        x: 30,
                        label: "Mean = 30",
                        color: colors.green
                    }
                ],

                axis: "Basketball points"
            })
        );

        output.textContent =
            `Population SD = ${sigma} points\n\n` +

            "Standard error of the mean:\n" +

            "SE = σ/√n\n\n" +

            `SE = ${sigma}/√${n}\n` +

            `= ${format(se)} points\n\n` +

            "Population SD measures variability among individuals. Standard error measures variability among sample means.\n\n" +

            "Quadrupling the sample size cuts the standard error in half.";
    }
);


/* --------------------------------------------------
   5.4 — LLN and CLT
-------------------------------------------------- */

function cltActivity(container) {

    container.append(

        el("h3", "Warhammer Dice Sampling"),

        el(
            "p",
            "A fair six-sided die has mean 3.5. Roll repeated independent samples and observe how the distribution of sample means changes with sample size."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    function simulate(n) {

        const averages = [];

        const sampleCount = 2000;

        for (let j = 0; j < sampleCount; j++) {

            let total = 0;

            for (let i = 0; i < n; i++) {
                total += 1 + Math.floor(Math.random() * 6);
            }

            averages.push(total / n);
        }

        const sigma = Math.sqrt(35 / 12);
        const se = sigma / Math.sqrt(n);

        visual.replaceChildren(

            histogram(
                averages,
                1,
                6,
                n === 1 ? 6 : 30,
                `Sample means for n = ${n}`,
                3.5
            )
        );

        output.textContent =
            `Sample size = ${n}\n` +

            `Repeated samples = ${sampleCount}\n\n` +

            "Population mean = 3.5\n" +

            `Average simulated sample mean = ${format(mean(averages))}\n\n` +

            `Population SD = ${format(sigma)}\n` +

            `Theoretical SE = ${format(se)}\n\n` +

            "Law of Large Numbers: A sample mean tends toward the population mean as sample size increases.\n\n" +

            "Central Limit Theorem: The standardized distribution of sample means approaches a normal distribution as sample size increases under appropriate conditions.";
    }

    [1, 2, 5, 10, 30, 100].forEach(n => {

        controls.append(

            activityButton(
                `n = ${n}`,
                () => simulate(n)
            )
        );
    });

    container.append(
        controls,
        visual,
        output
    );

    simulate(1);
}


/* --------------------------------------------------
   5.5 — Confidence intervals
-------------------------------------------------- */

function confidenceActivity(container) {

    container.append(

        el("h3", "Confidence Interval Coverage"),

        el(
            "p",
            "The true population mean is 90 mph. Simulate samples from a normal population with known SD 6 mph and sample size 25."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    const mu = 90;
    const se = 6 / Math.sqrt(25);

    let confidence = 0.95;

    let centers = [];

    let cumulative = 0;
    let cumulativeCovered = 0;

    function generateCenters() {

        centers = Array.from(
            { length: 20 },
            () => randomNormal(mu, se)
        );
    }

    function redraw(countBatch = false) {

        const critical = inverseNormal(
            (1 + confidence) / 2
        );

        const margin = critical * se;

        const intervals = centers.map(center => {

            const lo = center - margin;
            const hi = center + margin;

            return {
                center,
                lo,
                hi,
                cover: lo <= mu && hi >= mu
            };
        });

        const covered = intervals.filter(
            interval => interval.cover
        ).length;

        if (countBatch) {

            cumulative += intervals.length;

            cumulativeCovered += covered;
        }

        visual.replaceChildren(
            confidenceChart(intervals, mu)
        );

        output.textContent =
            `Confidence level: ${percent(confidence)}\n` +

            `Critical value: ${format(critical)}\n` +

            `Standard error: ${se}\n\n` +

            `Margin of error = ${format(critical)} × ${se}\n` +

            `= ${format(margin)} mph\n\n` +

            `Current intervals containing μ: ${covered}/20\n` +

            `Current intervals missing μ: ${20 - covered}/20\n\n` +

            `Cumulative coverage: ${
                cumulative
                    ? percent(cumulativeCovered / cumulative)
                    : "Not calculated"
            }\n\n` +

            "Green intervals contain the true mean. Red intervals miss it.\n\n" +

            "Confidence describes the long-run coverage of the interval procedure, not the probability assigned to a fixed parameter after observing a particular interval.";
    }

    [0.90, 0.95, 0.99].forEach(value => {

        controls.append(

            activityButton(
                `${percent(value)} CI`,
                () => {

                    confidence = value;

                    cumulative = 0;
                    cumulativeCovered = 0;

                    redraw(true);
                }
            )
        );
    });

    controls.append(

        activityButton(
            "Generate 20 new samples",
            () => {

                generateCenters();
                redraw(true);
            }
        )
    );

    container.append(
        controls,
        visual,
        output
    );

    generateCenters();
    redraw(true);
}


/* --------------------------------------------------
   5.6 — Critical values and t-distribution
-------------------------------------------------- */

const criticalValueActivity = slidersActivity(

    "Normal versus Student t",

    "Compare the standard normal distribution with a t-distribution. Change the degrees of freedom and confidence level.",

    [
        {
            key: "df",
            label: "Degrees of freedom",
            min: 1,
            max: 100,
            value: 4
        },
        {
            key: "confidence",
            label: "Confidence level (%)",
            min: 80,
            max: 99,
            value: 95
        }
    ],

    ({ df, confidence }, visual, output) => {

        const p = (1 + confidence / 100) / 2;

        const zCritical = inverseNormal(p);
        const tCritical = inverseT(p, df);

        const bound = Math.max(
            5,
            tCritical + 1
        );

        visual.append(

            densityChart({

                title: "Normal and t-distributions",

                xmin: -bound,
                xmax: bound,

                curves: [

                    {
                        fn: x => normalPDF(x),
                        color: colors.blue,
                        label: "Standard normal",
                        dashed: true
                    },

                    {
                        fn: x => tPDF(x, df),
                        color: colors.purple,
                        label: `t distribution, df=${df}`
                    }
                ],

                markers: [

                    {
                        x: -tCritical,
                        label: `−${format(tCritical, 2)}`,
                        color: colors.amber
                    },

                    {
                        x: tCritical,
                        label: format(tCritical, 2),
                        color: colors.amber
                    }
                ]
            })
        );

        output.textContent =
            `Confidence level = ${confidence}%\n` +

            `Degrees of freedom = ${df}\n\n` +

            `One-sample t sample size = ${df + 1}\n\n` +

            `Normal critical value z* = ${format(zCritical)}\n` +

            `t critical value t* = ${format(tCritical)}\n\n` +

            "The t-distribution has heavier tails, so its critical values are larger for the same confidence level.\n\n" +

            "As degrees of freedom increase, the t-distribution approaches the standard normal distribution.";
    }
);


/* --------------------------------------------------
   5.7 — Writing hypotheses
-------------------------------------------------- */

const hypothesisActivity = choiceActivity(

    "Construct the Hypotheses",

    "Choose the research objective and identify the corresponding population parameter and alternative hypothesis.",

    [
        {
            label: "Different from 94 mph",

            explanation:
                "Parameter: μ = population mean pitch velocity.\n\n" +

                "H₀: μ = 94\n" +
                "Hₐ: μ ≠ 94\n\n" +

                "Two-sided alternative.\n\n" +

                "We are interested in both increases and decreases."
        },

        {
            label: "Faster than 94 mph",

            explanation:
                "Parameter: μ = population mean pitch velocity.\n\n" +

                "H₀: μ = 94\n" +
                "Hₐ: μ > 94\n\n" +

                "Right-sided alternative.\n\n" +

                "Evidence of a larger population mean supports the research claim."
        },

        {
            label: "Slower than 94 mph",

            explanation:
                "H₀: μ = 94\n" +
                "Hₐ: μ < 94\n\n" +

                "Left-sided alternative.\n\n" +

                "Evidence of a smaller population mean supports the research claim."
        },

        {
            label: "Compare attendance proportions",

            explanation:
                "p₁ = population attendance proportion for group 1.\n" +

                "p₂ = population attendance proportion for group 2.\n\n" +

                "H₀: p₁ − p₂ = 0\n" +

                "Hₐ: p₁ − p₂ ≠ 0\n\n" +

                "Hypotheses describe population parameters, not observed sample proportions."
        }
    ]
);


/* --------------------------------------------------
   5.8 — Test statistics
-------------------------------------------------- */

const testStatisticActivity = slidersActivity(

    "Standardize the Evidence",

    "Test H₀: μ = 94 mph using a known population SD of 4 mph. Change the observed sample mean and sample size.",

    [
        {
            key: "xbar",
            label: "Observed sample mean (mph)",
            min: 92,
            max: 96,
            step: 0.1,
            value: 95
        },

        {
            key: "n",
            label: "Sample size",
            min: 4,
            max: 100,
            value: 64
        }
    ],

    ({ xbar, n }, visual, output) => {

        const mu0 = 94;
        const sigma = 4;

        const se = sigma / Math.sqrt(n);

        const z = (xbar - mu0) / se;

        const bound = Math.max(4, Math.abs(z) + 1);

        visual.append(

            densityChart({

                title: "Observed statistic under the null model",

                xmin: -bound,
                xmax: bound,

                curves: [
                    {
                        fn: x => normalPDF(x),
                        color: colors.purple,
                        label: "Null distribution"
                    }
                ],

                markers: [

                    {
                        x: 0,
                        label: "Null center",
                        color: colors.purple
                    },

                    {
                        x: z,
                        label: `z = ${format(z, 2)}`,
                        color: colors.amber,
                        labelY: 29
                    }
                ]
            })
        );

        output.textContent =
            "H₀: μ = 94 mph\n\n" +

            `Observed x̄ = ${xbar}\n` +
            "Null μ₀ = 94\n" +
            "Population σ = 4\n" +
            `Sample size n = ${n}\n\n` +

            `SE = 4/√${n} = ${format(se)}\n\n` +

            "z = (x̄ − μ₀)/SE\n\n" +

            `z = (${xbar} − 94)/${format(se, 5)}\n` +

            `z = ${format(z)}\n\n` +

            "The test statistic measures how many null-model standard errors the observed estimate is from the hypothesized value.";
    }
);


/* --------------------------------------------------
   5.9 — P-value laboratory
-------------------------------------------------- */

function pValueActivity(container) {

    container.append(

        el("h3", "Shade the P-Value"),

        el(
            "p",
            "Assume a standard normal null distribution. Select the alternative hypothesis and move the observed test statistic."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const label = el("label");

    const slider = document.createElement("input");

    slider.type = "range";
    slider.min = -4;
    slider.max = 4;
    slider.step = 0.1;
    slider.value = 2.1;

    slider.setAttribute(
        "aria-label",
        "Observed z statistic"
    );

    const visual = el("div");
    const output = activityOutput();

    let mode = "two";

    const buttons = [];

    function redraw() {

        const z = Number(slider.value);

        label.textContent =
            `Observed z = ${z.toFixed(1)}`;

        let p;
        let regions;
        let equation;

        if (mode === "two") {

            const a = Math.abs(z);

            p = 2 * normalCDF(-a);

            regions = [
                {
                    fn: normalPDF,
                    from: -Infinity,
                    to: -a,
                    color: colors.red
                },
                {
                    fn: normalPDF,
                    from: a,
                    to: Infinity,
                    color: colors.red
                }
            ];

            equation =
                `p = 2P(Z ≥ ${a})`;

        } else if (mode === "right") {

            p = normalCDF(-z);

            regions = [
                {
                    fn: normalPDF,
                    from: z,
                    to: Infinity,
                    color: colors.red
                }
            ];

            equation =
                `p = P(Z ≥ ${z})`;

        } else {

            p = normalCDF(z);

            regions = [
                {
                    fn: normalPDF,
                    from: -Infinity,
                    to: z,
                    color: colors.red
                }
            ];

            equation =
                `p = P(Z ≤ ${z})`;
        }

        visual.replaceChildren(

            densityChart({

                title: "Probability under H₀",

                xmin: -5,
                xmax: 5,

                curves: [
                    {
                        fn: normalPDF,
                        color: colors.purple,
                        label: "Null distribution"
                    }
                ],

                regions,

                markers: [
                    {
                        x: z,
                        label: `Observed z = ${z}`,
                        color: colors.amber
                    }
                ]
            })
        );

        buttons.forEach(item => {

            item.button.classList.toggle(
                "selected",
                mode === item.mode
            );

            item.button.setAttribute(
                "aria-pressed",
                String(mode === item.mode)
            );
        });

        output.textContent =
            equation +

            `\n\nP-value ≈ ${format(p, 6)}\n` +

            `Tail probability ≈ ${percent(p, 4)}\n\n` +

            (
                p <= 0.05

                    ? "At α = .05: Reject H₀."

                    : "At α = .05: Fail to reject H₀."
            ) +

            "\n\nThe shaded area represents results at least as extreme as the observed statistic in the direction specified by the alternative hypothesis, assuming the null model is true.";
    }

    [
        ["Left-tailed", "left"],
        ["Two-tailed", "two"],
        ["Right-tailed", "right"]
    ].forEach(([labelText, value]) => {

        const button = activityButton(
            labelText,
            () => {
                mode = value;
                redraw();
            }
        );

        buttons.push({ button, mode: value });

        controls.append(button);
    });

    slider.addEventListener("input", redraw);

    container.append(
        controls,
        label,
        slider,
        visual,
        output
    );

    redraw();
}


/* --------------------------------------------------
   5.10 — Statistical decisions
-------------------------------------------------- */

const decisionActivity = slidersActivity(

    "Evidence versus Decision Threshold",

    "A fictional MTG deck-performance study produces a p-value. Change the p-value and the significance level.",

    [
        {
            key: "p",
            label: "P-value",
            min: 0,
            max: 0.20,
            step: 0.001,
            value: 0.032
        },

        {
            key: "alpha",
            label: "Significance level",
            min: 0.01,
            max: 0.10,
            step: 0.01,
            value: 0.05
        }
    ],

    ({ p, alpha }, visual, output) => {

        const svg = chart(
            170,
            "P-value compared with significance level"
        );

        const sx = value =>
            35 + value / 0.20 * 470;

        rect(
            svg, 35, 70,
            sx(alpha) - 35, 28,
            colors.red
        );

        rect(
            svg, sx(alpha), 70,
            505 - sx(alpha), 28,
            colors.surface
        );

        line(
            svg,
            sx(alpha), 45,
            sx(alpha), 115,
            colors.amber,
            2,
            true
        );

        line(
            svg,
            sx(p), 30,
            sx(p), 108,
            colors.green,
            3
        );

        text(
            svg,
            sx(p),
            20,
            `p = ${format(p, 3)}`,
            colors.green
        );

        text(
            svg,
            sx(alpha),
            130,
            `α = ${format(alpha, 2)}`,
            colors.amber
        );

        [0, .05, .10, .15, .20].forEach(value => {

            text(
                svg,
                sx(value),
                158,
                value.toFixed(2),
                colors.muted
            );
        });

        visual.append(svg);

        output.textContent =
            `P-value = ${format(p, 3)}\n` +

            `Significance level = ${format(alpha, 3)}\n\n` +

            (
                p <= alpha

                    ? "Decision: Reject H₀.\n\n" +
                      "There is statistically significant evidence against H₀ at the selected threshold."

                    : "Decision: Fail to reject H₀.\n\n" +
                      "There is insufficient statistical evidence to reject H₀ at the selected threshold."
            ) +

            "\n\nStatistical significance does not measure the practical size of the effect.\n\n" +

            "This activity varies α for demonstration. In an actual study, choose α before examining the results.";
    }
);


/* --------------------------------------------------
   5.11 — Type I and Type II errors
-------------------------------------------------- */

const errorActivity = choiceActivity(

    "The Four Possible Outcomes",

    "Suppose a study tests whether a new training program improves average athletic performance. Compare the statistical decision with the actual population situation.",

    [
        {
            label: "True H₀, reject",

            explanation:
                "TYPE I ERROR\n\n" +

                "The training program does not improve performance, but the study concludes there is evidence of improvement.\n\n" +

                "This is a false positive.\n\n" +

                "Its probability is controlled by the significance level α."
        },

        {
            label: "True H₀, fail to reject",

            explanation:
                "CORRECT NON-REJECTION\n\n" +

                "The program does not improve performance, and the study does not find sufficient evidence of improvement.\n\n" +

                "For an exact-size test, the probability is 1−α."
        },

        {
            label: "False H₀, reject",

            explanation:
                "CORRECT REJECTION\n\n" +

                "The program genuinely improves performance, and the study detects the improvement.\n\n" +

                "The probability of this outcome is statistical power: 1−β."
        },

        {
            label: "False H₀, fail to reject",

            explanation:
                "TYPE II ERROR\n\n" +

                "The program genuinely improves performance, but the study does not obtain sufficient evidence to detect it.\n\n" +

                "This is a false negative.\n\n" +

                "Its probability is β for the specified alternative."
        }
    ]
);


/* --------------------------------------------------
   5.12 and 5.14 — Power distribution graphs
-------------------------------------------------- */

function powerGraph(muTrue, sigma, n, alpha) {

    const result = calculatePower(
        muTrue, 94, sigma, n, alpha
    );

    const { delta, critical } = result;

    const xmin = Math.min(-4, delta - 4);
    const xmax = Math.max(4, delta + 4);

    const actual = x => normalPDF(x, delta, 1);

    return densityChart({

        title: "Null distribution and true distribution",

        xmin,
        xmax,

        curves: [

            {
                fn: normalPDF,
                label: "Null distribution",
                color: colors.purple
            },

            {
                fn: actual,
                label: "True distribution",
                color: colors.blue,
                dashed: true
            }
        ],

        regions: [

            {
                fn: actual,
                from: -Infinity,
                to: -critical,
                color: colors.green
            },

            {
                fn: actual,
                from: -critical,
                to: critical,
                color: colors.amber
            },

            {
                fn: actual,
                from: critical,
                to: Infinity,
                color: colors.green
            }
        ],

        markers: [

            {
                x: -critical,
                label: `−${format(critical, 2)}`,
                color: colors.red
            },

            {
                x: critical,
                label: format(critical, 2),
                color: colors.red
            },

            {
                x: delta,
                label: `δ = ${format(delta, 2)}`,
                color: colors.blue,
                labelY: 29
            }
        ],

        ticks: [
            -critical,
            0,
            critical,
            delta
        ].filter(
            (value, i, array) =>
                array.indexOf(value) === i
        ).sort((a, b) => a - b),

        axis: "z-statistic"
    });
}


/* --------------------------------------------------
   5.12 — Statistical power
-------------------------------------------------- */

const powerActivity = slidersActivity(

    "The Statistical Power Laboratory",

    "Test H₀: μ = 94 mph against a two-sided alternative. Adjust the true mean, sample size, population variability and significance level.",

    [
        {
            key: "muTrue",
            label: "True mean velocity",
            min: 94.25,
            max: 97,
            step: 0.25,
            value: 95.5
        },

        {
            key: "n",
            label: "Sample size",
            min: 4,
            max: 150,
            value: 64
        },

        {
            key: "sigma",
            label: "Population SD",
            min: 2,
            max: 10,
            step: 0.5,
            value: 4
        },

        {
            key: "alpha",
            label: "Significance level",
            min: 0.01,
            max: 0.10,
            step: 0.01,
            value: 0.05
        }
    ],

    ({ muTrue, n, sigma, alpha }, visual, output) => {

        const result = calculatePower(
            muTrue,
            94,
            sigma,
            n,
            alpha
        );

        visual.append(
            powerGraph(muTrue, sigma, n, alpha)
        );

        output.textContent =
            "Purple curve: Null distribution.\n" +

            "Blue dashed curve: Actual distribution.\n" +

            "Amber region: Type II error.\n" +

            "Green regions: Statistical power.\n\n" +

            `Effect size in original units = ${format(muTrue - 94)} mph\n` +

            `Standard error = ${format(result.se)}\n` +

            `Standardized shift δ = ${format(result.delta)}\n\n` +

            `Critical values = ±${format(result.critical)}\n\n` +

            `Type II error β = ${percent(result.beta)}\n` +

            `Statistical power = ${percent(result.power)}\n\n` +

            "Larger samples, larger effect magnitudes, lower variability and larger significance levels generally increase power when the other conditions remain fixed.";
    }
);


/* --------------------------------------------------
   5.13 — True null hypothesis sketch
-------------------------------------------------- */

function trueNullGraph(alpha = 0.05) {

    const critical = inverseNormal(
        1 - alpha / 2
    );

    return densityChart({

        title: "H₀ is true: both distributions coincide",

        xmin: -4.5,
        xmax: 4.5,

        curves: [

            {
                fn: normalPDF,
                color: colors.purple,
                label: "Null distribution"
            },

            {
                fn: normalPDF,
                color: colors.blue,
                label: "True distribution",
                dashed: true
            }
        ],

        regions: [

            {
                fn: normalPDF,
                from: -Infinity,
                to: -critical,
                color: colors.red
            },

            {
                fn: normalPDF,
                from: critical,
                to: Infinity,
                color: colors.red
            }
        ],

        markers: [

            {
                x: -critical,
                label: `−${format(critical, 3)}`,
                color: colors.red
            },

            {
                x: 0,
                label: "Both means = 0",
                color: colors.purple
            },

            {
                x: critical,
                label: format(critical, 3),
                color: colors.red
            }
        ],

        ticks: [-critical, 0, critical],

        axis: "z-statistic"
    });
}

const trueNullActivity = choiceActivity(

    "Exam Sketch: When H₀ Is True",

    "The null hypothesis is H₀: μ = 94 mph. Assume the true mean really is 94 mph, known SD is 4 mph, n = 64, and the independent observations are normally distributed.",

    [
        {
            label: "Draw the distributions",

            chart: () => trueNullGraph(.05),

            explanation:
                "The null distribution is N(0,1).\n\n" +

                "Because the true population mean equals the hypothesized mean, the actual distribution is also N(0,1).\n\n" +

                "Draw the same bell-shaped curve twice using a solid line and a dashed line. They overlap exactly."
        },

        {
            label: "Label rejection regions",

            chart: () => trueNullGraph(.05),

            explanation:
                "For a two-sided α = .05 z-test, the critical values are approximately −1.96 and +1.96.\n\n" +

                "Shade both outside tails.\n\n" +

                "Each tail contains approximately 2.5% of the probability.\n\n" +

                "The total rejection probability is 5%."
        },

        {
            label: "Compare α = .01",

            chart: () => trueNullGraph(.01),

            explanation:
                "Reducing α to .01 moves the critical values to approximately ±2.576.\n\n" +

                "The rejection regions become smaller.\n\n" +

                "A true null hypothesis is rejected only about 1% of the time under this exact test."
        },

        {
            label: "Complete exam explanation",

            chart: () => trueNullGraph(.05),

            explanation:
                "When H₀ is true, the theoretical null distribution and actual distribution of the test statistic coincide. Both are centered at zero.\n\n" +

                "Random sampling variability can nevertheless produce extreme statistics.\n\n" +

                "For a two-sided α = .05 test, approximately 5% of statistics lie in the rejection regions. Rejecting H₀ in this situation is a Type I error.\n\n" +

                "This explains why hypothesis testing does not guarantee a correct decision in every sample."
        }
    ]
);


/* --------------------------------------------------
   5.14 — False null hypothesis sketch
-------------------------------------------------- */

const falseNullActivity = slidersActivity(

    "Exam Sketch: When H₀ Is False",

    "Keep H₀: μ = 94 mph and population SD = 4 mph. Change the actual population mean and sample size. The significance level remains .05.",

    [
        {
            key: "muTrue",
            label: "True population mean",
            min: 91,
            max: 97,
            step: 0.25,
            value: 95.5
        },

        {
            key: "n",
            label: "Sample size",
            min: 4,
            max: 150,
            value: 64
        }
    ],

    ({ muTrue, n }, visual, output) => {

        const result = calculatePower(
            muTrue, 94, 4, n, 0.05
        );

        visual.append(

            powerGraph(
                muTrue,
                4,
                n,
                0.05
            )
        );

        const trueNull = muTrue === 94;

        output.textContent =
            "Null distribution: N(0,1)\n\n" +

            `True mean = ${muTrue} mph\n` +

            `SE = 4/√${n} = ${format(result.se)}\n\n` +

            `δ = (${muTrue}−94)/${format(result.se, 5)}\n` +

            `δ = ${format(result.delta)}\n\n` +

            `True distribution: N(${format(result.delta)},1)\n\n` +

            (
                trueNull

                    ? "The selected mean equals the null value. Both distributions overlap. The rejection probability is α, not power against a false null."

                    : `Type II error β = ${percent(result.beta)}\n` +

                      `Power = ${percent(result.power)}\n\n` +

                      "The null distribution stays centered at zero. The actual distribution shifts toward the true parameter. The amber area represents failure to reject a false H₀. The green areas represent correct rejection."
            ) +

            "\n\nSketching instructions:\n" +

            "1. Draw and label the null curve centered at zero.\n" +

            "2. Draw the actual curve centered at δ.\n" +

            "3. Mark the null-based critical values ±1.96.\n" +

            "4. Shade the actual distribution outside those boundaries as power.\n" +

            "5. Shade the actual distribution between those boundaries as β.";
    }
);


/* ==================================================
   6. UNIT CONTENT
================================================== */

const unit05 = {

    id: "sampling-statistical-inference",

    number: "05",

    title: "Sampling & Foundations of Statistical Inference",

    description:
        "Understand sampling variability, estimate population parameters, " +
        "construct confidence intervals, evaluate hypotheses, " +
        "and master the theory behind statistical decisions.",

    video: {

        title: "Unit 05 — Sampling and Foundations of Statistical Inference",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/08de8d9e-86d0-4085-9f93-dddc6906da4e"

    },

    topics: [

        /* ==========================================
           5.1 — SAMPLING DISTRIBUTIONS
        ========================================== */

        {
            id: "u05-sampling-distributions",

            number: "5.1",

            title: "Sampling Distributions",

            icon: "x̄",

            theme: "Baseball Pitching",

            explanation: `
Statistical inference uses sample data to learn about a population.

There are three different distributions to distinguish.

A population distribution describes individual values across the population.

A sample distribution describes the individual values observed in one sample.

A sampling distribution describes the values of a statistic across repeated samples of the same size, collected using the same sampling procedure.

For example, the sampling distribution of the sample mean contains many possible sample means rather than individual observations.

Under independent random sampling, the sampling distribution of the sample mean is centered at the population mean.

Its standard deviation is called the standard error.

A sampling distribution can be studied theoretically or approximated using repeated simulations.
            `.trim(),

            example: `
Suppose the population of baseball pitch velocities has mean 90 mph and SD 6 mph.

Collect a random sample of nine pitches.

Calculate its mean.

Repeat this process many times.

Each sample produces a different mean.

The distribution of those means is the sampling distribution of x̄.

Its theoretical center is 90 mph.

Its standard error is:

6/√9 = 2 mph.

Individual pitches vary more than averages of nine independent pitches.
            `.trim(),

            remember:
                "A sampling distribution contains statistics from repeated samples, not individual observations.",

            activity: samplingActivity,

            questions: [

                mc(
                    "A researcher repeatedly selects 25 baseball pitches and calculates the mean velocity of each sample. What distribution is formed by those means?",
                    [
                        "Population distribution",
                        "Sampling distribution of the mean",
                        "Distribution of individual pitches"
                    ],
                    1,
                    "A sampling distribution describes a statistic across repeated samples of the same size."
                ),

                numeric(
                    "A population has mean 90 mph. Under independent random sampling, what is the expected sample mean?",
                    90,
                    "The sample mean is unbiased for the population mean: E(x̄)=μ=90."
                ),

                tf(
                    "A sampling distribution of the mean is simply the histogram of observations from one sample.",
                    false,
                    "A sample histogram contains individual observations. A sampling distribution contains statistics calculated from repeated samples."
                )
            ],

            cheatSheet: {

                summary:
                    "Sampling distributions describe how statistics vary across repeated samples.",

                keyPoints: [
                    "Population distribution: All individual values.",
                    "Sample distribution: Individual values from one sample.",
                    "Sampling distribution: Statistics from repeated samples.",
                    "The sample mean is centered at μ under representative independent sampling.",
                    "The spread of the sampling distribution is the standard error."
                ],

                formulas: [

                    formula(
                        "Expected Sample Mean",

                        "E(X̄) = μ",

                        "Find the center of the sampling distribution of the sample mean.",

                        [
                            ["X̄", "Random sample mean"],
                            ["E(X̄)", "Expected value across repeated samples"],
                            ["μ", "Population mean"]
                        ],

                        "The population mean pitch velocity is 90 mph.",

                        [
                            "μ = 90 mph",
                            "E(X̄) = μ",
                            "E(X̄) = 90 mph"
                        ],

                        "The sampling distribution of the sample mean is centered at 90 mph."
                    )
                ],

                commonMistake:
                    "Do not confuse the distribution of individual data with the distribution of sample statistics."
            }
        },


        /* ==========================================
           5.2 — POINT ESTIMATES
        ========================================== */

        {
            id: "u05-point-estimates",

            number: "5.2",

            title: "Point Estimates & Sampling Variability",

            icon: "θ̂",

            theme: "UW Greek Life Surveys",

            explanation: `
A parameter is a numerical characteristic of a population.

A statistic is calculated from sample data.

A point estimate is a single numerical estimate of a population parameter.

The sample mean x̄ estimates the population mean μ.

The sample proportion p̂ estimates the population proportion p.

An estimator is the rule used to produce an estimate.

An unbiased estimator has an expected value equal to the target parameter.

Unbiasedness does not mean every estimate is exactly correct.

Sampling variability occurs because different samples produce different estimates.

Precision describes how closely repeated estimates cluster together.

Increasing sample size generally improves precision, but does not automatically eliminate systematic sampling bias.
            `.trim(),

            example: `
Suppose 60% of a hypothetical fraternity population attends exchanges.

The population parameter is:

p = .60.

A random sample contains 40 members, of whom 26 attend exchanges.

The point estimate is:

p̂ = 26/40

= .65.

The estimation error is:

p̂ − p = .65 − .60

= .05.

The sample overestimates the population proportion by five percentage points.

An unbiased estimator can still produce this type of error in an individual sample.
            `.trim(),

            remember:
                "Unbiased means correct on average. Precision describes variability, not systematic error.",

            activity: pointEstimateActivity,

            questions: [

                numeric(
                    "In a fictional survey, 36 of 60 members attended an exchange. Find the sample proportion.",
                    .60,
                    "p̂=x/n=36/60=.60."
                ),

                mc(
                    "An estimator is unbiased. What does this mean?",
                    [
                        "Every estimate equals the parameter",
                        "The expected value of the estimator equals the parameter",
                        "The estimator has zero standard error"
                    ],
                    1,
                    "Unbiasedness describes the average behavior of an estimator across repeated samples."
                ),

                tf(
                    "Increasing the size of a systematically biased convenience sample automatically eliminates the sampling bias.",
                    false,
                    "A larger sample may reduce random variability but does not necessarily correct the underlying selection bias."
                )
            ],

            cheatSheet: {

                summary:
                    "Point estimates use sample statistics to approximate population parameters.",

                keyPoints: [
                    "x̄ estimates μ.",
                    "p̂ estimates p.",
                    "Unbiasedness: Correct in expectation.",
                    "Precision: Small sampling variability.",
                    "Large samples do not automatically eliminate bias."
                ],

                formulas: [

                    formula(
                        "Sample Proportion",

                        "p̂ = x/n",

                        "Estimate a population proportion using observed binary outcomes.",

                        [
                            ["p̂", "Sample proportion"],
                            ["x", "Number of observed successes"],
                            ["n", "Sample size"]
                        ],

                        "26 of 40 surveyed members attended an exchange.",

                        [
                            "x = 26",
                            "n = 40",
                            "p̂ = 26/40",
                            "= .65"
                        ],

                        "The observed attendance proportion is 65%."
                    ),

                    formula(
                        "Estimation Error",

                        "Error = θ̂ − θ",

                        "Measure the difference between an estimate and a known parameter in a simulation or theoretical example.",

                        [
                            ["θ̂", "Estimated parameter"],
                            ["θ", "True population parameter"]
                        ],

                        "A sample proportion is .65 and the true proportion is .60.",

                        [
                            "θ̂ = .65",
                            "θ = .60",
                            "Error = .65 − .60",
                            "= .05"
                        ],

                        "The estimate exceeds the true proportion by five percentage points."
                    ),

                    formula(
                        "Unbiased Estimation",

                        "E(θ̂) = θ",

                        "Express the theoretical definition of an unbiased estimator.",

                        [
                            ["E(θ̂)", "Mean of the estimator across repeated samples"],
                            ["θ", "True parameter"]
                        ],

                        "Independent Bernoulli observations have success probability .60.",

                        [
                            "θ = p = .60",
                            "θ̂ = p̂",
                            "E(p̂) = p = .60"
                        ],

                        "The sample proportion is unbiased for the population proportion."
                    )
                ],

                commonMistake:
                    "A single inaccurate estimate does not prove that its estimator is biased."
            }
        },


        /* ==========================================
           5.3 — STANDARD ERROR
        ========================================== */

        {
            id: "u05-standard-error",

            number: "5.3",

            title: "Standard Error",

            icon: "SE",

            theme: "Basketball Analytics",

            explanation: `
Standard deviation describes variability among individual observations.

Standard error describes variability among estimates across repeated samples.

For an independent random sample, the standard error of the sample mean is:

SE(X̄) = σ/√n.

When population standard deviation σ is unknown, estimate it using sample standard deviation s:

Estimated SE = s/√n.

For an independent sample of binary observations:

SE(p̂) = √[p(1−p)/n].

In practice, the population proportion p is often unknown.

For an ordinary proportion confidence interval, it is commonly estimated using p̂.

For a conventional one-proportion hypothesis test, calculate the null standard error using p₀ instead.

Larger samples reduce standard error at the square-root rate.

These formulas assume independent sampling or a suitable approximation. Sampling a substantial fraction of a finite population without replacement may require a correction.
            `.trim(),

            example: `
A basketball population has standard deviation 10 points.

For a sample of 25 players:

SE = 10/√25

= 10/5

= 2 points.

For a sample of 100 players:

SE = 10/√100

= 10/10

= 1 point.

Quadrupling the sample size halves the standard error.

The population standard deviation remains 10 points.
            `.trim(),

            remember:
                "SD measures individual variability. SE measures variability of an estimator.",

            activity: standardErrorActivity,

            questions: [

                numeric(
                    "A population has SD 12 points. An independent random sample contains 36 observations. Calculate the standard error of the sample mean.",
                    2,
                    "SE=σ/√n=12/√36=12/6=2."
                ),

                mc(
                    "If sample size increases from 25 to 100 while population SD stays fixed, what happens to standard error?",
                    [
                        "It becomes four times larger",
                        "It is reduced by half",
                        "It is reduced to one quarter",
                        "It stays unchanged"
                    ],
                    1,
                    "Standard error scales with 1/√n. Increasing n by a factor of four reduces SE by a factor of two."
                ),

                numeric(
                    "A binary population has p=.50. An independent sample contains 100 observations. Find SE(p̂).",
                    .05,
                    "SE=√[.50(.50)/100]=√.0025=.05.",
                    .001
                )
            ],

            cheatSheet: {

                summary:
                    "Standard error is the standard deviation of a sampling distribution.",

                keyPoints: [
                    "SD and SE measure different kinds of variability.",
                    "SE decreases as sample size increases.",
                    "Four times the sample size gives half the SE.",
                    "Use σ when known and s when estimating the mean's SE.",
                    "Use the appropriate proportion in a proportion SE formula."
                ],

                formulas: [

                    formula(
                        "Standard Error of the Mean",

                        "SE(X̄) = σ/√n",

                        "Calculate the sampling variability of a mean when population SD is known.",

                        [
                            ["SE(X̄)", "Standard error of sample mean"],
                            ["σ", "Population standard deviation"],
                            ["n", "Sample size"]
                        ],

                        "Basketball points have population SD 10 and n=25.",

                        [
                            "σ = 10",
                            "n = 25",
                            "SE = 10/√25",
                            "= 10/5",
                            "= 2 points"
                        ],

                        "The sampling distribution of the mean has SD 2 points."
                    ),

                    formula(
                        "Estimated Standard Error",

                        "Estimated SE(X̄) = s/√n",

                        "Estimate the mean's standard error when population SD is unknown.",

                        [
                            ["s", "Sample standard deviation"],
                            ["n", "Sample size"]
                        ],

                        "A sample of 36 observations has SD 12.",

                        [
                            "s = 12",
                            "n = 36",
                            "Estimated SE = 12/√36",
                            "= 2"
                        ],

                        "The estimated standard error is 2 measurement units."
                    ),

                    formula(
                        "Standard Error of a Proportion",

                        "SE(p̂) = √[p(1−p)/n]",

                        "Calculate the standard error of a sample proportion under independent Bernoulli sampling.",

                        [
                            ["p̂", "Sample proportion"],
                            ["p", "Population success probability"],
                            ["1−p", "Failure probability"],
                            ["n", "Sample size"]
                        ],

                        "The true attendance proportion is .60 and n=100.",

                        [
                            "p = .60",
                            "1−p = .40",
                            "n = 100",
                            "SE = √[.60(.40)/100]",
                            "= √.0024",
                            "≈ .0490"
                        ],

                        "The sampling distribution has standard deviation about 4.9 percentage points."
                    )
                ],

                commonMistake:
                    "Do not use n in place of √n when calculating the standard error of a mean."
            }
        },


        /* ==========================================
           5.4 — LLN AND CLT
        ========================================== */

        {
            id: "u05-lln-clt",

            number: "5.4",

            title: "Law of Large Numbers & CLT",

            icon: "N",

            theme: "Warhammer Dice",

            explanation: `
The Law of Large Numbers and Central Limit Theorem describe different aspects of repeated sampling.

The Law of Large Numbers states that, under appropriate conditions, a sample average approaches the population expected value as the sample size increases.

It concerns convergence toward the population mean.

The Central Limit Theorem states that the standardized sampling distribution of the sample mean approaches a standard normal distribution as sample size increases, under independent identically distributed sampling with finite nonzero variance.

It concerns the shape of a sampling distribution.

If individual observations are normally distributed, their independent sample mean is normally distributed for any sample size.

If the population is nonnormal, the normal approximation usually improves as n increases.

There is no universal sample size that guarantees a good normal approximation.

Strong skewness and heavy tails may require larger samples.

For sample proportions, the normal approximation requires sufficiently many expected successes and failures.

Neither theorem says that the underlying population becomes normal.
            `.trim(),

            example: `
A fair six-sided Warhammer die has mean:

μ = 3.5.

Its population distribution is discrete and uniform.

An average of one roll is not normally distributed.

Averages of 30 independent rolls have a sampling distribution that is approximately normal.

As the sample size increases, the distribution of the sample mean becomes more concentrated around 3.5.

LLN explains convergence toward 3.5.

CLT explains the approximately normal shape of standardized sample means.
            `.trim(),

            remember:
                "LLN explains convergence. CLT explains distribution shape.",

            activity: cltActivity,

            questions: [

                mc(
                    "Which result explains why averages of many independent dice rolls have an approximately normal sampling distribution?",
                    [
                        "Law of Large Numbers",
                        "Central Limit Theorem",
                        "Complement rule"
                    ],
                    1,
                    "The CLT describes the limiting shape of the standardized sample mean."
                ),

                tf(
                    "Increasing sample size makes a strongly skewed underlying population become normally distributed.",
                    false,
                    "The underlying population does not change. The CLT concerns the distribution of sample means."
                ),

                mc(
                    "If the original population is normally distributed and observations are independent, when is the sample mean normally distributed?",
                    [
                        "Only when n is at least 30",
                        "For any positive sample size",
                        "Only when the population mean is zero"
                    ],
                    1,
                    "Independent normal observations have a normally distributed sample mean for any sample size."
                )
            ],

            cheatSheet: {

                summary:
                    "LLN concerns convergence toward the mean; CLT concerns the shape of sampling distributions.",

                keyPoints: [
                    "LLN: Sample averages approach the population mean.",
                    "CLT: Standardized sample means approach normality.",
                    "Independence and finite variance matter.",
                    "Normal populations give normal sample means.",
                    "There is no universal n=30 guarantee.",
                    "Strong skewness may require larger samples."
                ],

                formulas: [

                    formula(
                        "Sampling Distribution of the Mean",

                        "X̄ ≈ N(μ, σ²/n)",

                        "Approximate the sample mean distribution when CLT conditions and sample size are adequate. The result is exact for independent normal observations.",

                        [
                            ["X̄", "Random sample mean"],
                            ["μ", "Population mean"],
                            ["σ²", "Population variance"],
                            ["n", "Sample size"],
                            ["N", "Normal distribution using mean-variance notation"]
                        ],

                        "A population has μ=30, σ=10, and an adequate independent sample size of 100.",

                        [
                            "μ = 30",
                            "σ² = 100",
                            "n = 100",
                            "Var(X̄) = 100/100 = 1",
                            "X̄ ≈ N(30,1)"
                        ],

                        "The sample mean has an approximately normal distribution centered at 30 with standard deviation 1."
                    )
                ],

                commonMistake:
                    "CLT does not make individual observations normally distributed."
            }
        },


        /* ==========================================
           5.5 — CONFIDENCE INTERVALS
        ========================================== */

        {
            id: "u05-confidence-intervals",

            number: "5.5",

            title: "Confidence Intervals",

            icon: "CI",

            theme: "Baseball Analytics",

            explanation: `
A confidence interval uses sample data to estimate a population parameter while expressing statistical uncertainty.

Many familiar confidence intervals have the form:

Point estimate ± critical value × standard error.

The margin of error is the critical value multiplied by the standard error.

The confidence level describes the long-run coverage of the interval construction procedure.

For a valid 95% confidence interval procedure, approximately 95% of intervals from repeated samples contain the true parameter.

After observing the data, a particular calculated interval is fixed.

The population parameter is also fixed in frequentist inference.

The realized interval either contains that parameter or does not.

A conventional frequentist interpretation does not assign a 95% probability to that fixed parameter lying inside the realized interval.

Higher confidence levels generally produce wider intervals.

Larger sample sizes generally produce narrower intervals.

Confidence intervals do not automatically account for systematic sampling bias.
            `.trim(),

            example: `
A random sample of 25 independent normal pitch velocities gives:

x̄ = 92 mph.

Known population SD = 6 mph.

For a 95% z confidence interval:

z* ≈ 1.96.

Standard error:

SE = 6/√25

= 1.2 mph.

Margin of error:

ME = 1.96(1.2)

= 2.352 mph.

Confidence interval:

92 ± 2.352

= (89.648, 94.352).

We are 95% confident that the population mean pitch velocity lies between approximately 89.65 and 94.35 mph.

The 95% refers to the long-run performance of the procedure.
            `.trim(),

            remember:
                "Confidence belongs to the procedure. The realized interval either contains the fixed parameter or it does not.",

            activity: confidenceActivity,

            questions: [

                mc(
                    "Which statement correctly interprets a frequentist 95% confidence interval?",
                    [
                        "95% of individual observations lie inside the interval",
                        "There is a 95% probability that the fixed parameter lies in this particular realized interval",
                        "Approximately 95% of intervals from repeated use of the valid procedure contain the true parameter"
                    ],
                    2,
                    "The confidence level describes long-run coverage across repeated samples."
                ),

                numeric(
                    "A confidence interval has point estimate 50, critical value 2, and standard error 3. Calculate the upper endpoint.",
                    56,
                    "Margin of error=2(3)=6. Upper endpoint=50+6=56."
                ),

                tf(
                    "Holding the estimate and standard error fixed, increasing the confidence level from 95% to 99% makes the usual two-sided confidence interval narrower.",
                    false,
                    "A higher confidence level requires a larger critical value, which increases the margin of error."
                )
            ],

            cheatSheet: {

                summary:
                    "Confidence intervals estimate population parameters with a quantified long-run coverage level.",

                keyPoints: [
                    "Estimate ± margin of error.",
                    "Margin of error = critical value × SE.",
                    "Confidence describes long-run coverage.",
                    "Higher confidence gives wider intervals.",
                    "Larger samples generally improve precision.",
                    "A realized frequentist interval either contains the parameter or does not."
                ],

                formulas: [

                    formula(
                        "General Confidence Interval",

                        "CI = estimate ± c* × SE",

                        "Construct a symmetric confidence interval when the chosen inferential procedure supports this form.",

                        [
                            ["CI", "Confidence interval"],
                            ["estimate", "Observed point estimate"],
                            ["c*", "Appropriate critical value"],
                            ["SE", "Standard error"]
                        ],

                        "Estimate the mean pitch velocity using x̄=92, known σ=6 and n=25.",

                        [
                            "Estimate = 92 mph",
                            "SE = 6/√25 = 1.2 mph",
                            "95% critical value = 1.96",
                            "CI = 92 ± 1.96(1.2)",
                            "= 92 ± 2.352",
                            "= (89.648,94.352)"
                        ],

                        "We are 95% confident that the population mean lies between approximately 89.65 and 94.35 mph."
                    ),

                    formula(
                        "Margin of Error",

                        "ME = c* × SE",

                        "Find the distance from the estimate to either endpoint of a symmetric confidence interval.",

                        [
                            ["ME", "Margin of error"],
                            ["c*", "Critical value"],
                            ["SE", "Standard error"]
                        ],

                        "A 95% z interval has standard error 1.2 mph.",

                        [
                            "c* = 1.96",
                            "SE = 1.2",
                            "ME = 1.96(1.2)",
                            "= 2.352 mph"
                        ],

                        "Each endpoint is 2.352 mph away from the point estimate."
                    ),

                    formula(
                        "Total Interval Width",

                        "Width = 2 × ME",

                        "Calculate the total width of a symmetric confidence interval.",

                        [
                            ["Width", "Upper endpoint minus lower endpoint"],
                            ["ME", "Margin of error"]
                        ],

                        "The margin of error is 2.352 mph.",

                        [
                            "ME = 2.352",
                            "Width = 2(2.352)",
                            "= 4.704 mph"
                        ],

                        "The confidence interval spans 4.704 mph."
                    )
                ],

                commonMistake:
                    "Do not interpret a confidence interval for a population mean as a range containing 95% of individual observations."
            }
        },


        /* ==========================================
           5.6 — CRITICAL VALUES AND t
        ========================================== */

        {
            id: "u05-critical-values",

            number: "5.6",

            title: "Critical Values & t-Distribution",

            icon: "t*",

            theme: "Football Statistics",

            explanation: `
A critical value defines a boundary of a central probability region or rejection region in a reference distribution.

For a two-sided normal confidence interval:

90% uses z* ≈ 1.645.

95% uses z* ≈ 1.960.

99% uses z* ≈ 2.576.

For inference about a mean, population standard deviation is usually unknown.

Replacing σ with sample standard deviation s introduces additional uncertainty.

Student's t-distribution accounts for this uncertainty in the standard one-sample normal model.

The t-distribution is symmetric around zero and has heavier tails than the standard normal distribution.

For a one-sample t procedure:

df = n−1.

Degrees of freedom control the shape of the t-distribution.

With more degrees of freedom, the t-distribution approaches the normal distribution.

A t procedure still requires suitable assumptions about independence and the population or sample distribution.
            `.trim(),

            example: `
A random sample of 25 independent football performances gives:

x̄ = 250 yards.

Sample SD:

s = 40 yards.

Population SD is unknown.

Estimated SE:

s/√n = 40/√25

= 8 yards.

Degrees of freedom:

df = 25−1

= 24.

The 95% t critical value is approximately 2.064.

Confidence interval:

250 ± 2.064(8)

= 250 ± 16.512

≈ (233.49,266.51).

The t interval uses a larger critical value than the corresponding z interval.
            `.trim(),

            remember:
                "For a one-sample mean with unknown population SD, use the t framework under appropriate conditions.",

            activity: criticalValueActivity,

            questions: [

                numeric(
                    "A one-sample t procedure uses 18 independent observations. Find its degrees of freedom.",
                    17,
                    "For a one-sample t procedure, df=n−1=18−1=17."
                ),

                mc(
                    "How does a t-distribution with four degrees of freedom compare with the standard normal distribution?",
                    [
                        "It has heavier tails",
                        "It is strongly right-skewed",
                        "It has no tail probability",
                        "It is centered at four"
                    ],
                    0,
                    "The t-distribution is symmetric around zero and has heavier tails, especially at low degrees of freedom."
                ),

                tf(
                    "As the degrees of freedom increase, the t-distribution approaches the standard normal distribution.",
                    true,
                    "The difference between the t and standard normal distributions decreases as degrees of freedom increase."
                )
            ],

            cheatSheet: {

                summary:
                    "Critical values determine probability boundaries; the t-distribution accounts for estimated population variability in mean inference.",

                keyPoints: [
                    "90% z critical value ≈ 1.645.",
                    "95% z critical value ≈ 1.960.",
                    "99% z critical value ≈ 2.576.",
                    "t has heavier tails than normal.",
                    "One-sample degrees of freedom = n−1.",
                    "Unknown σ generally leads to a t procedure for means.",
                    "R functions: qnorm() and qt()."
                ],

                formulas: [

                    formula(
                        "One-Sample Degrees of Freedom",

                        "df = n−1",

                        "Determine degrees of freedom for a one-sample t procedure.",

                        [
                            ["df", "Degrees of freedom"],
                            ["n", "Sample size"]
                        ],

                        "A sample contains 25 football performances.",

                        [
                            "n = 25",
                            "df = 25−1",
                            "= 24"
                        ],

                        "Use the t-distribution with 24 degrees of freedom."
                    ),

                    formula(
                        "One-Sample t Confidence Interval",

                        "CI = x̄ ± t* × s/√n",

                        "Estimate a population mean when σ is unknown and the one-sample t conditions hold.",

                        [
                            ["x̄", "Observed sample mean"],
                            ["t*", "t critical value using appropriate df"],
                            ["s", "Sample SD"],
                            ["n", "Sample size"]
                        ],

                        "Football passing yards have x̄=250, s=40 and n=25.",

                        [
                            "df = 24",
                            "t* ≈ 2.064",
                            "SE = 40/√25 = 8",
                            "CI = 250 ± 2.064(8)",
                            "≈ (233.49,266.51)"
                        ],

                        "We are 95% confident that the population mean is between approximately 233.49 and 266.51 yards."
                    )
                ],

                example:
                    "R critical values:\n" +

                    "qnorm(.975) gives the 95% z critical value.\n" +

                    "qt(.975, df=24) gives the 95% t critical value.",

                commonMistake:
                    "Do not assume that a t critical value is always 1.96. It depends on degrees of freedom and confidence level."
            }
        },


        /* ==========================================
           5.7 — HYPOTHESES
        ========================================== */

        {
            id: "u05-hypotheses",

            number: "5.7",

            title: "Null & Alternative Hypotheses",

            icon: "H₀",

            theme: "Sports Research",

            explanation: `
A statistical hypothesis is a statement about a population parameter or statistical model.

The null hypothesis H₀ commonly represents a specified reference value, no difference, or no association.

The alternative hypothesis Hₐ represents the direction or type of departure being investigated.

In standard introductory point-null tests, H₀ contains equality.

The alternative may be two-sided:

Hₐ: μ ≠ μ₀.

Or right-sided:

Hₐ: μ > μ₀.

Or left-sided:

Hₐ: μ < μ₀.

Hypotheses must describe population parameters rather than sample statistics.

Select the alternative hypothesis before examining the data.

For a one-sided claim, the full null may include all values on the opposite side, with testing calibrated at the equality boundary.

The usual introductory test notation displays that boundary as equality.
            `.trim(),

            example: `
A researcher asks whether a new pitching program changes population mean fastball velocity from 94 mph.

Define:

μ = population mean velocity after the program.

H₀: μ = 94.

Hₐ: μ ≠ 94.

This is a two-sided test.

If the research question specifically asks whether velocity increases, use:

H₀: μ = 94.

Hₐ: μ > 94.

Do not write the hypotheses using x̄.

The sample mean is observed data used to evaluate hypotheses about μ.
            `.trim(),

            remember:
                "Hypotheses describe population parameters. Choose the direction before seeing the results.",

            activity: hypothesisActivity,

            questions: [

                mc(
                    "A researcher wants to determine whether population mean pitch velocity exceeds 94 mph. Which alternative hypothesis is correct?",
                    [
                        "Hₐ: x̄ > 94",
                        "Hₐ: μ > 94",
                        "Hₐ: μ = 94"
                    ],
                    1,
                    "The alternative must use the population mean μ and the direction specified by the research question."
                ),

                tf(
                    "An ordinary two-sided hypothesis test should use an alternative hypothesis containing equality.",
                    false,
                    "The two-sided alternative uses inequality, such as μ≠μ₀. Equality belongs in the point null."
                ),

                mc(
                    "A researcher asks whether two population attendance proportions differ. Which null hypothesis is appropriate?",
                    [
                        "H₀: p₁−p₂=0",
                        "H₀: p̂₁−p̂₂≠0",
                        "H₀: p₁−p₂>0"
                    ],
                    0,
                    "The null represents no population difference, so p₁−p₂=0."
                )
            ],

            cheatSheet: {

                summary:
                    "Hypotheses express competing statements about a population parameter.",

                keyPoints: [
                    "H₀: Null hypothesis.",
                    "Hₐ: Alternative hypothesis.",
                    "Two-sided alternative: ≠.",
                    "Right-sided alternative: >.",
                    "Left-sided alternative: <.",
                    "Use population parameters rather than sample statistics.",
                    "Choose the alternative before inspecting results."
                ],

                example:
                    "Two-sided mean test:\n" +

                    "H₀: μ = 94\n" +

                    "Hₐ: μ ≠ 94\n\n" +

                    "Two-proportion comparison:\n" +

                    "H₀: p₁−p₂ = 0\n" +

                    "Hₐ: p₁−p₂ ≠ 0",

                commonMistake:
                    "Do not replace μ with x̄ or p with p̂ in population hypotheses."
            }
        },


        /* ==========================================
           5.8 — TEST STATISTICS
        ========================================== */

        {
            id: "u05-test-statistics",

            number: "5.8",

            title: "Test Statistics",

            icon: "z",

            theme: "Baseball Pitch Velocity",

            explanation: `
A test statistic summarizes evidence from observed data relative to a null hypothesis.

Many introductory test statistics have the form:

(Observed estimate − hypothesized value) / null-model standard error.

The numerator measures the difference between the observed estimate and the null value.

The denominator measures the relevant sampling variability.

The resulting statistic expresses standardized distance from the hypothesized parameter.

For a one-sample z-test with known population standard deviation:

z = (x̄−μ₀)/(σ/√n).

For a one-sample t-test with unknown population standard deviation:

t = (x̄−μ₀)/(s/√n).

A large absolute test statistic can indicate evidence against a two-sided null hypothesis.

For a one-sided test, the relevant direction matters.

Not all test statistics have this standardized-difference form. Chi-square and F statistics are important later examples.
            `.trim(),

            example: `
Test H₀: μ = 94 mph.

Observed sample mean:

x̄ = 95 mph.

Known population SD:

σ = 4 mph.

Sample size:

n = 64.

Calculate the standard error:

SE = 4/√64

= .5 mph.

Calculate the z statistic:

z = (95−94)/.5

= 2.

The observed mean is two null-model standard errors above the hypothesized mean.
            `.trim(),

            remember:
                "A standardized test statistic compares the observed difference with the sampling variability expected under the null model.",

            activity: testStatisticActivity,

            questions: [

                numeric(
                    "Test H₀: μ=94 with x̄=95, σ=4 and n=64. Calculate z.",
                    2,
                    "SE=4/√64=.5. Therefore z=(95−94)/.5=2."
                ),

                numeric(
                    "A one-sample t-test has x̄=48, μ₀=50, s=10 and n=25. Calculate t.",
                    -1,
                    "Estimated SE=10/√25=2. Then t=(48−50)/2=−1."
                ),

                mc(
                    "What does a standardized z test statistic of −2 mean?",
                    [
                        "The sample mean is two original measurement units below the null value",
                        "The estimate is two null-model standard errors below the hypothesized value",
                        "The probability that H₀ is true is 2%"
                    ],
                    1,
                    "A standardized statistic measures distance in standard error units, not original units or null-hypothesis probability."
                )
            ],

            cheatSheet: {

                summary:
                    "Standardized test statistics compare observed evidence with a null reference model.",

                keyPoints: [
                    "Numerator: Estimate minus null value.",
                    "Denominator: Relevant standard error.",
                    "Sign indicates direction.",
                    "Magnitude indicates standardized distance.",
                    "Different tests use different reference distributions."
                ],

                formulas: [

                    formula(
                        "One-Sample Z Test Statistic",

                        "z = (x̄−μ₀)/(σ/√n)",

                        "Test a population mean with known σ under appropriate sampling and distribution assumptions.",

                        [
                            ["z", "Observed z test statistic"],
                            ["x̄", "Observed sample mean"],
                            ["μ₀", "Hypothesized population mean"],
                            ["σ", "Population SD"],
                            ["n", "Sample size"]
                        ],

                        "Test μ₀=94 with x̄=95, σ=4 and n=64.",

                        [
                            "SE = 4/√64 = .5",
                            "Numerator = 95−94 = 1",
                            "z = 1/.5",
                            "= 2"
                        ],

                        "The sample mean is two standard errors above the hypothesized value."
                    ),

                    formula(
                        "One-Sample t Test Statistic",

                        "t = (x̄−μ₀)/(s/√n)",

                        "Test a population mean when σ is unknown and the one-sample t conditions hold.",

                        [
                            ["t", "Observed t statistic"],
                            ["x̄", "Sample mean"],
                            ["μ₀", "Hypothesized mean"],
                            ["s", "Sample SD"],
                            ["n", "Sample size"]
                        ],

                        "Test μ₀=50 using x̄=48, s=10 and n=25.",

                        [
                            "Estimated SE = 10/√25 = 2",
                            "t = (48−50)/2",
                            "= −2/2",
                            "= −1",
                            "df = 24"
                        ],

                        "The observed mean is one estimated standard error below the null value."
                    )
                ],

                commonMistake:
                    "Use the standard error of the estimator, not the standard deviation of individual observations, in the denominator."
            }
        },


        /* ==========================================
           5.9 — P-VALUES
        ========================================== */

        {
            id: "u05-p-values",

            number: "5.9",

            title: "P-Values",

            icon: "p",

            theme: "Baseball Analytics",

            explanation: `
A p-value measures the probability of obtaining a test statistic at least as extreme as the observed statistic, in the direction specified by the alternative hypothesis, assuming the null hypothesis and relevant statistical assumptions are true.

A p-value is calculated using the null reference distribution.

A smaller p-value indicates that the observed statistic is more unusual under that null model.

For a right-sided normal test:

p = P(Z ≥ z observed).

For a left-sided normal test:

p = P(Z ≤ z observed).

For a two-sided normal test:

p = 2P(Z ≥ |z observed|).

The two-sided formula applies because the standard normal distribution is symmetric.

A p-value is not the probability that the null hypothesis is true.

It is not the probability that the results occurred by chance alone.

It does not measure the effect size or the practical importance of the result.
            `.trim(),

            example: `
Suppose the observed test statistic is z = 2.

The alternative is two-sided.

Under H₀:

Z follows a standard normal distribution.

Right-tail probability:

P(Z ≥ 2) ≈ .02275.

Two-sided p-value:

p = 2(.02275)

≈ .0455.

If H₀ and the model assumptions are true, approximately 4.55% of test statistics would have absolute values at least as large as 2.
            `.trim(),

            remember:
                "A p-value is conditional on the null hypothesis. It is not a probability assigned to the hypothesis itself.",

            activity: pValueActivity,

            questions: [

                mc(
                    "Which statement correctly describes a p-value?",
                    [
                        "The probability that H₀ is true",
                        "The probability of obtaining results at least as extreme as observed under H₀ and the model assumptions",
                        "The probability that the alternative hypothesis is true"
                    ],
                    1,
                    "The p-value is a probability about possible data or test statistics under the null model."
                ),

                numeric(
                    "For an observed z of 2, the right-tail probability is .02275. Calculate the two-sided p-value.",
                    .0455,
                    "For a symmetric two-sided z-test, double the corresponding one-tail probability: 2(.02275)=.0455.",
                    .001
                ),

                tf(
                    "The p-value for a given test is automatically the same for one-sided and two-sided alternatives.",
                    false,
                    "The alternative hypothesis determines which outcomes count as at least as extreme."
                )
            ],

            cheatSheet: {

                summary:
                    "P-values quantify how extreme observed evidence is under the null model.",

                keyPoints: [
                    "Calculate the probability under H₀.",
                    "Right-sided: Upper tail.",
                    "Left-sided: Lower tail.",
                    "Two-sided symmetric z-test: Both tails.",
                    "Small p-values indicate stronger evidence against H₀.",
                    "A p-value is not P(H₀ is true)."
                ],

                formulas: [

                    formula(
                        "Right-Sided Normal P-Value",

                        "p = 1−Φ(z)",

                        "Calculate a right-sided p-value using the standard normal null distribution.",

                        [
                            ["p", "P-value"],
                            ["z", "Observed test statistic"],
                            ["Φ(z)", "Standard normal cumulative probability"]
                        ],

                        "Observed z=2 with a right-sided alternative.",

                        [
                            "z = 2",
                            "Φ(2) ≈ .97725",
                            "p = 1−.97725",
                            "≈ .02275"
                        ],

                        "Approximately 2.275% of null statistics are at least this large."
                    ),

                    formula(
                        "Left-Sided Normal P-Value",

                        "p = Φ(z)",

                        "Calculate a left-sided p-value using the standard normal null distribution.",

                        [
                            ["p", "P-value"],
                            ["z", "Observed statistic"],
                            ["Φ", "Standard normal CDF"]
                        ],

                        "Observed z=−2 with a left-sided alternative.",

                        [
                            "z = −2",
                            "p = Φ(−2)",
                            "≈ .02275"
                        ],

                        "Approximately 2.275% of null statistics are this small or smaller."
                    ),

                    formula(
                        "Two-Sided Normal P-Value",

                        "p = 2Φ(−|z|)",

                        "Calculate a two-sided p-value for a symmetric standard normal null distribution.",

                        [
                            ["p", "P-value"],
                            ["|z|", "Absolute observed statistic"],
                            ["Φ", "Standard normal CDF"]
                        ],

                        "Observed z=2 with a two-sided alternative.",

                        [
                            "|z| = 2",
                            "Φ(−2) ≈ .02275",
                            "p = 2(.02275)",
                            "≈ .0455"
                        ],

                        "Approximately 4.55% of null statistics are at least this far from zero."
                    ),

                    formula(
                        "Two-Sided t P-Value",

                        "p = 2P(Tdf ≥ |t|)",

                        "Calculate a two-sided p-value using the appropriate symmetric t reference distribution.",

                        [
                            ["p", "P-value"],
                            ["Tdf", "t random variable with specified df"],
                            ["t", "Observed t statistic"],
                            ["df", "Degrees of freedom"]
                        ],

                        "Observed t=2 with df=24.",

                        [
                            "|t| = 2",
                            "df = 24",
                            "P(T24 ≥ 2) ≈ .02847",
                            "p ≈ 2(.02847)",
                            "≈ .05694"
                        ],

                        "Approximately 5.69% of null t statistics are at least this far from zero."
                    )
                ],

                example:
                    "R examples:\n\n" +

                    "2 * pnorm(-abs(2))\n" +
                    "Two-sided normal p-value.\n\n" +

                    "2 * pt(-abs(2), df=24)\n" +
                    "Two-sided t p-value.",

                commonMistake:
                    "Do not reverse the conditioning and interpret P(data under H₀) as P(H₀ given data)."
            }
        },


        /* ==========================================
           5.10 — STATISTICAL DECISIONS
        ========================================== */

        {
            id: "u05-decisions",

            number: "5.10",

            title: "Significance & Statistical Decisions",

            icon: "α",

            theme: "MTG Performance Research",

            explanation: `
The significance level α specifies the rejection threshold of a hypothesis test.

Choose α before examining the results.

Common choices are .01, .05 and .10.

The significance level does not have to be .05.

Decision rule:

If p ≤ α, reject H₀.

If p > α, fail to reject H₀.

Rejecting H₀ indicates statistically significant evidence against the null model at the chosen threshold.

Failing to reject H₀ means the evidence is insufficient to reject it.

It does not prove the null hypothesis or establish that the population effect equals zero.

Statistical significance concerns evidence relative to a null model.

Practical significance concerns the actual importance of the effect.

Large samples can produce statistically significant results for small effects.

Interpret the estimated effect, confidence interval, study design and context alongside the p-value.
            `.trim(),

            example: `
A hypothetical MTG deck study compares two versions of a deck.

The hypothesis test produces:

p = .032.

At α = .05:

.032 ≤ .05.

Reject H₀.

At α = .01:

.032 > .01.

Fail to reject H₀.

The p-value and observed data are unchanged.

Only the decision threshold differs.

In an actual study, the threshold must be selected before examining the evidence.
            `.trim(),

            remember:
                "Failing to reject H₀ is not the same as proving H₀. Statistical significance is not practical importance.",

            activity: decisionActivity,

            questions: [

                mc(
                    "A hypothesis test produces p=.032 and uses α=.05. What is the decision?",
                    [
                        "Reject H₀",
                        "Accept H₀ as proven",
                        "Fail to reject H₀"
                    ],
                    0,
                    "The p-value is below the significance threshold, so reject H₀."
                ),

                tf(
                    "A significance level must always equal .05.",
                    false,
                    "The significance level is chosen before testing and can take other appropriate values."
                ),

                mc(
                    "A very large study finds a statistically significant mean difference of only 0.01 points. What can be concluded about practical importance?",
                    [
                        "The effect is necessarily practically important",
                        "Practical importance must be evaluated separately",
                        "Statistical significance proves causation"
                    ],
                    1,
                    "Statistical significance does not establish whether the magnitude is meaningful in the real-world context."
                )
            ],

            cheatSheet: {

                summary:
                    "Compare p-values with a predetermined significance level to make a statistical decision.",

                keyPoints: [
                    "p ≤ α: Reject H₀.",
                    "p > α: Fail to reject H₀.",
                    "α is selected before examining the evidence.",
                    "Non-rejection does not prove the null.",
                    "Statistical significance is not practical significance.",
                    "Consider effect estimates and confidence intervals."
                ],

                formulas: [

                    formula(
                        "Hypothesis Test Decision Rule",

                        "Reject H₀ when p ≤ α",

                        "Make the decision for a valid p-value-based hypothesis test.",

                        [
                            ["p", "Calculated p-value"],
                            ["α", "Predetermined significance level"]
                        ],

                        "A deck study produces p=.032 with α=.05.",

                        [
                            "p = .032",
                            "α = .05",
                            ".032 ≤ .05",
                            "Reject H₀"
                        ],

                        "The study provides statistically significant evidence against H₀ at the 5% significance level."
                    )
                ],

                commonMistake:
                    "Never change α after inspecting results simply to obtain a desired conclusion."
            }
        },


        /* ==========================================
           5.11 — TYPE I AND TYPE II ERRORS
        ========================================== */

        {
            id: "u05-errors",

            number: "5.11",

            title: "Type I & Type II Errors",

            icon: "β",

            theme: "Sports Training Research",

            explanation: `
Statistical hypothesis testing can produce incorrect decisions because sample statistics vary randomly.

A Type I error occurs when a true null hypothesis is rejected.

It is a false positive.

The significance level α controls the Type I error probability.

For an exact-size continuous test at a simple null hypothesis, that probability equals α.

A Type II error occurs when a false null hypothesis is not rejected.

It is a false negative.

Its probability is denoted β.

Unlike α, β depends on the particular true alternative parameter value, sample size, variability and test procedure.

Correctly rejecting a false null hypothesis is statistical power.

Power equals 1−β.

When other conditions are fixed, reducing the significance level generally lowers Type I error probability but increases Type II error probability.
            `.trim(),

            example: `
A researcher tests whether a basketball training program improves population mean free-throw performance.

H₀: No improvement.

Hₐ: Improvement.

Type I error:

The program does not improve performance, but the test rejects H₀ and reports evidence of improvement.

Type II error:

The program genuinely improves performance, but the test fails to reject H₀.

Suppose β=.20 for a specified beneficial effect.

Power = 1−.20

= .80.

The test detects that specified effect in 80% of repeated studies under the model assumptions.
            `.trim(),

            remember:
                "Type I: Reject a true H₀. Type II: Fail to reject a false H₀.",

            activity: errorActivity,

            questions: [

                mc(
                    "A study concludes that a training program improves performance when in fact it has no effect. What kind of error occurred?",
                    [
                        "Type I error",
                        "Type II error",
                        "Correct rejection"
                    ],
                    0,
                    "The test rejected a null hypothesis that was actually true."
                ),

                mc(
                    "A program truly improves performance, but the study fails to find sufficient statistical evidence. What happened?",
                    [
                        "Type I error",
                        "Type II error",
                        "Correct rejection"
                    ],
                    1,
                    "The test failed to reject a false null hypothesis."
                ),

                numeric(
                    "For a specified alternative, β=.25. Calculate statistical power.",
                    .75,
                    "Power=1−β=1−.25=.75."
                )
            ],

            cheatSheet: {

                summary:
                    "Type I and Type II errors describe incorrect decisions under different population realities.",

                keyPoints: [
                    "True H₀ + reject = Type I error.",
                    "False H₀ + fail to reject = Type II error.",
                    "True H₀ + fail to reject = correct non-rejection.",
                    "False H₀ + reject = power.",
                    "α controls false-positive probability.",
                    "β depends on the specified alternative."
                ],

                formulas: [

                    formula(
                        "Type I Error Probability",

                        "α = P(Reject H₀ | H₀ true)",

                        "Describe the false-positive probability for an exact-size test at the specified simple null.",

                        [
                            ["α", "Type I error probability"],
                            ["H₀", "Null hypothesis"]
                        ],

                        "An exact two-sided z-test uses α=.05.",

                        [
                            "α = .05",
                            "P(Type I error | H₀ true) = .05",
                            "Correct non-rejection probability = 1−.05",
                            "= .95"
                        ],

                        "Approximately 5% of repeated tests reject a true null hypothesis."
                    ),

                    formula(
                        "Type II Error Probability",

                        "β = P(Fail to reject H₀ | specified alternative)",

                        "Describe the false-negative probability at a particular alternative parameter value.",

                        [
                            ["β", "Type II error probability"],
                            ["H₀", "Null hypothesis"],
                            ["Specified alternative", "Particular true parameter value outside the null"]
                        ],

                        "A study has power .80 for a specified training improvement.",

                        [
                            "Power = .80",
                            "β = 1−Power",
                            "= 1−.80",
                            "= .20"
                        ],

                        "The study misses the specified real effect in 20% of repeated tests."
                    )
                ],

                commonMistake:
                    "Type I and Type II errors are conditional on different actual population situations."
            }
        },


        /* ==========================================
           5.12 — STATISTICAL POWER
        ========================================== */

        {
            id: "u05-power",

            number: "5.12",

            title: "Statistical Power",

            icon: "1−β",

            theme: "Baseball Research",

            explanation: `
Statistical power is the probability of correctly rejecting a false null hypothesis at a specified alternative parameter value.

Power = 1−β.

Power measures a study's ability to detect an effect of a particular magnitude.

Four major factors influence power.

Sample size:
Larger samples reduce standard error and generally increase power.

Effect size:
Larger departures from the null value are easier to detect.

Variability:
Greater variability makes effects harder to distinguish from sampling noise.

Significance level:
Increasing α enlarges the rejection region, increasing power at the cost of greater Type I error probability.

Power is not the probability that the alternative hypothesis is true.

A test has a power function because different true parameter values produce different rejection probabilities.
            `.trim(),

            example: `
Test H₀: μ=94 mph with a two-sided z-test.

Assume:

True population mean = 95.5 mph.

Population SD = 4 mph.

Sample size = 64.

α = .05.

Standard error:

SE = 4/√64 = .5.

Standardized shift:

δ = (95.5−94)/.5 = 3.

The null distribution is N(0,1).

The true distribution is N(3,1).

Using critical values approximately ±1.96:

β = Φ(1.96−3)−Φ(−1.96−3)

≈ .1492.

Power = 1−.1492

≈ .8508.

The test detects this specified effect approximately 85.1% of the time.
            `.trim(),

            remember:
                "Power is the probability of rejection at a specified false null situation, not the probability that the alternative is true.",

            activity: powerActivity,

            questions: [

                numeric(
                    "A test has Type II error probability .10 at a specified alternative. Find its power.",
                    .90,
                    "Power=1−β=1−.10=.90."
                ),

                mc(
                    "Which change generally increases power while the other conditions remain fixed?",
                    [
                        "Decrease sample size",
                        "Increase population variability",
                        "Increase sample size"
                    ],
                    2,
                    "A larger sample reduces standard error, making a fixed nonzero effect easier to detect."
                ),

                tf(
                    "Statistical power has the same value for every possible false population parameter.",
                    false,
                    "Power depends on how far the true parameter is from the null value, among other conditions."
                )
            ],

            cheatSheet: {

                summary:
                    "Power describes how likely a test is to detect a specified real effect.",

                keyPoints: [
                    "Power = 1−β.",
                    "Increasing n generally increases power.",
                    "Larger effect magnitude generally increases power.",
                    "Lower variability generally increases power.",
                    "Increasing α generally increases power but also increases Type I error probability.",
                    "Power depends on a specified alternative."
                ],

                formulas: [

                    formula(
                        "Statistical Power",

                        "Power = 1−β",

                        "Calculate the correct-rejection probability at a specified alternative.",

                        [
                            ["Power", "Probability of correctly rejecting a false H₀"],
                            ["β", "Probability of a Type II error"]
                        ],

                        "A study has β=.20.",

                        [
                            "β = .20",
                            "Power = 1−.20",
                            "= .80"
                        ],

                        "The study detects the specified effect in 80% of repeated tests."
                    ),

                    formula(
                        "Standardized Alternative Shift",

                        "δ = (μtrue−μ₀)/(σ/√n)",

                        "Find the mean of the true z-statistic distribution for a known-SD one-sample normal test.",

                        [
                            ["δ", "Standardized shift"],
                            ["μtrue", "Actual population mean"],
                            ["μ₀", "Hypothesized mean"],
                            ["σ", "Population SD"],
                            ["n", "Sample size"]
                        ],

                        "The true mean is 95.5, null mean is 94, σ=4 and n=64.",

                        [
                            "SE = 4/√64 = .5",
                            "δ = (95.5−94)/.5",
                            "= 1.5/.5",
                            "= 3"
                        ],

                        "The true z-statistic distribution is centered three standard errors above zero."
                    ),

                    formula(
                        "Two-Sided Z-Test Type II Error",

                        "β = Φ(c−δ) − Φ(−c−δ)",

                        "Calculate Type II error probability for a two-sided known-SD normal mean test at a specified alternative.",

                        [
                            ["β", "Type II error probability"],
                            ["Φ", "Standard normal CDF"],
                            ["c", "Positive two-sided critical value"],
                            ["δ", "Standardized alternative shift"]
                        ],

                        "A two-sided 5% z-test has c≈1.96 and δ=3.",

                        [
                            "c = 1.96",
                            "δ = 3",
                            "β = Φ(−1.04)−Φ(−4.96)",
                            "≈ .1492",
                            "Power = 1−.1492 ≈ .8508"
                        ],

                        "The Type II error probability is about 14.9%, and power is about 85.1%."
                    )
                ],

                commonMistake:
                    "A non-significant result may reflect low power rather than absence of an effect."
            }
        },


        /* ==========================================
           5.13 — TRUE NULL HYPOTHESIS
        ========================================== */

        {
            id: "u05-null-true",

            number: "5.13",

            title: "Exam Sketch: H₀ Is True",

            icon: "H₀ ✓",

            theme: "Final Exam Preparation",

            explanation: `
The null distribution is the theoretical reference distribution of a test statistic assuming the null hypothesis is true.

The actual distribution is the distribution of that statistic under the real population parameter.

When the null hypothesis is true and model assumptions hold, these distributions coincide.

Consider a one-sample z-test:

H₀: μ = 94 mph.

Hₐ: μ ≠ 94 mph.

Assume independent normal observations, known σ=4 and n=64.

The test statistic is:

Z = (X̄−94)/(4/√64).

If the true mean is 94, the null distribution and actual distribution are both N(0,1).

For a two-sided α=.05 test, critical values are approximately ±1.96.

The area below −1.96 is approximately .025.

The area above +1.96 is approximately .025.

Their combined area is .05.

Rejecting H₀ in either tail is a Type I error because H₀ is true.

A correct sketch should display both distributions as exactly overlapping, distinguish them using different line styles, and label the rejection regions.
            `.trim(),

            example: `
HOW TO DRAW THE EXAM SKETCH

Step 1:

Draw a horizontal axis labeled z-statistic.

Step 2:

Draw a bell-shaped curve centered at zero.

Label it the null distribution.

Step 3:

Draw a dashed curve directly over the original curve.

Label it the actual distribution.

Step 4:

Mark −1.96 and +1.96.

Step 5:

Shade the two outside tails.

Label each tail .025.

Step 6:

Label the central region .95.

Step 7:

Explain that the actual and null distributions coincide because the true mean equals the hypothesized mean.

The total rejection probability is .05.

Every rejection is a Type I error in this situation.
            `.trim(),

            remember:
                "When H₀ is true, the null and actual distributions coincide. They should not be drawn as separate shifted curves.",

            activity: trueNullActivity,

            questions: [

                mc(
                    "When H₀ is true and the model assumptions hold, how does the actual test-statistic distribution compare with the null distribution?",
                    [
                        "They coincide",
                        "The actual distribution always shifts right",
                        "The null distribution becomes wider",
                        "The actual distribution disappears"
                    ],
                    0,
                    "The true parameter equals the null parameter, so both distributions describe the same model."
                ),

                numeric(
                    "A two-sided exact z-test uses α=.05. Under a true null hypothesis, what is the probability in each rejection tail?",
                    .025,
                    "The significance level is split equally between the two tails: .05/2=.025.",
                    .001
                ),

                mc(
                    "The null hypothesis is true, but the observed z statistic falls beyond the positive critical value and the two-sided test rejects H₀. What occurred?",
                    [
                        "Type II error",
                        "Statistical power",
                        "Type I error",
                        "Correct non-rejection"
                    ],
                    2,
                    "Rejecting a true null hypothesis is a Type I error."
                )
            ],

            cheatSheet: {

                summary:
                    "When H₀ is true, the theoretical null distribution and actual test-statistic distribution coincide.",

                keyPoints: [
                    "Draw two overlapping curves.",
                    "Use solid and dashed lines to distinguish them.",
                    "Both standardized distributions are centered at zero.",
                    "For a two-sided α=.05 z-test, mark ±1.96.",
                    "Each outside tail has probability .025.",
                    "Total rejection probability is .05.",
                    "Rejection under a true null is a Type I error."
                ],

                formulas: [

                    formula(
                        "True-Null Z Distribution",

                        "Z = (X̄−μ₀)/(σ/√n) ~ N(0,1)",

                        "Describe the sampling distribution of the known-SD z-statistic when the point null is true under the independent normal model.",

                        [
                            ["Z", "Random test statistic"],
                            ["X̄", "Random sample mean"],
                            ["μ₀", "Hypothesized population mean"],
                            ["σ", "Known population SD"],
                            ["n", "Sample size"]
                        ],

                        "The true and hypothesized population means equal 94, σ=4, and n=64.",

                        [
                            "SE = 4/√64 = .5",
                            "E(X̄) = 94",
                            "E(Z) = (94−94)/.5 = 0",
                            "SD(Z) = .5/.5 = 1",
                            "Z ~ N(0,1)"
                        ],

                        "The actual distribution and null distribution are both standard normal."
                    ),

                    formula(
                        "Two-Sided Rejection Probability",

                        "P(|Z| ≥ c | H₀ true) = α",

                        "Calculate the exact rejection probability for a two-sided standard normal test.",

                        [
                            ["Z", "Standard normal null statistic"],
                            ["c", "Positive critical value"],
                            ["α", "Significance level"]
                        ],

                        "Use a two-sided test with α=.05.",

                        [
                            "c ≈ 1.96",
                            "Left rejection area ≈ .025",
                            "Right rejection area ≈ .025",
                            "Total ≈ .025+.025",
                            "= .05"
                        ],

                        "Approximately 5% of repeated tests reject the true null hypothesis."
                    )
                ],

                example:
                    "MODEL EXAM RESPONSE:\n\n" +

                    "When the null hypothesis is true, the theoretical null distribution and actual distribution of the test statistic coincide. Both are centered at zero for the standardized z-statistic. Most observed statistics lie within the non-rejection region, although random sampling variability can produce extreme statistics. For a two-sided test with α=.05, approximately 5% of tests reject the true null hypothesis, resulting in a Type I error. Hypothesis testing therefore does not guarantee a correct decision in every sample.",

                commonMistake:
                    "Do not claim that a true null hypothesis can never be rejected."
            }
        },


        /* ==========================================
           5.14 — FALSE NULL HYPOTHESIS
        ========================================== */

        {
            id: "u05-null-false",

            number: "5.14",

            title: "Exam Sketch: H₀ Is False",

            icon: "H₀ ✕",

            theme: "Final Exam Preparation",

            explanation: `
When the null hypothesis is false, the null reference distribution remains defined by the hypothesized parameter.

The actual distribution describes the statistic under the true population parameter.

For our known-SD one-sample normal z-test, the null distribution remains N(0,1).

Suppose:

H₀: μ = 94 mph.

Actual mean = 95.5 mph.

Population SD = 4 mph.

Sample size = 64.

Standard error:

SE = .5 mph.

The z-statistic still subtracts the hypothesized mean of 94.

Its actual expected value is therefore:

δ = (95.5−94)/.5 = 3.

The actual distribution is N(3,1).

The positive shift occurs because the true population mean is larger than the hypothesized value.

If the true mean were smaller than the null value, the actual distribution would shift left instead.

For a two-sided test with α=.05, the rejection boundaries remain approximately ±1.96.

They do not move with the actual distribution.

The area under the actual distribution outside the rejection boundaries is power.

The area under the actual distribution between the boundaries is the Type II error probability β.

The two distributions may overlap, so rejecting a false null is not guaranteed.
            `.trim(),

            example: `
HOW TO DRAW THE EXAM SKETCH

Step 1:

Draw a horizontal axis labeled z-statistic.

Step 2:

Draw the null distribution centered at zero.

Step 3:

Draw the actual distribution centered at 3.

Use a dashed line to distinguish it.

Step 4:

Mark the critical values −1.96 and +1.96 using the null distribution.

Step 5:

Shade the area under the actual distribution between those critical values.

Label it β, the Type II error probability.

Step 6:

Shade the actual distribution outside those boundaries.

Label the combined area 1−β, statistical power.

Step 7:

Explain that a false null hypothesis can still produce a non-significant result because the sampling distributions overlap.

Increasing the sample size generally increases the standardized separation between the distributions for a fixed nonzero effect.
            `.trim(),

            remember:
                "The null reference distribution stays fixed. Power and Type II error are measured using the actual distribution.",

            activity: falseNullActivity,

            questions: [

                numeric(
                    "The true population mean is 95.5, the hypothesized mean is 94, σ=4 and n=64. Find the standardized shift δ.",
                    3,
                    "SE=4/√64=.5. Therefore δ=(95.5−94)/.5=3."
                ),

                mc(
                    "For a false null hypothesis, which area represents statistical power?",
                    [
                        "The area under the null distribution between the critical values",
                        "The area under the actual distribution outside the rejection boundaries",
                        "The entire area under the null distribution",
                        "The area under the actual distribution inside the non-rejection region"
                    ],
                    1,
                    "Power is the probability of rejecting H₀ when the specified alternative is true."
                ),

                tf(
                    "If the null hypothesis is false, its null reference distribution must shift to the true parameter value.",
                    false,
                    "The null reference distribution remains defined by H₀. The actual distribution changes with the true parameter."
                )
            ],

            cheatSheet: {

                summary:
                    "When H₀ is false, distinguish the null reference distribution from the actual distribution of the test statistic.",

                keyPoints: [
                    "For this z-test, the null curve stays centered at zero.",
                    "The true curve is centered at δ.",
                    "The shift can be positive or negative.",
                    "Critical values are determined by the null model and α.",
                    "β is actual-distribution area inside the non-rejection region.",
                    "Power is actual-distribution area inside rejection regions.",
                    "A false H₀ is not always rejected."
                ],

                formulas: [

                    formula(
                        "Distribution Under the Alternative",

                        "Z ~ N(δ,1)",

                        "Describe the true z-statistic distribution for a one-sample normal mean test with known population SD.",

                        [
                            ["Z", "Test statistic calculated relative to μ₀"],
                            ["δ", "Standardized difference between true and null means"],
                            ["1", "Variance of the z-statistic under this model"]
                        ],

                        "Actual mean=95.5, null mean=94, σ=4 and n=64.",

                        [
                            "SE = 4/√64 = .5",
                            "δ = (95.5−94)/.5 = 3",
                            "Null distribution = N(0,1)",
                            "Actual distribution = N(3,1)"
                        ],

                        "The actual distribution is shifted three standard errors to the right of the null distribution."
                    ),

                    formula(
                        "Power and Type II Error",

                        "Power = 1−β",

                        "Calculate the probability of correct rejection at a specified alternative.",

                        [
                            ["β", "Actual probability within the non-rejection region"],
                            ["Power", "Actual probability within the rejection regions"]
                        ],

                        "The two-sided z-test has δ=3 and critical values approximately ±1.96.",

                        [
                            "β = Φ(1.96−3)−Φ(−1.96−3)",
                            "β ≈ .1492",
                            "Power = 1−.1492",
                            "≈ .8508"
                        ],

                        "The test has approximately 85.1% power to detect this specified alternative."
                    )
                ],

                example:
                    "MODEL EXAM RESPONSE:\n\n" +

                    "When the null hypothesis is false, the theoretical null distribution remains centered at the hypothesized standardized value of zero. However, the actual sampling distribution of the test statistic shifts because the true population parameter differs from the hypothesized parameter. The portion of the actual distribution within the rejection regions represents statistical power. The portion within the non-rejection region represents the probability of a Type II error. Because the distributions can overlap, a false null hypothesis is not guaranteed to be rejected. Increasing sample size or effect magnitude generally increases statistical power when other conditions remain fixed.",

                commonMistake:
                    "Do not shade the null distribution to calculate power. Power is calculated under a specified true alternative."
            }
        }
    ]
};

export default unit05;
