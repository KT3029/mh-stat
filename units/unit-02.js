
/* ==================================================
   M.H. STAT
   UNIT 02 — DESCRIPTIVE STATISTICS & DATA VISUALIZATION

   12 lessons
   36 mastery questions
   12 interactive activities
   Progressive cheat sheet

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

function mean(values) {
    return values.reduce((a, b) => a + b, 0)
        / values.length;
}

function median(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    return sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
}

function variance(values) {
    const average = mean(values);

    return values.reduce(
        (total, value) =>
            total + (value - average) ** 2,
        0
    ) / (values.length - 1);
}

function quartiles(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    const lower = sorted.slice(0, middle);

    const upper = sorted.slice(
        sorted.length % 2 ? middle + 1 : middle
    );

    const q1 = median(lower);
    const q3 = median(upper);

    return {
        min: sorted[0],
        q1,
        median: median(sorted),
        q3,
        max: sorted[sorted.length - 1],
        iqr: q3 - q1
    };
}

function correlation(x, y) {
    const mx = mean(x);
    const my = mean(y);

    const numerator = x.reduce(
        (sum, value, i) =>
            sum + (value - mx) * (y[i] - my),
        0
    );

    const sx = x.reduce(
        (sum, value) => sum + (value - mx) ** 2,
        0
    );

    const sy = y.reduce(
        (sum, value) => sum + (value - my) ** 2,
        0
    );

    const denominator = Math.sqrt(sx * sy);

    return denominator === 0
        ? NaN
        : numerator / denominator;
}


/* ==================================================
   2. QUESTION AND FORMULA HELPERS
================================================== */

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
   3. VISUALIZATION HELPERS

   Native SVG charts.
   No external libraries required.
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

const colors = {
    purple: "#a18bd1",
    green: "#68a987",
    amber: "#d4ad68",
    blue: "#829fc9",
    red: "#cf7272",
    muted: "#91919f",
    grid: "#383840",
    text: "#e5e5e9"
};

function svgElement(tag, attributes = {}, text = "") {
    const node = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(
        ([key, value]) =>
            node.setAttribute(key, value)
    );

    if (text) {
        node.textContent = text;
    }

    return node;
}

function makeChart(height = 240, label = "Statistical chart") {
    const svg = svgElement("svg", {
        viewBox: `0 0 520 ${height}`,
        role: "img",
        "aria-label": label
    });

    svg.style.width = "100%";
    svg.style.maxWidth = "720px";
    svg.style.display = "block";
    svg.style.margin = "16px auto";

    return svg;
}

function line(svg, x1, y1, x2, y2, color, width = 1) {
    svg.append(svgElement("line", {
        x1, y1, x2, y2,
        stroke: color,
        "stroke-width": width
    }));
}

function label(svg, x, y, text, color = colors.muted,
               anchor = "middle") {
    svg.append(svgElement("text", {
        x,
        y,
        fill: color,
        "font-size": 12,
        "text-anchor": anchor
    }, String(text)));
}

function dot(svg, x, y, color = colors.purple, radius = 5) {
    svg.append(svgElement("circle", {
        cx: x,
        cy: y,
        r: radius,
        fill: color
    }));
}


/* --------------------------------------------------
   Dot plot
-------------------------------------------------- */

function dotPlot(groups, min, max, axisTitle) {
    const svg = makeChart(
        groups.length * 65 + 75,
        `Dot plot of ${axisTitle}`
    );

    const left = 100;
    const right = 500;
    const bottom = groups.length * 65 + 20;

    const scale = value =>
        left + (value - min) / (max - min)
        * (right - left);

    groups.forEach((group, index) => {
        const y = 45 + index * 65;

        label(
            svg, 90, y + 4,
            group.name, colors.text, "end"
        );

        line(svg, left, y + 12, right, y + 12,
            colors.grid);

        const counts = new Map();

        group.values.forEach(value => {
            const count = counts.get(value) || 0;

            dot(
                svg,
                scale(value),
                y - count * 12,
                group.color || colors.purple
            );

            counts.set(value, count + 1);
        });
    });

    line(svg, left, bottom, right, bottom, colors.muted);

    for (let i = 0; i <= 5; i++) {
        const value = min + (max - min) * i / 5;
        const x = scale(value);

        line(svg, x, bottom, x, bottom + 5, colors.muted);
        label(svg, x, bottom + 20, Number(value.toFixed(1)));
    }

    label(svg, 300, bottom + 42, axisTitle, colors.text);

    return svg;
}


/* --------------------------------------------------
   Bar chart
-------------------------------------------------- */

function barChart(
    categories,
    values,
    title,
    continuous = false
) {
    const svg = makeChart(270, title);

    const left = 48;
    const bottom = 215;
    const top = 36;
    const width = 450;
    const max = Math.max(...values, 1);
    const slot = width / values.length;

    label(svg, 260, 18, title, colors.text);

    line(svg, left, top, left, bottom, colors.muted);
    line(svg, left, bottom, 505, bottom, colors.muted);

    for (let i = 0; i <= 4; i++) {
        const value = max * i / 4;
        const y = bottom - (bottom - top) * i / 4;

        line(svg, left, y, 505, y, colors.grid);

        label(svg, 39, y + 4,
            Number(value.toFixed(1)),
            colors.muted, "end");
    }

    values.forEach((value, index) => {
        const barWidth = continuous ? slot : slot * 0.68;
        const x = left + index * slot
            + (slot - barWidth) / 2;

        const height = value / max * (bottom - top);

        svg.append(svgElement("rect", {
            x,
            y: bottom - height,
            width: barWidth,
            height,
            fill: colors.purple,
            rx: continuous ? 0 : 3
        }));

        label(
            svg,
            x + barWidth / 2,
            bottom - height - 7,
            value,
            colors.text
        );

        label(
            svg,
            x + barWidth / 2,
            bottom + 18,
            categories[index]
        );
    });

    return svg;
}


/* --------------------------------------------------
   Scatterplot / time-series chart
-------------------------------------------------- */

function scatterPlot(groups, xTitle, yTitle, connect = false) {
    const svg = makeChart(300, `${yTitle} versus ${xTitle}`);

    const points = groups.flatMap(group => group.points);

    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);

    const xmin = Math.min(...xs);
    const xmax = Math.max(...xs);
    const ymin = Math.min(...ys);
    const ymax = Math.max(...ys);

    const left = 55;
    const right = 495;
    const top = 20;
    const bottom = 225;

    const xScale = x => left + 12
        + (x - xmin) / (xmax - xmin || 1)
        * (right - left - 24);

    const yScale = y => bottom - 10
        - (y - ymin) / (ymax - ymin || 1)
        * (bottom - top - 20);

    for (let i = 0; i <= 4; i++) {
        const x = xmin + (xmax - xmin) * i / 4;
        const y = ymin + (ymax - ymin) * i / 4;

        line(svg, left, yScale(y), right,
            yScale(y), colors.grid);

        label(svg, 45, yScale(y) + 4,
            Number(y.toFixed(1)),
            colors.muted, "end");

        label(svg, xScale(x), bottom + 18,
            Number(x.toFixed(1)));
    }

    line(svg, left, top, left, bottom, colors.muted);
    line(svg, left, bottom, right, bottom, colors.muted);

    groups.forEach(group => {
        const color = group.color || colors.purple;

        if (connect) {
            const sorted = [...group.points]
                .sort((a, b) => a[0] - b[0]);

            for (let i = 1; i < sorted.length; i++) {
                line(
                    svg,
                    xScale(sorted[i - 1][0]),
                    yScale(sorted[i - 1][1]),
                    xScale(sorted[i][0]),
                    yScale(sorted[i][1]),
                    color,
                    2
                );
            }
        }

        group.points.forEach(([x, y]) =>
            dot(svg, xScale(x), yScale(y), color)
        );
    });

    label(svg, 275, 265, xTitle, colors.text);

    svg.append(svgElement("text", {
        x: 13,
        y: 125,
        transform: "rotate(-90 13 125)",
        fill: colors.text,
        "font-size": 12,
        "text-anchor": "middle"
    }, yTitle));

    groups.forEach((group, i) => {
        dot(svg, 70 + i * 145, 287,
            group.color || colors.purple, 4);

        label(svg, 80 + i * 145, 291,
            group.name, colors.text, "start");
    });

    return svg;
}


/* --------------------------------------------------
   Modified boxplots
-------------------------------------------------- */

function boxPlot(groups, axisTitle) {
    const svg = makeChart(
        groups.length * 75 + 65,
        `Side-by-side boxplots of ${axisTitle}`
    );

    const all = groups.flatMap(group => group.values);

    const min = Math.min(...all) - 2;
    const max = Math.max(...all) + 2;

    const scale = x => 110
        + (x - min) / (max - min) * 385;

    groups.forEach((group, i) => {
        const q = quartiles(group.values);
        const y = 40 + i * 75;

        const lower = q.q1 - 1.5 * q.iqr;
        const upper = q.q3 + 1.5 * q.iqr;

        const regular = group.values.filter(
            value => value >= lower && value <= upper
        );

        const lowWhisker = Math.min(...regular);
        const highWhisker = Math.max(...regular);

        const color = group.color || colors.purple;

        label(svg, 100, y + 4,
            group.name, colors.text, "end");

        line(svg, scale(lowWhisker), y,
            scale(highWhisker), y, color, 2);

        line(svg, scale(lowWhisker), y - 12,
            scale(lowWhisker), y + 12, color, 2);

        line(svg, scale(highWhisker), y - 12,
            scale(highWhisker), y + 12, color, 2);

        svg.append(svgElement("rect", {
            x: scale(q.q1),
            y: y - 19,
            width: Math.max(1, scale(q.q3) - scale(q.q1)),
            height: 38,
            fill: color,
            "fill-opacity": 0.22,
            stroke: color,
            rx: 2
        }));

        line(svg, scale(q.median), y - 19,
            scale(q.median), y + 19, color, 3);

        group.values
            .filter(v => v < lower || v > upper)
            .forEach(v => dot(svg, scale(v), y, colors.red));
    });

    const axisY = groups.length * 75;

    line(svg, 110, axisY, 495, axisY, colors.muted);

    for (let i = 0; i <= 5; i++) {
        const value = min + (max - min) * i / 5;
        label(svg, scale(value), axisY + 18,
            Number(value.toFixed(1)));
    }

    label(svg, 300, axisY + 42, axisTitle, colors.text);

    return svg;
}


/* --------------------------------------------------
   Reusable interactive activity builders
-------------------------------------------------- */

function sliderActivity(
    title,
    instructions,
    config,
    render
) {
    return function(container) {
        container.append(
            el("h3", title),
            el("p", instructions)
        );

        const valueLabel = el("p");
        const slider = document.createElement("input");

        slider.type = "range";
        slider.min = config.min;
        slider.max = config.max;
        slider.step = config.step || 1;
        slider.value = config.value;

        slider.setAttribute("aria-label", config.label);

        const output = el("div", undefined, "activity-output");
        const chart = el("div");

        const redraw = () => {
            const value = Number(slider.value);

            valueLabel.textContent =
                `${config.label}: ${value}`;

            chart.replaceChildren();
            output.replaceChildren();

            render(value, chart, output);
        };

        slider.addEventListener("input", redraw);

        output.setAttribute("aria-live", "polite");

        container.append(valueLabel, slider, chart, output);

        redraw();
    };
}

function choiceActivity(title, instructions, choices) {
    return function(container) {
        container.append(
            el("h3", title),
            el("p", instructions)
        );

        const controls = el(
            "div", undefined, "activity-controls"
        );

        const chart = el("div");
        const output = el(
            "div", undefined, "activity-output"
        );

        const buttons = [];

        function select(index) {
            buttons.forEach((button, i) => {
                button.classList.toggle("selected", i === index);

                button.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );
            });

            chart.replaceChildren();

            if (choices[index].chart) {
                chart.append(choices[index].chart());
            }

            output.textContent = choices[index].explanation;
        }

        choices.forEach((choice, i) => {
            const button = el(
                "button", choice.label, "activity-button"
            );

            button.type = "button";

            button.addEventListener("click", () => select(i));

            buttons.push(button);
            controls.append(button);
        });

        output.setAttribute("aria-live", "polite");

        container.append(controls, chart, output);

        select(0);
    };
}


/* ==================================================
   4. INTERACTIVE ACTIVITIES
================================================== */


/* 2.1 — Change an extreme observation */

const centerActivity = sliderActivity(
    "The Extreme Game",
    "Change the final basketball score. Watch how the mean and median respond.",
    {
        min: 30,
        max: 100,
        value: 30,
        label: "Final game points"
    },
    (value, chart, output) => {
        const data = [12, 18, 20, 20, value];

        chart.append(dotPlot([
            {
                name: "Scores",
                values: data,
                color: colors.purple
            }
        ], 0, 100, "Points"));

        output.textContent =
            `Data: ${data.join(", ")}\n\n` +
            `Mean = ${mean(data).toFixed(2)} points\n` +
            `Median = ${median(data)} points\n` +
            `Mode = 20 points\n\n` +
            "The extreme score pulls the mean upward, " +
            "while the median remains unchanged in this example.";
    }
);


/* 2.2 — Compare consistency */

const spreadActivity = sliderActivity(
    "Who Is More Consistent?",
    "Both players average 20 points. Increase Player B's variability without changing the average.",
    {
        min: 1,
        max: 10,
        value: 5,
        label: "Variability multiplier"
    },
    (value, chart, output) => {
        const a = [18, 19, 20, 21, 22];
        const b = [
            20 - 2 * value,
            20 - value,
            20,
            20 + value,
            20 + 2 * value
        ];

        chart.append(dotPlot([
            {
                name: "Player A",
                values: a,
                color: colors.green
            },
            {
                name: "Player B",
                values: b,
                color: colors.purple
            }
        ], 0, 40, "Points per game"));

        output.textContent =
            `Player A: ${a.join(", ")}\n` +
            `Mean = ${mean(a)}\n` +
            `SD = ${Math.sqrt(variance(a)).toFixed(2)}\n\n` +
            `Player B: ${b.join(", ")}\n` +
            `Mean = ${mean(b)}\n` +
            `SD = ${Math.sqrt(variance(b)).toFixed(2)}\n\n` +
            "Standard deviation measures variability, " +
            "not how high the average is.";
    }
);


/* 2.3 — Quartile explorer */

const quartileActivity = choiceActivity(
    "Explore a Pitcher's Five-Number Summary",
    "The pitcher records 88, 90, 92, 94, 95, 96, 98 and 100 mph.",
    [
        {
            label: "Q1",
            explanation:
                "Lower half: 88, 90, 92, 94.\n" +
                "Q1 = (90 + 92) / 2 = 91 mph.",
            chart: () => dotPlot([
                {
                    name: "Lower half",
                    values: [88, 90, 92, 94]
                }
            ], 86, 102, "Velocity (mph)")
        },
        {
            label: "Median",
            explanation:
                "The two middle values are 94 and 95.\n" +
                "Median = (94 + 95) / 2 = 94.5 mph."
        },
        {
            label: "Q3",
            explanation:
                "Upper half: 95, 96, 98, 100.\n" +
                "Q3 = (96 + 98) / 2 = 97 mph.",
            chart: () => dotPlot([
                {
                    name: "Upper half",
                    values: [95, 96, 98, 100]
                }
            ], 86, 102, "Velocity (mph)")
        },
        {
            label: "Full boxplot",
            explanation:
                "Minimum = 88\nQ1 = 91\nMedian = 94.5\n" +
                "Q3 = 97\nMaximum = 100\nIQR = 6 mph.",
            chart: () => boxPlot([
                {
                    name: "Pitcher",
                    values: [88, 90, 92, 94, 95, 96, 98, 100]
                }
            ], "Velocity (mph)")
        }
    ]
);


/* 2.4 — Outlier explorer */

const outlierActivity = sliderActivity(
    "Is This Exchange an Outlier?",
    "A fictional chapter tracks attendance at nine exchanges. Adjust the largest attendance value.",
    {
        min: 60,
        max: 150,
        value: 100,
        label: "Largest attendance"
    },
    (value, chart, output) => {
        const data = [30, 35, 40, 42, 45, 48, 50, 55, value];

        const q = quartiles(data);
        const lower = q.q1 - 1.5 * q.iqr;
        const upper = q.q3 + 1.5 * q.iqr;

        chart.append(boxPlot([
            {
                name: "Attendance",
                values: data
            }
        ], "People"));

        output.textContent =
            `Q1 = ${q.q1}\nQ3 = ${q.q3}\n` +
            `IQR = ${q.iqr}\n\n` +
            `Lower fence = ${lower}\n` +
            `Upper fence = ${upper}\n\n` +
            `${value} is ${value > upper ? "an outlier" : "not an outlier"}.\n` +
            "A red dot represents an observation beyond a fence.";
    }
);


/* 2.5 — Distribution shapes */

const shapeActivity = choiceActivity(
    "Recognize Distribution Shapes",
    "Switch between distributions and identify which direction the tail extends.",
    [
        {
            label: "Symmetric",
            explanation:
                "Both sides are approximately balanced. " +
                "The mean and median are often close.",
            chart: () => barChart(
                ["10–20", "20–30", "30–40", "40–50", "50–60"],
                [2, 7, 12, 7, 2],
                "Symmetric distribution", true
            )
        },
        {
            label: "Right-skewed",
            explanation:
                "The long tail extends toward high values. " +
                "A small number of unusually high athlete salaries " +
                "may pull the mean above the median.",
            chart: () => barChart(
                ["0–10", "10–20", "20–30", "30–40", "40–50"],
                [14, 8, 4, 2, 1],
                "Right-skewed distribution", true
            )
        },
        {
            label: "Left-skewed",
            explanation:
                "The long tail extends toward low values. " +
                "The mean is typically below the median.",
            chart: () => barChart(
                ["0–10", "10–20", "20–30", "30–40", "40–50"],
                [1, 2, 4, 8, 14],
                "Left-skewed distribution", true
            )
        },
        {
            label: "Bimodal",
            explanation:
                "Two prominent peaks may indicate two underlying " +
                "groups with different typical values.",
            chart: () => barChart(
                ["0–10", "10–20", "20–30", "30–40", "40–50", "50–60"],
                [3, 12, 5, 4, 13, 3],
                "Bimodal distribution", true
            )
        }
    ]
);


/* 2.6 — Categorical charts */

const categoricalActivity = choiceActivity(
    "Visualize Greek Life Survey Results",
    "Compare a multiple-response survey with an exclusive-choice survey.",
    [
        {
            label: "Multiple responses",
            explanation:
                "Members can attend multiple event types. " +
                "The categories overlap, so a bar chart is appropriate.",
            chart: () => barChart(
                ["Exchange", "Darty", "GAD", "Game night"],
                [32, 25, 18, 20],
                "Number of respondents selecting each event"
            )
        },
        {
            label: "One favorite event",
            explanation:
                "Each of 40 respondents selects exactly one favorite. " +
                "The counts total 40. A pie chart or bar chart is appropriate.",
            chart: () => {
                const svg = makeChart(230, "Favorite event pie chart");

                const values = [16, 12, 8, 4];
                const names = ["Exchange", "Darty", "GAD", "Game night"];

                const palette = [
                    colors.purple,
                    colors.green,
                    colors.blue,
                    colors.amber
                ];

                let angle = -Math.PI / 2;

                values.forEach((value, i) => {
                    const next = angle + value / 40 * Math.PI * 2;
                    const cx = 130;
                    const cy = 110;
                    const r = 85;

                    const x1 = cx + r * Math.cos(angle);
                    const y1 = cy + r * Math.sin(angle);

                    const x2 = cx + r * Math.cos(next);
                    const y2 = cy + r * Math.sin(next);

                    svg.append(svgElement("path", {
                        d: `M ${cx} ${cy} L ${x1} ${y1}
                            A ${r} ${r} 0
                            ${next - angle > Math.PI ? 1 : 0}
                            1 ${x2} ${y2} Z`,
                        fill: palette[i],
                        stroke: "#17171b"
                    }));

                    dot(svg, 275, 55 + i * 38, palette[i], 6);

                    label(
                        svg, 290, 59 + i * 38,
                        `${names[i]}: ${value / 40 * 100}%`,
                        colors.text, "start"
                    );

                    angle = next;
                });

                return svg;
            }
        }
    ]
);


/* 2.7 — Numerical visualization */

const numericalActivity = choiceActivity(
    "Compare Basketball Performance",
    "Choose a visualization to examine the same numerical dataset in different ways.",
    [
        {
            label: "Dot plot",
            explanation:
                "A dot plot preserves individual observations and repeated values.",
            chart: () => dotPlot([
                {
                    name: "Team A",
                    values: [12, 15, 18, 20, 20, 22, 25, 28]
                }
            ], 0, 40, "Points")
        },
        {
            label: "Histogram",
            explanation:
                "A histogram groups numerical values into intervals. " +
                "Adjacent bins touch because they represent adjacent ranges.",
            chart: () => barChart(
                ["10–<15", "15–<20", "20–<25", "25–<30"],
                [1, 2, 3, 2],
                "Distribution of points", true
            )
        },
        {
            label: "Boxplots",
            explanation:
                "Side-by-side boxplots compare center, spread " +
                "and potential outliers across groups.",
            chart: () => boxPlot([
                {
                    name: "Team A",
                    values: [12, 15, 18, 20, 20, 22, 25, 28],
                    color: colors.purple
                },
                {
                    name: "Team B",
                    values: [5, 10, 15, 18, 22, 25, 30, 35],
                    color: colors.green
                }
            ], "Points")
        }
    ]
);


/* 2.8 — Relationships and trends */

const relationshipActivity = choiceActivity(
    "What Relationship Are We Studying?",
    "Choose the graph that reveals the intended relationship.",
    [
        {
            label: "Home runs vs. RBIs",
            explanation:
                "Two numerical variables measured on each player. " +
                "Use a scatterplot, without connecting individual players.",
            chart: () => scatterPlot([
                {
                    name: "Players",
                    points: [
                        [10, 45], [15, 65], [20, 55],
                        [30, 95], [35, 85], [40, 105]
                    ]
                }
            ], "Home runs", "RBIs")
        },
        {
            label: "Performance over time",
            explanation:
                "Time is the explanatory axis. " +
                "Connecting sequential observations shows changes over time.",
            chart: () => scatterPlot([
                {
                    name: "Team wins",
                    points: [
                        [2020, 60], [2021, 72],
                        [2022, 80], [2023, 76],
                        [2024, 89]
                    ]
                }
            ], "Year", "Wins", true)
        },
        {
            label: "Two groups",
            explanation:
                "Two numerical variables and one categorical grouping variable. " +
                "Use a grouped scatterplot with distinguishable colors or symbols.",
            chart: () => scatterPlot([
                {
                    name: "Team A",
                    points: [[10, 20], [20, 30], [30, 45], [40, 55]],
                    color: colors.purple
                },
                {
                    name: "Team B",
                    points: [[12, 30], [22, 40], [32, 55], [42, 65]],
                    color: colors.green
                }
            ], "Training hours", "Performance score")
        }
    ]
);


/* 2.9 — Choosing graphs */

const graphSelectionActivity = choiceActivity(
    "Choose the Right Graph",
    "Explore common exam scenarios. Focus on the research goal, not just the available data.",
    [
        {
            label: "Compare distributions",
            explanation:
                "Use side-by-side boxplots or comparable histograms. " +
                "A bar chart of averages hides differences in variability."
        },
        {
            label: "Multiple-response categories",
            explanation:
                "Use a bar chart. Participants may belong to several categories, " +
                "so a pie chart may not represent a meaningful whole."
        },
        {
            label: "One favorite category",
            explanation:
                "A bar chart or pie chart is appropriate if each respondent " +
                "selects one mutually exclusive category."
        },
        {
            label: "Change over time",
            explanation:
                "Use a time-series graph with time on the horizontal axis."
        },
        {
            label: "Two numeric variables and groups",
            explanation:
                "Use a grouped scatterplot. Distinguish groups with colors " +
                "or symbols and include a legend."
        },
        {
            label: "Geographic locations",
            explanation:
                "Use a spatial map or point map. " +
                "This preserves geographic position rather than only totals."
        }
    ]
);


/* 2.10 — Conditional proportion calculator */

const tableActivity = choiceActivity(
    "Inside the Batting Statistics",
    "A player has 30 hits against left-handed pitchers and 20 against right-handed pitchers, with 100 at-bats against each.",
    [
        {
            label: "Joint proportion",
            explanation:
                "P(Left-handed AND Hit) = 30 / 200 = .15.\n" +
                "The denominator is the entire dataset."
        },
        {
            label: "Marginal proportion",
            explanation:
                "P(Hit) = (30 + 20) / 200 = .25.\n" +
                "Combine both pitcher categories."
        },
        {
            label: "Hit given left-handed",
            explanation:
                "P(Hit | Left-handed) = 30 / 100 = .30.\n" +
                "Restrict the denominator to left-handed pitchers."
        },
        {
            label: "Left-handed given hit",
            explanation:
                "P(Left-handed | Hit) = 30 / 50 = .60.\n" +
                "The condition changes the denominator to all hits."
        },
        {
            label: "Compare groups",
            explanation:
                "Left-handed pitchers: 30 / 100 = 30%.\n" +
                "Right-handed pitchers: 20 / 100 = 20%.\n" +
                "The observed difference is 10 percentage points.",
            chart: () => barChart(
                ["Left-handed", "Right-handed"],
                [30, 20],
                "Observed hit percentage"
            )
        }
    ]
);


/* 2.11 — Correlation laboratory */

const correlationActivity = choiceActivity(
    "Explore Pearson's Correlation",
    "Observe how direction, linearity and unusual observations affect r.",
    [
        {
            label: "Perfect positive",
            points: [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10]],
            explanation:
                "All points lie on an increasing straight line."
        },
        {
            label: "Positive",
            points: [[1, 2], [2, 5], [3, 4], [4, 8], [5, 7], [6, 10]],
            explanation:
                "Larger x values generally correspond to larger y values."
        },
        {
            label: "Negative",
            points: [[1, 10], [2, 7], [3, 8], [4, 4], [5, 3], [6, 2]],
            explanation:
                "Larger x values generally correspond to smaller y values."
        },
        {
            label: "Nonlinear",
            points: [[1, 9], [2, 4], [3, 1], [4, 4], [5, 9]],
            explanation:
                "There is a clear curved relationship, even though r = 0."
        },
        {
            label: "With an outlier",
            points: [[1, 2], [2, 4], [3, 6], [4, 8], [5, 10], [10, 1]],
            explanation:
                "One unusual observation can substantially change correlation."
        }
    ].map(item => ({
        label: item.label,

        explanation:
            `r = ${correlation(
                item.points.map(p => p[0]),
                item.points.map(p => p[1])
            ).toFixed(3)}\n\n${item.explanation}`,

        chart: () => scatterPlot([
            {
                name: "Observations",
                points: item.points
            }
        ], "Explanatory variable", "Response variable")
    }))
);


/* 2.12 — Interpreting grouped trends */

const trendActivity = choiceActivity(
    "Read Beyond the Overall Trend",
    "Compare hypothetical race records for two competition groups.",
    [
        {
            label: "Within-group trend",
            explanation:
                "Both groups record progressively faster times. " +
                "Their completion times decrease as years increase."
        },
        {
            label: "Between-group difference",
            explanation:
                "Group A records faster times than Group B " +
                "throughout the displayed period."
        },
        {
            label: "Changing gap",
            explanation:
                "The difference decreases from 40 minutes in 2000 " +
                "to 15 minutes in 2020."
        },
        {
            label: "Full interpretation",
            explanation:
                "Times decreased for both groups. Group A remained faster, " +
                "but the gap narrowed. This graph describes patterns; " +
                "it does not independently establish their causes."
        }
    ].map(item => ({
        ...item,

        chart: () => scatterPlot([
            {
                name: "Group A",
                points: [
                    [2000, 150], [2005, 140],
                    [2010, 135], [2015, 130], [2020, 125]
                ],
                color: colors.purple
            },
            {
                name: "Group B",
                points: [
                    [2000, 190], [2005, 170],
                    [2010, 155], [2015, 145], [2020, 140]
                ],
                color: colors.green
            }
        ], "Year", "Record time (minutes)", true)
    }))
);


/* ==================================================
   5. UNIT CONTENT
================================================== */

const unit02 = {

    id: "descriptive-statistics",
    number: "02",

    title: "Descriptive Statistics & Data Visualization",

    description:
        "Summarize numerical data, understand variability, " +
        "choose appropriate graphs, and interpret relationships.",

    
    video: {
        title: "Unit 02 — Descriptive Statistics and Data Visualization",

        duration: "",

        platform: "NotebookLM",

        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/cf4ade5c-a60d-4be1-8e45-fa2e2f7ec06a"
    },


    topics: [

        /* ==========================================
           2.1 — MEASURES OF CENTER
        ========================================== */

        {
            id: "u02-center",
            number: "2.1",
            title: "Measures of Center",
            icon: "x̄",
            theme: "Basketball Analytics",

            explanation: `
Measures of center describe a typical value in a dataset.

The mean is the arithmetic average: add all observations and divide by their number.

The median is the middle observation after sorting the data. For an even number of observations, average the two middle values.

The mode is the most frequently occurring value. A dataset may have several modes or no unique mode.

The mean uses every numerical value and is sensitive to extreme observations.

The median depends on ordered positions and is more resistant to extreme values.
            `.trim(),

            example: `
A basketball player scores:

12, 18, 20, 20, 30

Mean = (12 + 18 + 20 + 20 + 30) / 5 = 20

Median = 20

Mode = 20

Now replace the final score of 30 with 70.

The new mean is 28, but the median and mode remain 20.

One exceptional performance changes the mean substantially without changing the middle observation.
            `.trim(),

            remember:
                "The mean follows extreme values more strongly than the median. " +
                "Use the median when a typical value should be resistant to unusual observations.",

            activity: centerActivity,

            questions: [
                numeric(
                    "A Delt intramural basketball player scores 8, 12, 15, 20 and 25 points. What is the mean?",
                    16,
                    "Add the scores: 8 + 12 + 15 + 20 + 25 = 80. Divide by 5 games to obtain 16 points."
                ),

                mc(
                    "Five fictional exchange attendance counts are 20, 25, 30, 35 and 150. Which measure best represents a typical event without being strongly affected by the unusually large event?",
                    ["Mean", "Median", "Range"],
                    1,
                    "The median is 30. The mean is 52, which is pulled upward by the unusually large event."
                ),

                tf(
                    "The median is generally as sensitive to extreme values as the mean.",
                    false,
                    "The median depends on ordered positions and is generally more resistant than the mean."
                )
            ],

            cheatSheet: {
                summary:
                    "Mean, median and mode describe central tendency.",

                keyPoints: [
                    "Mean: Arithmetic average.",
                    "Median: Middle of the ordered data.",
                    "Mode: Most frequent value.",
                    "Mean is sensitive to extreme values.",
                    "Median is resistant to extreme values."
                ],

                formulas: [
                    formula(
                        "Sample Mean",
                        "x̄ = Σxᵢ / n",
                        "Calculate the arithmetic average.",
                        [
                            ["x̄", "Sample mean"],
                            ["xᵢ", "An individual observation"],
                            ["Σ", "Sum all observations"],
                            ["n", "Number of observations"]
                        ],
                        "A player scores 12, 18, 20, 20 and 30 points.",
                        [
                            "Inputs: xᵢ = 12, 18, 20, 20, 30; n = 5",
                            "Σxᵢ = 12 + 18 + 20 + 20 + 30 = 100",
                            "x̄ = 100 / 5",
                            "x̄ = 20 points"
                        ],
                        "The player averaged 20 points per game."
                    ),

                    formula(
                        "Median for an Even Sample",
                        "Median = (x₍ₙ/₂₎ + x₍ₙ/₂₊₁₎) / 2",
                        "Find the center of an ordered dataset with an even number of observations.",
                        [
                            ["n", "Number of observations"],
                            ["x₍ⱼ₎", "Observation at sorted position j"]
                        ],
                        "A player scores 10, 15, 19 and 24 points.",
                        [
                            "n = 4",
                            "Middle positions: 2 and 3",
                            "Middle values: 15 and 19",
                            "Median = (15 + 19) / 2 = 17"
                        ],
                        "The middle of the ordered scores is 17 points."
                    )
                ],

                commonMistake:
                    "Sort the observations before finding the median."
            }
        },


        /* ==========================================
           2.2 — MEASURES OF SPREAD
        ========================================== */

        {
            id: "u02-spread",
            number: "2.2",
            title: "Measures of Spread",
            icon: "σ",
            theme: "Player Consistency",

            explanation: `
Measures of spread describe how much observations vary.

Range: Maximum minus minimum.

Interquartile range (IQR): Q3 minus Q1. It describes the spread of the central half of the data.

Variance: Measures squared deviations from the mean.

Sample variance divides the sum of squared deviations by n−1 rather than n. One degree of freedom is used when estimating the sample mean.

Standard deviation is the square root of variance.

Variance has squared measurement units. Standard deviation has the original measurement units.

A larger standard deviation indicates greater variability, not necessarily better performance.
            `.trim(),

            example: `
Player A: 18, 19, 20, 21, 22
Player B: 5, 10, 20, 30, 35

Both players average 20 points.

Player A:
Sample variance = 10 / 4 = 2.5
Sample SD = √2.5 ≈ 1.58 points

Player B:
Sample variance = 650 / 4 = 162.5
Sample SD = √162.5 ≈ 12.75 points

Player A is much more consistent despite having the same mean.
            `.trim(),

            remember:
                "Mean measures center. Standard deviation measures spread. " +
                "Variance has squared units; SD has original units.",

            activity: spreadActivity,

            questions: [
                numeric(
                    "A pitcher records velocities of 88, 92, 95 and 100 mph. Calculate the range.",
                    12,
                    "Range = maximum − minimum = 100 − 88 = 12 mph."
                ),

                mc(
                    "The sample variance of a baseball player's home-run distances is 25 feet². What is the standard deviation?",
                    ["25 feet", "5 feet", "5 feet²", "625 feet"],
                    1,
                    "SD = √25 = 5 feet. Standard deviation uses the original units."
                ),

                tf(
                    "Two players with the same mean must have the same standard deviation.",
                    false,
                    "The mean measures center, while SD measures variability. Equal means do not imply equal spread."
                )
            ],

            cheatSheet: {
                summary:
                    "Spread measures variability and consistency.",

                keyPoints: [
                    "Range uses only the extreme observations.",
                    "IQR describes the central half of the data.",
                    "Sample variance divides by n−1.",
                    "Population variance divides by N.",
                    "Standard deviation is always nonnegative."
                ],

                formulas: [
                    formula(
                        "Range",
                        "Range = Maximum − Minimum",
                        "Measure the full spread of a dataset.",
                        [
                            ["Maximum", "Largest observation"],
                            ["Minimum", "Smallest observation"]
                        ],
                        "Pitch velocities range from 88 to 100 mph.",
                        [
                            "Maximum = 100; Minimum = 88",
                            "Range = 100 − 88 = 12 mph"
                        ],
                        "The fastest and slowest pitches differ by 12 mph."
                    ),

                    formula(
                        "Interquartile Range",
                        "IQR = Q3 − Q1",
                        "Measure the spread of the central 50% of observations.",
                        [
                            ["Q3", "Third quartile"],
                            ["Q1", "First quartile"]
                        ],
                        "A pitch dataset has Q1 = 91 and Q3 = 97 mph.",
                        [
                            "IQR = 97 − 91",
                            "IQR = 6 mph"
                        ],
                        "The middle half of the velocities spans 6 mph."
                    ),

                    formula(
                        "Sample Variance",
                        "s² = Σ(xᵢ − x̄)² / (n − 1)",
                        "Measure squared variability in a sample.",
                        [
                            ["s²", "Sample variance"],
                            ["xᵢ", "Individual observation"],
                            ["x̄", "Sample mean"],
                            ["Σ", "Sum"],
                            ["n", "Sample size"]
                        ],
                        "Scores: 18, 19, 20, 21, 22.",
                        [
                            "x̄ = 20; n = 5",
                            "Deviations: −2, −1, 0, 1, 2",
                            "Squared deviations: 4, 1, 0, 1, 4",
                            "Sum of squared deviations = 10",
                            "s² = 10 / (5 − 1) = 2.5 points²"
                        ],
                        "The sample variance is 2.5 squared points."
                    ),

                    formula(
                        "Sample Standard Deviation",
                        "s = √s²",
                        "Express variability in the original measurement units.",
                        [
                            ["s", "Sample standard deviation"],
                            ["s²", "Sample variance"]
                        ],
                        "The sample variance of game scores is 2.5 points².",
                        [
                            "s² = 2.5",
                            "s = √2.5",
                            "s ≈ 1.58 points"
                        ],
                        "Scores typically vary around the mean on a scale of roughly 1.58 points."
                    ),

                    formula(
                        "Population Variance",
                        "σ² = Σ(xᵢ − μ)² / N",
                        "Calculate variance when the data constitute the entire population.",
                        [
                            ["σ²", "Population variance"],
                            ["xᵢ", "Population observation"],
                            ["μ", "Population mean"],
                            ["N", "Population size"],
                            ["Σ", "Sum"]
                        ],
                        "Treat all five scores, 18 through 22, as the entire population of interest.",
                        [
                            "μ = 20; N = 5",
                            "Sum of squared deviations = 10",
                            "σ² = 10 / 5 = 2 points²"
                        ],
                        "The population variance is 2 squared points."
                    ),

                    formula(
                        "Population Standard Deviation",
                        "σ = √σ²",
                        "Express population variability in original units.",
                        [
                            ["σ", "Population standard deviation"],
                            ["σ²", "Population variance"]
                        ],
                        "The population variance is 2 points².",
                        [
                            "σ = √2",
                            "σ ≈ 1.41 points"
                        ],
                        "The population SD is approximately 1.41 points."
                    )
                ],

                commonMistake:
                    "Do not confuse variance with standard deviation or use n instead of n−1 for ordinary sample variance."
            }
        },


        /* ==========================================
           2.3 — QUARTILES & PERCENTILES
        ========================================== */

        {
            id: "u02-quartiles",
            number: "2.3",
            title: "Quartiles and Percentiles",
            icon: "Q₁",
            theme: "Baseball Pitching",

            explanation: `
Quartiles divide ordered data into approximately four equal portions.

Q1 is the first quartile, corresponding to the 25th percentile.

Q2 is the median, corresponding to the 50th percentile.

Q3 is the third quartile, corresponding to the 75th percentile.

A percentile describes a value's position relative to a distribution.

The five-number summary contains the minimum, Q1, median, Q3 and maximum.

This lesson uses the median-of-halves method. For an odd sample size, exclude the overall median from the lower and upper halves.

Software may use different quartile conventions, so small differences in calculated quartiles are possible.
            `.trim(),

            example: `
Fastball velocities:

88, 90, 92, 94, 95, 96, 98, 100 mph

Lower half: 88, 90, 92, 94
Q1 = (90 + 92) / 2 = 91

Median = (94 + 95) / 2 = 94.5

Upper half: 95, 96, 98, 100
Q3 = (96 + 98) / 2 = 97

Five-number summary:

88, 91, 94.5, 97, 100

IQR = 97 − 91 = 6 mph.
            `.trim(),

            remember:
                "Quartiles describe ordered position. A percentile rank is not the same thing as a percentage score.",

            activity: quartileActivity,

            questions: [
                numeric(
                    "Using the median-of-halves method, find Q1 for the velocities 88, 90, 92, 94, 95, 96, 98 and 100.",
                    91,
                    "The lower half is 88, 90, 92, 94. Its median is (90 + 92) / 2 = 91."
                ),

                mc(
                    "A player's exit velocity is at the 90th percentile. What does this mean?",
                    [
                        "The player hits the ball at 90 mph",
                        "The player hits successfully 90% of the time",
                        "The velocity is at or above approximately 90% of the reference distribution"
                    ],
                    2,
                    "Percentiles describe relative position within a distribution, not a raw measurement or success percentage."
                ),

                numeric(
                    "If Q1 = 91 mph and Q3 = 97 mph, what is the IQR?",
                    6,
                    "IQR = Q3 − Q1 = 97 − 91 = 6 mph."
                )
            ],

            cheatSheet: {
                summary:
                    "Quartiles and percentiles summarize relative position.",

                keyPoints: [
                    "Q1: Approximately 25% of observations are at or below it.",
                    "Q2: Median, or 50th percentile.",
                    "Q3: Approximately 75th percentile.",
                    "Five-number summary: Min, Q1, median, Q3, max.",
                    "Quartile calculations depend on the chosen convention."
                ],

                formulas: [
                    formula(
                        "Median-of-Halves Quartiles",
                        "Q1 = median(lower half); Q3 = median(upper half)",
                        "Calculate quartiles from sorted observations.",
                        [
                            ["Q1", "First quartile"],
                            ["Q3", "Third quartile"]
                        ],
                        "Velocities: 88, 90, 92, 94, 95, 96, 98, 100.",
                        [
                            "Lower half: 88, 90, 92, 94",
                            "Q1 = (90 + 92) / 2 = 91",
                            "Upper half: 95, 96, 98, 100",
                            "Q3 = (96 + 98) / 2 = 97"
                        ],
                        "The central half of the data lies approximately between 91 and 97 mph."
                    )
                ],

                commonMistake:
                    "Do not confuse being in the 90th percentile with obtaining a score of 90%."
            }
        },


        /* ==========================================
           2.4 — OUTLIERS
        ========================================== */

        {
            id: "u02-outliers",
            number: "2.4",
            title: "Identifying Outliers",
            icon: "!",
            theme: "Exchange Attendance",

            explanation: `
An outlier is an observation unusually far from the rest of the distribution.

The 1.5 × IQR rule identifies potential outliers.

First calculate the interquartile range.

Then calculate a lower and upper fence.

Observations strictly below the lower fence or strictly above the upper fence are flagged.

In a modified boxplot, whiskers extend to the most extreme observed values that remain inside the fences.

The fences themselves are not necessarily observed values.

Outliers should be investigated, not automatically deleted.
            `.trim(),

            example: `
Basketball scores:

15, 17, 18, 19, 20, 21, 22, 23, 60

Q1 = 17.5
Q3 = 22.5
IQR = 5

Lower fence = 17.5 − 1.5(5) = 10
Upper fence = 22.5 + 1.5(5) = 30

Because 60 exceeds 30, it is a potential outlier.

The upper whisker ends at 23, not 30.
            `.trim(),

            remember:
                "Fences are calculated boundaries. Whiskers end at actual non-outlier observations.",

            activity: outlierActivity,

            questions: [
                numeric(
                    "A fictional chapter has Q1 = 30 and Q3 = 50 for exchange attendance. Calculate the upper outlier fence.",
                    80,
                    "IQR = 50 − 30 = 20. Upper fence = 50 + 1.5(20) = 80."
                ),

                mc(
                    "An upper fence is 80. Observed attendance values include 65, 78 and 100. Where should the upper whisker of a modified boxplot end?",
                    ["78", "80", "100"],
                    0,
                    "The whisker ends at the largest observed value inside the fence, which is 78. The value 100 is flagged as an outlier."
                ),

                tf(
                    "Every observation identified as an outlier must be removed before analysis.",
                    false,
                    "Outliers may be valid observations. Investigate their source and determine whether removal is justified."
                )
            ],

            cheatSheet: {
                summary:
                    "Use the 1.5 × IQR rule to identify potential outliers.",

                keyPoints: [
                    "Calculate Q1, Q3 and IQR first.",
                    "Values strictly outside the fences are flagged.",
                    "Whiskers end at observed non-outliers.",
                    "Investigate unusual observations before removing them."
                ],

                formulas: [
                    formula(
                        "Outlier Fences",
                        "Lower = Q1 − 1.5(IQR)\nUpper = Q3 + 1.5(IQR)",
                        "Identify potentially unusual observations.",
                        [
                            ["Q1", "First quartile"],
                            ["Q3", "Third quartile"],
                            ["IQR", "Q3 − Q1"],
                            ["1.5", "Conventional fence multiplier"]
                        ],
                        "Basketball scores have Q1 = 17.5, Q3 = 22.5 and an observed score of 60.",
                        [
                            "IQR = 22.5 − 17.5 = 5",
                            "1.5 × 5 = 7.5",
                            "Lower = 17.5 − 7.5 = 10",
                            "Upper = 22.5 + 7.5 = 30",
                            "60 > 30"
                        ],
                        "The 60-point performance is a potential outlier."
                    )
                ],

                commonMistake:
                    "An observation exactly equal to a fence is not outside that fence."
            }
        },


        /* ==========================================
           2.5 — DISTRIBUTION SHAPE
        ========================================== */

        {
            id: "u02-shape",
            number: "2.5",
            title: "Distribution Shape",
            icon: "∿",
            theme: "Sports Performance",

            explanation: `
A distribution describes how observations are spread across possible values.

Symmetric distributions have approximately balanced sides.

Right-skewed distributions have a longer tail toward larger values.

Left-skewed distributions have a longer tail toward smaller values.

Unimodal distributions have one prominent peak.

Bimodal distributions have two prominent peaks.

Multimodal distributions have several peaks.

Uniform distributions have relatively similar frequencies across their range.

Describe a numerical distribution using shape, center, spread and unusual observations.

The mean is typically pulled toward the longer tail, while the median is more resistant.
            `.trim(),

            example: `
Imagine a hypothetical dataset of athlete salaries.

Most athletes earn amounts near the lower end of the distribution, but a small number of stars earn extremely high salaries.

The long tail extends toward higher salaries.

This is a right-skewed distribution.

The mean salary may be substantially higher than the median salary, making the median a useful description of typical earnings.
            `.trim(),

            remember:
                "Name the skew according to the direction of the long tail, not the location of the tallest bars.",

            activity: shapeActivity,

            questions: [
                mc(
                    "Most players in a hypothetical league earn relatively modest salaries, but a few earn extremely large salaries. What is the likely distribution shape?",
                    ["Left-skewed", "Right-skewed", "Uniform"],
                    1,
                    "The unusually large salaries create a long right tail."
                ),

                tf(
                    "A right-skewed distribution is named for the side containing most observations.",
                    false,
                    "Skewness is named for the direction of the longer tail."
                ),

                mc(
                    "A race-time histogram has two clearly separated peaks. What is the best description?",
                    ["Unimodal", "Uniform", "Bimodal", "Necessarily symmetric"],
                    2,
                    "Bimodal means the distribution has two prominent peaks, potentially reflecting different groups."
                )
            ],

            cheatSheet: {
                summary:
                    "Describe distributions using shape, center, spread and unusual observations.",

                keyPoints: [
                    "Symmetric: Approximately balanced sides.",
                    "Right skew: Long right tail; mean often above median.",
                    "Left skew: Long left tail; mean often below median.",
                    "Unimodal: One peak.",
                    "Bimodal: Two peaks.",
                    "Median and IQR are resistant summaries for skewed data."
                ],

                example:
                    "A salary distribution with a few very highly paid stars is often right-skewed.",

                commonMistake:
                    "The usual mean-versus-median relationship is a descriptive guideline, not an absolute mathematical rule for every distribution."
            }
        },


        /* ==========================================
           2.6 — CATEGORICAL VISUALIZATION
        ========================================== */

        {
            id: "u02-categorical-graphs",
            number: "2.6",
            title: "Categorical Data Visualization",
            icon: "▥",
            theme: "UW Greek Life",

            explanation: `
Categorical data describe membership in groups.

A bar chart displays counts or proportions for categories.

Bars are separated because categories are distinct labels.

A pie chart displays mutually exclusive parts of a single meaningful whole.

Pie slices should represent categories whose proportions sum to 100%.

If respondents can select several categories, their percentages may sum to more than 100%.

A bar chart is appropriate for multiple-response data.

Bar charts should generally start their numerical axis at zero to avoid misleading comparisons.
            `.trim(),

            example: `
A fictional survey asks 40 fraternity members which events they have attended.

32 select exchanges.
25 select darties.
18 select GADs.
20 select game nights.

The total is 95 selections, not 40 individuals.

Members can select multiple events.

Use a bar chart rather than a pie chart.

If instead each member selects exactly one favorite event, a pie chart could represent the proportions of the 40 respondents.
            `.trim(),

            remember:
                "Bar charts compare categories. Pie charts display exclusive parts of a whole.",

            activity: categoricalActivity,

            questions: [
                mc(
                    "Students report every fraternity event type they have attended. They may choose several. Which graph is most appropriate?",
                    ["Pie chart", "Bar chart", "Histogram"],
                    1,
                    "The responses overlap, so a bar chart can display each category independently."
                ),

                tf(
                    "A standard pie chart is appropriate when overlapping categories total 150% of respondents.",
                    false,
                    "A pie chart represents non-overlapping parts of a whole totaling 100%."
                ),

                numeric(
                    "In a single-choice survey, 16 of 40 members select exchanges as their favorite event. Enter the percentage, without the percent sign.",
                    40,
                    "16 / 40 × 100 = 40%."
                )
            ],

            cheatSheet: {
                summary:
                    "Use categorical graphs to compare groups or parts of a whole.",

                keyPoints: [
                    "Bar chart: Counts or proportions for categories.",
                    "Pie chart: Exclusive categories representing a whole.",
                    "Multiple-response survey: Prefer a bar chart.",
                    "Label the category axis and the count or proportion axis."
                ],

                formulas: [
                    formula(
                        "Category Percentage",
                        "Percentage = (c / n) × 100%",
                        "Calculate the percentage of observations in a category.",
                        [
                            ["c", "Category count"],
                            ["n", "Total number of respondents"]
                        ],
                        "16 of 40 members choose exchanges as their favorite.",
                        [
                            "c = 16; n = 40",
                            "16 / 40 = 0.4",
                            "0.4 × 100% = 40%"
                        ],
                        "40% of respondents selected exchanges."
                    )
                ],

                commonMistake:
                    "For a multiple-response survey, category percentages need not sum to 100%."
            }
        },


        /* ==========================================
           2.7 — NUMERICAL VISUALIZATION
        ========================================== */

        {
            id: "u02-numerical-graphs",
            number: "2.7",
            title: "Numerical Data Visualization",
            icon: "▤",
            theme: "Basketball Analytics",

            explanation: `
A dot plot displays individual numerical observations as points.

A histogram groups numerical observations into adjacent intervals called bins.

For equal-width frequency bins, bar heights represent frequencies. In a density histogram, bar area represents proportion.

A density plot provides a smoothed estimate of a numerical distribution. The total area under a probability density is one.

A boxplot displays the median, quartiles, whiskers and potential outliers.

Side-by-side boxplots are especially useful for comparing numerical distributions across categorical groups.

A bar chart showing only group averages does not reveal the full distribution of each group.
            `.trim(),

            example: `
Suppose four UW intramural basketball teams each have player scoring data.

The goal is to compare their distributions, including variability and unusual performances.

A bar chart showing each team's average score is insufficient.

Use side-by-side boxplots with a common numerical scale.

The graph should allow comparison of medians, IQRs, overall spread and potential outliers.
            `.trim(),

            remember:
                "Comparing distributions requires information about more than just their averages.",

            activity: numericalActivity,

            questions: [
                mc(
                    "You want to compare the distributions of game scores for four intramural basketball teams. Which graph is best?",
                    [
                        "A pie chart",
                        "A bar chart of four means",
                        "Side-by-side boxplots",
                        "A geographic map"
                    ],
                    2,
                    "Side-by-side boxplots display center, spread and potential outliers for each team."
                ),

                tf(
                    "A histogram is designed primarily for categorical data such as fraternity names.",
                    false,
                    "Histograms display numerical data grouped into numerical intervals. Bar charts are appropriate for fraternity names."
                ),

                mc(
                    "Which graph best preserves the exact individual observations in a small numerical dataset?",
                    ["Dot plot", "Pie chart", "Bar chart of means"],
                    0,
                    "Each observation is represented by a dot, with repeated values stacked."
                )
            ],

            cheatSheet: {
                summary:
                    "Numerical graphs describe distributions, variability and individual values.",

                keyPoints: [
                    "Dot plot: Individual observations.",
                    "Histogram: Frequencies or density across numerical bins.",
                    "Density plot: Smoothed distribution.",
                    "Boxplot: Quartiles, median, whiskers and outliers.",
                    "Side-by-side boxplots: Compare group distributions.",
                    "Use comparable scales when comparing groups."
                ],

                example:
                    "Compare player scoring distributions across four teams using side-by-side boxplots rather than a bar chart of average scores.",

                commonMistake:
                    "Histograms represent numerical intervals; bar charts represent categorical labels."
            }
        },


        /* ==========================================
           2.8 — RELATIONSHIPS & TRENDS
        ========================================== */

        {
            id: "u02-relationships",
            number: "2.8",
            title: "Relationships and Trends",
            icon: "↗",
            theme: "Baseball & Football",

            explanation: `
A scatterplot displays the relationship between two numerical variables.

Each point represents one observational unit.

The explanatory variable generally appears on the horizontal axis.

The response variable generally appears on the vertical axis.

A grouped scatterplot adds a categorical variable through different colors or symbols.

A time-series graph displays observations in chronological order.

Sequential observations may be connected to emphasize changes over time.

Ordinary scatterplot observations should not be connected merely because they appear next to one another.
            `.trim(),

            example: `
Question 1:
Do baseball players with more home runs also record more RBIs?

Use a scatterplot.

Question 2:
How has a team's annual win total changed over five years?

Use a time-series graph.

Question 3:
How is training time related to performance across two football teams?

Use a grouped scatterplot with a legend identifying the teams.
            `.trim(),

            remember:
                "Scatterplots show relationships. Time-series graphs show changes across chronological observations.",

            activity: relationshipActivity,

            questions: [
                mc(
                    "An analyst records training hours and final performance scores for athletes from two teams. Which graph best displays all three variables?",
                    ["Grouped scatterplot", "Pie chart", "Single boxplot"],
                    0,
                    "The two numerical variables form the axes, while colors or symbols identify the categorical team variable."
                ),

                mc(
                    "An analyst wants to display a baseball team's annual win totals from 2000 through 2025. Which graph is best?",
                    ["Histogram", "Time-series graph", "Pie chart"],
                    1,
                    "A time-series graph preserves chronological order and reveals changes over time."
                ),

                tf(
                    "Every point in an ordinary scatterplot should be connected to the next point by a line.",
                    false,
                    "Connecting unrelated observational units can imply a sequence that does not exist."
                )
            ],

            cheatSheet: {
                summary:
                    "Choose graphs based on whether the goal is association, grouping or change over time.",

                keyPoints: [
                    "Scatterplot: Two numerical variables.",
                    "Grouped scatterplot: Two numerical variables plus a group.",
                    "Time series: Numerical measurements over time.",
                    "Explanatory variable generally goes on x-axis.",
                    "Response variable generally goes on y-axis.",
                    "Include labels, units and legends."
                ],

                example:
                    "Home runs versus RBIs: Scatterplot. Annual wins: Time series. Training hours versus performance by team: Grouped scatterplot.",

                commonMistake:
                    "Do not substitute a line graph for a grouped scatterplot when individual observations are not sequential."
            }
        },


        /* ==========================================
           2.9 — SELECTING GRAPHS
        ========================================== */

        {
            id: "u02-graph-selection",
            number: "2.9",
            title: "Choosing the Correct Graph",
            icon: "⊞",
            theme: "Exam Recovery",

            explanation: `
Choose a graph by identifying the data types and the research objective.

One categorical variable:
Bar chart, or pie chart for exclusive parts of a whole.

One numerical variable:
Histogram, dot plot, density plot or boxplot.

Numerical distributions across several groups:
Side-by-side boxplots or comparable histograms.

Two numerical variables:
Scatterplot.

Two numerical variables plus a categorical group:
Grouped scatterplot.

Numerical observations across time:
Time-series graph.

Geographic positions:
Spatial map.

Two categorical variables:
Two-way table, grouped bar chart or proportional stacked bar chart.

A graph should display the information needed to answer the question, not merely summarize whatever data are easiest to plot.
            `.trim(),

            example: `
A Magic: The Gathering club records:

Deck archetype
Number of wins
Game duration
Tournament date
Tournament location

To compare deck archetype frequencies:
Bar chart.

To compare game duration distributions by archetype:
Side-by-side boxplots.

To compare game duration and win counts:
Scatterplot, using suitable comparable observational units.

To show tournament locations:
Spatial map.

The same dataset can support several different graphs depending on the question.
            `.trim(),

            remember:
                "Identify variable types AND the purpose of the visualization before choosing a graph.",

            activity: graphSelectionActivity,

            questions: [
                mc(
                    "Students can report multiple majors. Which graph should display the number reporting each major?",
                    ["Pie chart", "Bar chart", "Boxplot"],
                    1,
                    "The major categories may overlap. A bar chart does not require mutually exclusive categories."
                ),

                mc(
                    "A researcher records the locations of successful fishing catches across a lake. The goal is to show where the fish were caught. Which display is most appropriate?",
                    ["Time-series graph", "Pie chart", "Spatial map", "Histogram"],
                    2,
                    "A spatial map preserves geographic locations. A bar chart of totals would not show the actual positions."
                ),

                mc(
                    "You want to compare the complete distributions of GPAs in four statistics classes. Which display is most appropriate?",
                    ["Four bars representing average GPA", "Side-by-side boxplots", "Pie chart"],
                    1,
                    "Side-by-side boxplots preserve information about the center and spread of each class. Bars of means do not."
                )
            ],

            cheatSheet: {
                summary:
                    "Match the visualization to the research goal and variable types.",

                keyPoints: [
                    "One categorical variable → Bar chart.",
                    "Exclusive categories forming a whole → Pie chart or bar chart.",
                    "One numerical variable → Histogram, dot plot or boxplot.",
                    "Compare numerical distributions across groups → Side-by-side boxplots.",
                    "Two numerical variables → Scatterplot.",
                    "Two numerical variables plus group → Grouped scatterplot.",
                    "Changes over time → Time-series graph.",
                    "Geographic positions → Spatial map.",
                    "Two categorical variables → Two-way table or grouped bars."
                ],

                commonMistake:
                    "A graph of group averages cannot fully describe the distributions within those groups."
            }
        },


        /* ==========================================
           2.10 — TWO-WAY TABLES
        ========================================== */

        {
            id: "u02-two-way-tables",
            number: "2.10",
            title: "Two-Way Tables",
            icon: "▦",
            theme: "Baseball Batting",

            explanation: `
A two-way table summarizes the relationship between two categorical variables.

Each cell contains the count for a combination of categories.

Marginal totals appear at the ends of rows and columns.

A joint proportion divides a cell count by the grand total.

A marginal proportion divides a row or column total by the grand total.

A conditional proportion restricts the denominator to a specified group.

Conditional proportions are useful for comparing outcomes across groups of different sizes.

The conditioning event determines the denominator.
            `.trim(),

            example: `
                         Hit     No hit     Total

Left-handed              30        70        100
Right-handed             20        80        100

Total                    50       150        200

Joint proportion of a hit against a left-handed pitcher:

30 / 200 = .15

Marginal proportion of hits:

50 / 200 = .25

Proportion of hits given a left-handed pitcher:

30 / 100 = .30

Proportion of left-handed pitchers given a hit:

30 / 50 = .60

Reversing the condition changes the denominator.
            `.trim(),

            remember:
                "The word 'given' tells you which group belongs in the denominator.",

            activity: tableActivity,

            questions: [
                numeric(
                    "In the example table, 30 of 100 at-bats against left-handed pitchers result in hits. Calculate the conditional proportion as a decimal.",
                    0.30,
                    "Restrict the denominator to the 100 at-bats against left-handed pitchers. 30 / 100 = .30."
                ),

                numeric(
                    "Among the 50 total hits, 30 occurred against left-handed pitchers. What proportion of hits occurred against left-handed pitchers?",
                    0.60,
                    "The condition is that a hit occurred. Therefore the denominator is 50, giving 30 / 50 = .60."
                ),

                tf(
                    "P(Hit given Left-handed) must equal P(Left-handed given Hit).",
                    false,
                    "Reversing the conditioning event changes the denominator. In this example, the probabilities are .30 and .60."
                )
            ],

            cheatSheet: {
                summary:
                    "Two-way tables summarize two categorical variables.",

                keyPoints: [
                    "Joint: Specific combination divided by grand total.",
                    "Marginal: Row or column total divided by grand total.",
                    "Conditional: Cell count divided by conditioning group total.",
                    "Conditional probabilities are not generally reversible."
                ],

                formulas: [
                    formula(
                        "Joint Proportion",
                        "P(A and B) = count(A and B) / n",
                        "Calculate the fraction of observations satisfying both categories.",
                        [
                            ["A, B", "Events or categories"],
                            ["n", "Grand total"],
                            ["count(A and B)", "Joint cell count"]
                        ],
                        "30 of 200 at-bats are hits against left-handed pitchers.",
                        [
                            "Joint count = 30",
                            "Grand total = 200",
                            "30 / 200 = .15"
                        ],
                        "15% of all at-bats meet both conditions."
                    ),

                    formula(
                        "Marginal Proportion",
                        "P(A) = count(A) / n",
                        "Calculate the overall proportion belonging to one category.",
                        [
                            ["A", "Category of interest"],
                            ["count(A)", "Category total"],
                            ["n", "Grand total"]
                        ],
                        "50 hits occurred in 200 at-bats.",
                        [
                            "Category total = 50",
                            "Grand total = 200",
                            "50 / 200 = .25"
                        ],
                        "25% of all at-bats resulted in hits."
                    ),

                    formula(
                        "Conditional Proportion",
                        "P(A | B) = count(A and B) / count(B)",
                        "Calculate the proportion satisfying A among observations satisfying B.",
                        [
                            ["A", "Outcome of interest"],
                            ["B", "Conditioning event"],
                            ["count(A and B)", "Count meeting both conditions"],
                            ["count(B)", "Total within the conditioning group"]
                        ],
                        "30 hits occurred in 100 at-bats against left-handed pitchers.",
                        [
                            "A = Hit",
                            "B = Left-handed pitcher",
                            "Joint count = 30",
                            "Conditioning total = 100",
                            "P(Hit | Left-handed) = 30 / 100 = .30"
                        ],
                        "30% of at-bats against left-handed pitchers were hits."
                    )
                ],

                commonMistake:
                    "Do not automatically divide by the grand total when the question asks about a specified subgroup."
            }
        },


        /* ==========================================
           2.11 — CORRELATION
        ========================================== */

        {
            id: "u02-correlation",
            number: "2.11",
            title: "Correlation",
            icon: "r",
            theme: "Baseball Analytics",

            explanation: `
Pearson's correlation coefficient, r, measures the direction and strength of a linear relationship between two numerical variables.

Its value ranges from −1 to +1.

Positive r:
Larger explanatory values tend to correspond to larger response values.

Negative r:
Larger explanatory values tend to correspond to smaller response values.

Values near +1 or −1 indicate a strong linear relationship.

Values near zero indicate little linear association.

Correlation is unitless and symmetric in the two variables.

Correlation is sensitive to unusual observations.

A nonlinear relationship may exist even when correlation is zero.

Correlation does not establish causation.
            `.trim(),

            example: `
Suppose a fictional baseball dataset has a correlation of r = .85 between home runs and RBIs.

This indicates a strong positive linear association.

Players with more home runs tend to record more RBIs.

It does not mean every player follows the same pattern.

It also does not mean that 85% of RBIs are explained by home runs.

We will study that distinction when we introduce R² in the regression unit.
            `.trim(),

            remember:
                "Correlation measures linear association, not causation or the percentage of outcomes explained.",

            activity: correlationActivity,

            questions: [
                mc(
                    "The correlation between two numerical variables is r = −.92. What does this indicate?",
                    [
                        "A strong negative linear relationship",
                        "A weak positive relationship",
                        "No relationship",
                        "A proven causal relationship"
                    ],
                    0,
                    "The negative sign gives the direction. The magnitude of .92 indicates a strong linear association."
                ),

                tf(
                    "A correlation of zero proves that two variables have no relationship of any kind.",
                    false,
                    "Pearson correlation measures linear association. A strong curved relationship can have zero correlation."
                ),

                mc(
                    "If a player's home-run distances are converted from feet to meters, what happens to their correlation with exit velocity?",
                    ["It becomes smaller", "It stays the same", "It becomes larger"],
                    1,
                    "Pearson correlation is unitless and unchanged by a positive linear rescaling of a variable."
                )
            ],

            cheatSheet: {
                summary:
                    "Pearson's r describes the direction and strength of linear association.",

                keyPoints: [
                    "−1 ≤ r ≤ +1.",
                    "Sign indicates direction.",
                    "Absolute magnitude indicates linear strength.",
                    "Correlation is unitless.",
                    "Outliers can strongly affect correlation.",
                    "Zero correlation does not rule out nonlinear relationships."
                ],

                formulas: [
                    formula(
                        "Pearson Correlation",
                        "r = Σ[(xᵢ − x̄)(yᵢ − ȳ)] / √[Σ(xᵢ − x̄)² × Σ(yᵢ − ȳ)²]",
                        "Calculate linear association from paired numerical observations.",
                        [
                            ["r", "Sample correlation"],
                            ["xᵢ, yᵢ", "Paired observations"],
                            ["x̄, ȳ", "Sample means"],
                            ["Σ", "Sum over all observations"]
                        ],
                        "Three hypothetical players have x = 10, 20, 30 home runs and y = 40, 60, 80 RBIs.",
                        [
                            "x̄ = 20; ȳ = 60",
                            "x deviations: −10, 0, 10",
                            "y deviations: −20, 0, 20",
                            "Sum of cross-products = 200 + 0 + 200 = 400",
                            "Sum of squared x deviations = 200",
                            "Sum of squared y deviations = 800",
                            "r = 400 / √(200 × 800)",
                            "r = 400 / 400 = 1"
                        ],
                        "The observations form a perfect positive linear relationship."
                    )
                ],

                commonMistake:
                    "Do not interpret r = .85 as 85% of the variability explained."
            }
        },


        /* ==========================================
           2.12 — INTERPRETING DATA DISPLAYS
        ========================================== */

        {
            id: "u02-interpreting-displays",
            number: "2.12",
            title: "Interpreting Data Displays",
            icon: "◎",
            theme: "Exam Recovery & Sports",

            explanation: `
When interpreting a graph, identify the population or group being described.

Identify the observational unit: what does each point or record represent?

Identify every variable and classify it as numerical or categorical.

Read the axis labels, measurement units and legend.

Describe the overall trend.

If several groups appear, describe the trend within each group and differences between groups.

If the gap between groups changes over time, mention that too.

Distinguish the observed pattern from possible explanations.

Year is numerical when it measures chronological time with meaningful numerical differences.

A graph may suggest explanations without establishing causation.
            `.trim(),

            example: `
A graph displays hypothetical competition record times for two race groups from 2000 through 2020.

Observational unit:
One recorded performance.

Variables:
Year — numerical.
Record time in minutes — numerical.
Competition group — categorical.

Within-group trend:
Both groups' record times decrease.

Between-group comparison:
Group A has lower record times than Group B throughout the graph.

Changing gap:
The difference between the groups becomes smaller over time.

A complete answer includes both the within-group trend and the between-group comparison.
            `.trim(),

            remember:
                "When a graph contains multiple groups, do not describe only the overall trend.",

            activity: trendActivity,

            questions: [
                mc(
                    "A graph displays yearly football scoring averages from 2000 to 2025. How should the variable year be classified?",
                    ["Nominal categorical", "Numerical", "Identifier only"],
                    1,
                    "Year represents chronological time. Differences such as five or ten years are meaningful."
                ),

                mc(
                    "Two race groups both record faster times over time. Group A remains faster, but the gap narrows. Which answer best describes the graph?",
                    [
                        "Both groups improve",
                        "Group A is faster",
                        "Both groups improve, Group A remains faster, and the gap decreases"
                    ],
                    2,
                    "A complete interpretation includes the within-group patterns, between-group difference and changing gap."
                ),

                tf(
                    "A time-series graph showing improved athletic performance proves that improved training technology caused the improvement.",
                    false,
                    "The graph describes a trend. Establishing a causal explanation requires additional evidence."
                )
            ],

            cheatSheet: {
                summary:
                    "Interpret graphical displays systematically and in context.",

                keyPoints: [
                    "Identify the population or group described.",
                    "Identify what each observation represents.",
                    "Name and classify the variables.",
                    "Read the axes, units and legend.",
                    "Describe within-group trends.",
                    "Describe between-group differences.",
                    "Mention whether the gap changes.",
                    "Avoid unsupported causal explanations."
                ],

                example:
                    "Both competition groups become faster over time. Group A remains faster throughout, while the performance gap narrows.",

                commonMistake:
                    "Mentioning only an overall trend can produce an incomplete answer when multiple groups are displayed."
            }
        }
    ]
};

export default unit02;
