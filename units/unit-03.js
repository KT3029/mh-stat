
/* ==================================================
   M.H. STAT
   UNIT 03 — PROBABILITY

   10 lessons
   30 mastery questions
   10 interactive activities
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

function format(value, digits = 3) {
    return Number(value.toFixed(digits));
}

function percent(value) {
    return `${format(value * 100, 2)}%`;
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
    tolerance = 0.001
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
   2. VISUALIZATION HELPERS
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
    surface: "#25252d",
    background: "#17171b",
    text: "#e5e5e9"
};

function svgElement(tag, attributes = {}, text = "") {
    const node = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(
        ([key, value]) => {
            node.setAttribute(key, value);
        }
    );

    if (text !== "") {
        node.textContent = text;
    }

    return node;
}

function chart(height, label) {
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

function svgText(
    svg,
    x,
    y,
    text,
    color = colors.text,
    size = 13,
    anchor = "middle"
) {
    svg.append(
        svgElement("text", {
            x,
            y,
            fill: color,
            "font-size": size,
            "text-anchor": anchor
        }, String(text))
    );
}

function svgLine(
    svg,
    x1,
    y1,
    x2,
    y2,
    color = colors.muted,
    width = 1.5
) {
    svg.append(
        svgElement("line", {
            x1,
            y1,
            x2,
            y2,
            stroke: color,
            "stroke-width": width
        })
    );
}

function svgRect(
    svg,
    x,
    y,
    width,
    height,
    fill,
    stroke = "none"
) {
    svg.append(
        svgElement("rect", {
            x,
            y,
            width,
            height,
            fill,
            stroke,
            rx: 5
        })
    );
}


/* --------------------------------------------------
   Probability bar
-------------------------------------------------- */

function probabilityBar(probability, label) {
    const svg = chart(110, label);

    const width = 460;
    const p = Math.max(0, Math.min(1, probability));

    svgText(svg, 260, 20, label);

    svgRect(
        svg, 30, 35, width, 32,
        colors.grid
    );

    svgRect(
        svg, 30, 35, width * p, 32,
        colors.green
    );

    if (p > 0.12) {
        svgText(
            svg,
            30 + width * p / 2,
            56,
            percent(p)
        );
    }

    svgText(svg, 30, 88, "0", colors.muted);
    svgText(svg, 260, 88, "0.5", colors.muted);
    svgText(svg, 490, 88, "1", colors.muted);

    return svg;
}


/* --------------------------------------------------
   Dice outcome visualizer
-------------------------------------------------- */

function diceChart(selected = []) {
    const svg = chart(150, "Six possible die outcomes");

    for (let i = 1; i <= 6; i++) {
        const x = 20 + (i - 1) * 82;

        const active = selected.includes(i);

        svgRect(
            svg,
            x,
            30,
            65,
            65,
            active ? "#30283e" : colors.surface,
            active ? colors.purple : colors.grid
        );

        svgText(
            svg,
            x + 32.5,
            70,
            i,
            active ? colors.purple : colors.text,
            25
        );
    }

    svgText(
        svg,
        260,
        123,
        `${selected.length} of 6 outcomes selected`,
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Interactive Venn diagram
-------------------------------------------------- */

function vennChart(mode) {
    const svg = chart(280, `Venn diagram: ${mode}`);

    const defs = svgElement("defs");

    const clip = svgElement("clipPath", {
        id: "unit03-venn-clip"
    });

    clip.append(
        svgElement("circle", {
            cx: 205,
            cy: 135,
            r: 90
        })
    );

    defs.append(clip);
    svg.append(defs);

    svgRect(
        svg, 20, 20, 480, 235,
        colors.background,
        colors.grid
    );

    const fillA =
        mode === "union" || mode === "A"
            ? colors.purple
            : colors.surface;

    const fillB =
        mode === "union" || mode === "B"
            ? colors.blue
            : colors.surface;

    svg.append(
        svgElement("circle", {
            cx: 205,
            cy: 135,
            r: 90,
            fill: fillA,
            "fill-opacity": 0.6,
            stroke: colors.purple,
            "stroke-width": 2
        }),

        svgElement("circle", {
            cx: 315,
            cy: 135,
            r: 90,
            fill: fillB,
            "fill-opacity": 0.6,
            stroke: colors.blue,
            "stroke-width": 2
        })
    );

    if (
        mode === "union" ||
        mode === "intersection" ||
        mode === "A" ||
        mode === "B"
    ) {
        svg.append(
            svgElement("circle", {
                cx: 315,
                cy: 135,
                r: 90,
                fill:
                    mode === "intersection" ||
                    mode === "union"
                        ? colors.green
                        : mode === "A"
                            ? colors.purple
                            : colors.blue,

                "fill-opacity": 0.8,
                "clip-path": "url(#unit03-venn-clip)"
            })
        );
    }

    svgText(svg, 155, 65, "Exchange", colors.purple);
    svgText(svg, 365, 65, "Darty", colors.blue);

    svgText(svg, 155, 145, "15", colors.text, 22);
    svgText(svg, 260, 145, "15", colors.text, 22);
    svgText(svg, 365, 145, "10", colors.text, 22);

    svgText(svg, 450, 235, "10", colors.muted, 18);

    svgText(
        svg, 260, 270,
        "Total respondents = 50",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Baseball two-way table
-------------------------------------------------- */

function battingTable(mode) {
    const table = el("table", undefined, "formula-table");

    table.style.width = "100%";

    const rows = [
        ["Pitcher", "Hit", "No hit", "Total"],
        ["Left-handed", 30, 70, 100],
        ["Right-handed", 20, 80, 100],
        ["Total", 50, 150, 200]
    ];

    rows.forEach((row, r) => {
        const tr = document.createElement("tr");

        row.forEach((value, c) => {
            const cell = el(
                r === 0 || c === 0 ? "th" : "td",
                String(value)
            );

            cell.style.textAlign =
                c === 0 ? "left" : "center";

            let highlighted = false;

            if (mode === "hit-given-left") {
                highlighted = r === 1 && c > 0;
            }

            if (mode === "left-given-hit") {
                highlighted = c === 1 && r > 0;
            }

            if (mode === "hit-given-right") {
                highlighted = r === 2 && c > 0;
            }

            if (mode === "overall-hit") {
                highlighted = r === 3 && c > 0;
            }

            if (highlighted) {
                cell.style.background = "#30283e";
                cell.style.color = colors.purple;
            }

            if (
                r === 1 &&
                c === 1 &&
                (
                    mode === "hit-given-left" ||
                    mode === "left-given-hit"
                )
            ) {
                cell.style.background = "#20382d";
                cell.style.color = colors.green;
                cell.style.fontWeight = "bold";
            }

            if (r === 2 && c === 1 &&
                mode === "hit-given-right") {
                cell.style.background = "#20382d";
                cell.style.color = colors.green;
                cell.style.fontWeight = "bold";
            }

            if (r === 3 && c === 1 &&
                mode === "overall-hit") {
                cell.style.background = "#20382d";
                cell.style.color = colors.green;
            }

            tr.append(cell);
        });

        table.append(tr);
    });

    return table;
}


/* --------------------------------------------------
   Baseball probability tree
-------------------------------------------------- */

function probabilityTree(mode = "all") {
    const svg = chart(330, "Baseball probability tree");

    const nodes = [
        {
            x: 45,
            y: 165,
            label: "Start"
        },
        {
            x: 205,
            y: 75,
            label: "Left"
        },
        {
            x: 205,
            y: 245,
            label: "Right"
        }
    ];

    const leaves = [
        {
            x: 375, y: 35,
            label: "Hit",
            probability: ".30",
            joint: ".15",
            path: "left-hit"
        },
        {
            x: 375, y: 115,
            label: "No hit",
            probability: ".70",
            joint: ".35",
            path: "left-nohit"
        },
        {
            x: 375, y: 205,
            label: "Hit",
            probability: ".20",
            joint: ".10",
            path: "right-hit"
        },
        {
            x: 375, y: 285,
            label: "No hit",
            probability: ".80",
            joint: ".40",
            path: "right-nohit"
        }
    ];

    function active(path) {
        return mode === "all" ||
            mode === path ||
            (
                mode === "hits" &&
                path.endsWith("-hit")
            );
    }

    const leftActive =
        active("left-hit") ||
        active("left-nohit");

    const rightActive =
        active("right-hit") ||
        active("right-nohit");

    svgLine(
        svg, 45, 165, 205, 75,
        leftActive ? colors.purple : colors.grid,
        2
    );

    svgLine(
        svg, 45, 165, 205, 245,
        rightActive ? colors.purple : colors.grid,
        2
    );

    svgText(svg, 115, 105, ".50", colors.purple);
    svgText(svg, 115, 230, ".50", colors.purple);

    leaves.forEach((leaf, index) => {
        const parent = index < 2 ? nodes[1] : nodes[2];

        const color = active(leaf.path)
            ? colors.green
            : colors.muted;

        svgLine(
            svg,
            parent.x,
            parent.y,
            leaf.x,
            leaf.y,
            active(leaf.path) ? color : colors.grid,
            2
        );

        svgText(
            svg,
            285,
            (parent.y + leaf.y) / 2 - 8,
            leaf.probability,
            color
        );

        svgText(
            svg,
            385,
            leaf.y + 4,
            leaf.label,
            color,
            12,
            "start"
        );

        svgText(
            svg,
            490,
            leaf.y + 4,
            leaf.joint,
            color,
            14
        );
    });

    nodes.forEach(node => {
        svg.append(
            svgElement("circle", {
                cx: node.x,
                cy: node.y,
                r: 5,
                fill: colors.purple
            })
        );

        svgText(
            svg,
            node.x,
            node.y - 13,
            node.label,
            colors.text
        );
    });

    svgText(
        svg, 490, 14,
        "Joint P", colors.muted, 11
    );

    return svg;
}


/* ==================================================
   3. REUSABLE ACTIVITY BUILDERS
================================================== */

function choiceActivity(title, instructions, choices) {
    return function(container) {
        container.append(
            el("h3", title),
            el("p", instructions)
        );

        const controls = el(
            "div", undefined, "activity-controls"
        );

        const visual = el("div");

        const output = el(
            "div", undefined, "activity-output"
        );

        output.style.whiteSpace = "pre-line";

        output.setAttribute("aria-live", "polite");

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
                visual.append(
                    choices[index].chart()
                );
            }

            output.textContent =
                choices[index].explanation;
        }

        choices.forEach((choice, i) => {
            const button = el(
                "button",
                choice.label,
                "activity-button"
            );

            button.type = "button";

            button.addEventListener(
                "click",
                () => select(i)
            );

            buttons.push(button);
            controls.append(button);
        });

        container.append(controls, visual, output);

        select(0);
    };
}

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

        slider.setAttribute(
            "aria-label",
            config.label
        );

        const visual = el("div");

        const output = el(
            "div", undefined, "activity-output"
        );

        output.style.whiteSpace = "pre-line";
        output.setAttribute("aria-live", "polite");

        function redraw() {
            const value = Number(slider.value);

            valueLabel.textContent =
                `${config.label}: ${value}`;

            visual.replaceChildren();
            output.replaceChildren();

            render(value, visual, output);
        }

        slider.addEventListener("input", redraw);

        container.append(
            valueLabel,
            slider,
            visual,
            output
        );

        redraw();
    };
}


/* ==================================================
   4. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   3.1 — Sample spaces and events
-------------------------------------------------- */

const sampleSpaceActivity = choiceActivity(
    "Explore a Six-Sided Die",
    "A fair six-sided die is rolled during a Warhammer game. Select an event to reveal which outcomes belong to it.",

    [
        {
            label: "Sample space",
            explanation:
                "S = {1, 2, 3, 4, 5, 6}\n\n" +
                "The sample space contains every possible outcome.",
            chart: () => diceChart([1, 2, 3, 4, 5, 6])
        },
        {
            label: "Even number",
            explanation:
                "A = {2, 4, 6}\n\n" +
                "Three outcomes satisfy the event.",
            chart: () => diceChart([2, 4, 6])
        },
        {
            label: "At least 5",
            explanation:
                "B = {5, 6}\n\n" +
                "At least 5 includes both 5 and 6.",
            chart: () => diceChart([5, 6])
        },
        {
            label: "Roll a 6",
            explanation:
                "C = {6}\n\n" +
                "This event contains one possible outcome.",
            chart: () => diceChart([6])
        },
        {
            label: "Roll a 7",
            explanation:
                "D = ∅\n\n" +
                "A six-sided die cannot produce a 7.",
            chart: () => diceChart([])
        }
    ]
);


/* --------------------------------------------------
   3.2 — Free-throw simulation
-------------------------------------------------- */

function basicProbabilityActivity(container) {
    container.append(
        el("h3", "Free-Throw Simulation"),

        el(
            "p",
            "Simulate a basketball player whose probability of making each independent free throw is 80%. Compare the observed success proportion with the underlying model."
        )
    );

    let attempts = 0;
    let made = 0;

    const p = 0.8;

    const controls = el(
        "div", undefined, "activity-controls"
    );

    const visual = el("div");

    const output = el(
        "div", undefined, "activity-output"
    );

    output.style.whiteSpace = "pre-line";
    output.setAttribute("aria-live", "polite");

    function redraw() {
        visual.replaceChildren();

        visual.append(
            probabilityBar(
                p,
                "Underlying probability = 80%"
            )
        );

        if (attempts > 0) {
            visual.append(
                probabilityBar(
                    made / attempts,
                    "Observed proportion"
                )
            );
        }

        output.textContent =
            `Attempts: ${attempts}\n` +
            `Made: ${made}\n` +
            `Missed: ${attempts - made}\n\n` +
            `Underlying probability: ${p}\n` +
            `Observed proportion: ${
                attempts > 0
                    ? format(made / attempts)
                    : "Not yet available"
            }\n\n` +
            "Larger samples tend to produce proportions closer to the underlying probability, although individual simulations can fluctuate.";
    }

    [1, 10, 100, 1000].forEach(count => {
        const button = el(
            "button",
            `Shoot ${count}`,
            "activity-button"
        );

        button.type = "button";

        button.addEventListener("click", () => {
            for (let i = 0; i < count; i++) {
                attempts++;

                if (Math.random() < p) {
                    made++;
                }
            }

            redraw();
        });

        controls.append(button);
    });

    const reset = el(
        "button", "Reset", "activity-button"
    );

    reset.type = "button";

    reset.addEventListener("click", () => {
        attempts = 0;
        made = 0;
        redraw();
    });

    controls.append(reset);

    container.append(controls, visual, output);

    redraw();
}


/* --------------------------------------------------
   3.3 — Complement rule
-------------------------------------------------- */

const complementActivity = sliderActivity(
    "At Least One Made Free Throw",

    "The player makes each independent free throw with probability 0.80. Change the number of attempts.",

    {
        min: 1,
        max: 10,
        value: 3,
        label: "Number of attempts"
    },

    (n, visual, output) => {
        const miss = 0.2;
        const none = miss ** n;
        const atLeastOne = 1 - none;

        visual.append(
            probabilityBar(
                none,
                "Probability of missing every attempt"
            ),

            probabilityBar(
                atLeastOne,
                "Probability of at least one make"
            )
        );

        output.textContent =
            "P(Miss) = 1 − .80 = .20\n\n" +
            `P(No makes) = .20^${n}\n` +
            `P(No makes) = ${format(none, 10)}\n\n` +
            `P(At least one make) = 1 − .20^${n}\n` +
            `= ${format(atLeastOne, 10)}\n` +
            `≈ ${percent(atLeastOne)}\n\n` +
            "Calculating the complement is easier than listing every possible sequence containing at least one success.";
    }
);


/* --------------------------------------------------
   3.4 — Addition rule
-------------------------------------------------- */

const additionActivity = choiceActivity(
    "Exchange or Darty?",

    "In a fictional survey of 50 members, 30 attended an exchange, 25 attended a darty, and 15 attended both.",

    [
        {
            label: "Exchange",
            explanation:
                "P(A) = 30/50 = .60\n\n" +
                "Include the 15 exchange-only members and the 15 who attended both.",
            chart: () => vennChart("A")
        },
        {
            label: "Darty",
            explanation:
                "P(B) = 25/50 = .50\n\n" +
                "Include the 10 darty-only members and the 15 who attended both.",
            chart: () => vennChart("B")
        },
        {
            label: "AND",
            explanation:
                "P(A ∩ B) = 15/50 = .30\n\n" +
                "The intersection includes only members who attended both events.",
            chart: () => vennChart("intersection")
        },
        {
            label: "OR",
            explanation:
                "P(A ∪ B) = .60 + .50 − .30\n" +
                "= .80\n\n" +
                "40 of the 50 members attended at least one event. Subtract the overlap because it was counted twice.",
            chart: () => vennChart("union")
        }
    ]
);


/* --------------------------------------------------
   3.5 — Mutually exclusive events
-------------------------------------------------- */

const exclusiveActivity = choiceActivity(
    "Can Both Events Happen?",

    "Compare events from a single randomly drawn Magic: The Gathering card or a single sports outcome.",

    [
        {
            label: "Land and nonland",
            explanation:
                "Mutually exclusive.\n\n" +
                "A card classified as a land cannot simultaneously be classified as a nonland. The intersection is empty."
        },
        {
            label: "Red and blue",
            explanation:
                "Not necessarily mutually exclusive.\n\n" +
                "A multicolored MTG card can be both red and blue."
        },
        {
            label: "Hit and no hit",
            explanation:
                "Mutually exclusive.\n\n" +
                "An at-bat either results in a hit or does not result in a hit."
        },
        {
            label: "Hit and home run",
            explanation:
                "Not mutually exclusive.\n\n" +
                "Every home run is also a hit, so the two events overlap."
        },
        {
            label: "Two independent dice rolls",
            explanation:
                "Independent but not mutually exclusive.\n\n" +
                "Rolling a six on the first die and rolling a six on the second die can both happen."
        }
    ]
);


/* --------------------------------------------------
   3.6 — Conditional probability
-------------------------------------------------- */

const conditionalActivity = choiceActivity(
    "Find the Correct Denominator",

    "Use the same 200-at-bat baseball dataset from Unit 2. Notice how the condition changes the relevant group.",

    [
        {
            label: "Hit given left",
            chart: () => battingTable("hit-given-left"),

            explanation:
                "P(Hit | Left) = 30/100 = .30\n\n" +
                "The condition restricts the denominator to the 100 at-bats against left-handed pitchers."
        },
        {
            label: "Left given hit",
            chart: () => battingTable("left-given-hit"),

            explanation:
                "P(Left | Hit) = 30/50 = .60\n\n" +
                "Now the condition restricts the denominator to the 50 successful hits."
        },
        {
            label: "Hit given right",
            chart: () => battingTable("hit-given-right"),

            explanation:
                "P(Hit | Right) = 20/100 = .20\n\n" +
                "Restrict the denominator to right-handed pitchers."
        },
        {
            label: "Overall hit",
            chart: () => battingTable("overall-hit"),

            explanation:
                "P(Hit) = 50/200 = .25\n\n" +
                "There is no conditioning group, so the denominator is the entire dataset."
        }
    ]
);


/* --------------------------------------------------
   3.7 — Multiplication rule
-------------------------------------------------- */

const multiplicationActivity = choiceActivity(
    "Drawing Two Lands",

    "A hypothetical 60-card MTG deck contains 24 lands and 36 nonlands. Compare two draws with and without replacement.",

    [
        {
            label: "With replacement",

            explanation:
                "First land: 24/60 = .40\n" +
                "Second land: 24/60 = .40\n\n" +
                "P(Two lands) = (24/60)(24/60)\n" +
                "= .16\n\n" +
                "Replacing and randomly mixing the first card restores the original probabilities.",

            chart: () => probabilityBar(
                (24 / 60) ** 2,
                "Probability of two lands"
            )
        },
        {
            label: "Without replacement",

            explanation:
                "First land: 24/60\n" +
                "Second land given first land: 23/59\n\n" +
                "P(Two lands) = (24/60)(23/59)\n" +
                `≈ ${format((24 / 60) * (23 / 59), 4)}\n\n` +
                "Removing the first land changes both the numerator and denominator.",

            chart: () => probabilityBar(
                (24 / 60) * (23 / 59),
                "Probability of two lands"
            )
        },
        {
            label: "Land then nonland",

            explanation:
                "First land: 24/60\n" +
                "Second nonland given first land: 36/59\n\n" +
                "P(Land then nonland) = (24/60)(36/59)\n" +
                `≈ ${format((24 / 60) * (36 / 59), 4)}\n\n` +
                "The first card was a land, so all 36 nonlands remain.",

            chart: () => probabilityBar(
                (24 / 60) * (36 / 59),
                "Probability of land then nonland"
            )
        }
    ]
);


/* --------------------------------------------------
   3.8 — Independence laboratory
-------------------------------------------------- */

const independenceActivity = sliderActivity(
    "Does the Pitcher Affect Hit Probability?",

    "Keep the overall probability of facing a left-handed pitcher at 50%. Keep the hit probability against right-handed pitchers at 20%. Adjust the hit probability against left-handed pitchers.",

    {
        min: 0,
        max: 100,
        value: 30,
        label: "Hit probability against left-handed pitchers (%)"
    },

    (value, visual, output) => {
        const left = 0.5;
        const hitGivenLeft = value / 100;
        const hitGivenRight = 0.2;

        const hit =
            left * hitGivenLeft +
            (1 - left) * hitGivenRight;

        const joint = left * hitGivenLeft;
        const independentJoint = left * hit;

        const independent =
            Math.abs(joint - independentJoint) < 0.000001;

        visual.append(
            probabilityBar(
                hitGivenLeft,
                "P(Hit | Left)"
            ),

            probabilityBar(
                hit,
                "P(Hit)"
            )
        );

        output.textContent =
            `P(Hit | Left) = ${format(hitGivenLeft)}\n` +
            `P(Hit) = ${format(hit)}\n\n` +
            `P(Left ∩ Hit) = ${format(joint)}\n` +
            `P(Left) × P(Hit) = ${format(independentJoint)}\n\n` +
            (
                independent
                    ? "Independent: Knowing pitcher handedness does not change the model's hit probability."
                    : "Dependent: Knowing pitcher handedness changes the model's hit probability."
            );
    }
);


/* --------------------------------------------------
   3.9 — Probability trees
-------------------------------------------------- */

const treeActivity = choiceActivity(
    "Follow the Probability Tree",

    "Multiply probabilities along a path. Add separate paths when they represent mutually exclusive ways of reaching the requested outcome.",

    [
        {
            label: "All outcomes",
            chart: () => probabilityTree("all"),

            explanation:
                "Left and hit: .50 × .30 = .15\n" +
                "Left and no hit: .50 × .70 = .35\n" +
                "Right and hit: .50 × .20 = .10\n" +
                "Right and no hit: .50 × .80 = .40\n\n" +
                "All terminal probabilities sum to 1."
        },
        {
            label: "Left and hit",
            chart: () => probabilityTree("left-hit"),

            explanation:
                "P(Left ∩ Hit) = P(Left)P(Hit | Left)\n" +
                "= .50 × .30\n" +
                "= .15"
        },
        {
            label: "Right and hit",
            chart: () => probabilityTree("right-hit"),

            explanation:
                "P(Right ∩ Hit) = .50 × .20 = .10"
        },
        {
            label: "Overall hit probability",
            chart: () => probabilityTree("hits"),

            explanation:
                "P(Hit) = .50(.30) + .50(.20)\n" +
                "= .15 + .10\n" +
                "= .25\n\n" +
                "Add the two disjoint paths leading to a hit."
        }
    ]
);


/* --------------------------------------------------
   3.10 — Bayes' rule explorer
-------------------------------------------------- */

const bayesActivity = sliderActivity(
    "Reverse the Conditional Probability",

    "Keep P(Hit | Left) = .30 and P(Hit | Right) = .20. Change how frequently the player faces left-handed pitchers.",

    {
        min: 0,
        max: 100,
        value: 50,
        label: "Left-handed pitchers (%)"
    },

    (value, visual, output) => {
        const left = value / 100;
        const right = 1 - left;

        const leftHit = left * 0.3;
        const rightHit = right * 0.2;

        const totalHit = leftHit + rightHit;

        const posterior = leftHit / totalHit;

        visual.append(
            probabilityBar(
                left,
                "Prior P(Left)"
            ),

            probabilityBar(
                posterior,
                "Updated P(Left | Hit)"
            )
        );

        output.textContent =
            `Prior P(Left) = ${format(left)}\n` +
            `Prior P(Right) = ${format(right)}\n\n` +
            "Likelihood P(Hit | Left) = .30\n" +
            "Likelihood P(Hit | Right) = .20\n\n" +
            `P(Hit) = (${format(left)} × .30) + (${format(right)} × .20)\n` +
            `P(Hit) = ${format(totalHit, 4)}\n\n` +
            "P(Left | Hit) = P(Hit | Left)P(Left) / P(Hit)\n" +
            `= ${format(leftHit, 4)} / ${format(totalHit, 4)}\n` +
            `≈ ${format(posterior, 4)}\n\n` +
            `Among hits, the predicted proportion occurring against left-handed pitchers is ${percent(posterior)}.`;
    }
);


/* ==================================================
   5. UNIT CONTENT
================================================== */

const unit03 = {

    id: "probability",
    number: "03",

    title: "Probability",

    description:
        "Understand uncertainty, calculate probabilities, " +
        "and explore relationships between events.",

    video: {
        title: "Unit 03 — Probability",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/97fd9bcb-0612-4ff5-ba6e-db51a8aa6e28"
    },

    topics: [

        /* ==========================================
           3.1 — SAMPLE SPACES AND EVENTS
        ========================================== */

        {
            id: "u03-sample-spaces",
            number: "3.1",
            title: "Sample Spaces and Events",
            icon: "Ω",
            theme: "Warhammer & Sports",

            explanation: `
Probability measures uncertainty about possible outcomes.

A random experiment is a process whose exact outcome is not known beforehand.

An outcome is one possible result of that experiment.

A sample space contains all possible outcomes.

An event is a collection of outcomes from the sample space.

A simple event contains one outcome. A compound event contains multiple outcomes.

The empty event contains no outcomes and is impossible.

The entire sample space represents a certain event.
            `.trim(),

            example: `
During a Warhammer game, suppose a player rolls one fair six-sided die.

Sample space:

S = {1, 2, 3, 4, 5, 6}

Event A: Roll an even number.

A = {2, 4, 6}

Event B: Roll at least 5.

B = {5, 6}

Event C: Roll exactly 6.

C = {6}

Event D: Roll a 7.

D = ∅

The sample space contains everything that could happen. Each event contains only the outcomes satisfying its condition.
            `.trim(),

            remember:
                "An outcome is an individual result. An event can contain several outcomes.",

            activity: sampleSpaceActivity,

            questions: [
                mc(
                    "A basketball player attempts two free throws. H means a make and M means a miss. Which is the complete sample space?",
                    [
                        "{HH, MM}",
                        "{HH, HM, MH, MM}",
                        "{H, M}"
                    ],
                    1,
                    "There are four possible ordered sequences: both made, first made only, second made only, or both missed."
                ),

                mc(
                    "A fair six-sided die is rolled. Which event represents rolling at least 4?",
                    [
                        "{4, 5, 6}",
                        "{5, 6}",
                        "{1, 2, 3, 4}"
                    ],
                    0,
                    "At least 4 includes 4 and every possible value greater than 4."
                ),

                tf(
                    "An event must contain exactly one outcome.",
                    false,
                    "An event can contain zero, one, or multiple outcomes from the sample space."
                )
            ],

            cheatSheet: {
                summary:
                    "Sample spaces describe all possible outcomes of a random experiment.",

                keyPoints: [
                    "Random experiment: Process with uncertain results.",
                    "Outcome: One possible result.",
                    "S or Ω: Sample space.",
                    "Event: A subset of the sample space.",
                    "∅: Empty or impossible event.",
                    "Simple event: One outcome.",
                    "Compound event: Multiple outcomes."
                ],

                example:
                    "Rolling a die: S = {1, 2, 3, 4, 5, 6}.\n" +
                    "Event A = rolling an even number: {2, 4, 6}.",

                commonMistake:
                    "At least includes the specified boundary value. More than excludes it."
            }
        },


        /* ==========================================
           3.2 — BASIC PROBABILITY RULES
        ========================================== */

        {
            id: "u03-basic-probability",
            number: "3.2",
            title: "Basic Probability Rules",
            icon: "P",
            theme: "Basketball Analytics",

            explanation: `
A probability measures how likely an event is to occur.

Every probability lies between 0 and 1.

A probability of 0 represents an impossible event in a finite discrete setting.

A probability of 1 represents a certain event in that setting.

The probabilities of all mutually exclusive outcomes in a complete finite sample space sum to 1.

Theoretical probability uses a mathematical probability model.

When elementary outcomes are equally likely, count favorable outcomes and divide by the total number of possible outcomes.

Empirical probability uses observed relative frequency.

An observed sample proportion estimates an underlying probability, but it may differ because of sampling variability.

Do not assume outcomes are equally likely merely because they can be listed.
            `.trim(),

            example: `
A fair six-sided die is rolled.

The event of rolling an even number contains three outcomes.

P(Even) = 3/6 = .50

Now consider a basketball player.

The player makes 80 of 100 free throws.

Observed proportion = 80/100 = .80

The observed proportion estimates the player's underlying probability of success.

However, the next free throw is not guaranteed to be made.
            `.trim(),

            remember:
                "Counting favorable outcomes works only when the elementary outcomes are equally likely.",

            activity: basicProbabilityActivity,

            questions: [
                numeric(
                    "A fair six-sided die is rolled. What is the probability of rolling either a 5 or a 6? Give a decimal.",
                    2 / 6,
                    "Two of the six equally likely outcomes satisfy the event. P = 2/6 ≈ .333."
                ),

                numeric(
                    "A player makes 72 of 90 free throws. What is the observed success proportion?",
                    0.8,
                    "Observed proportion = number of makes divided by attempts = 72/90 = .80."
                ),

                tf(
                    "A football team must have a 50% chance of winning simply because its next game has two possible outcomes, win or loss.",
                    false,
                    "Two possible outcomes are not necessarily equally likely. Team ability and other factors may affect the probabilities."
                )
            ],

            cheatSheet: {
                summary:
                    "Probability quantifies the likelihood of an event on a scale from 0 to 1.",

                keyPoints: [
                    "0 ≤ P(A) ≤ 1.",
                    "P(S) = 1.",
                    "P(∅) = 0.",
                    "Theoretical probability comes from a model.",
                    "Empirical probability comes from observed relative frequency.",
                    "An observed proportion can differ from the underlying probability."
                ],

                formulas: [
                    formula(
                        "Equally Likely Outcomes",
                        "P(A) = |A| / |S|",

                        "Calculate probability in a finite sample space with equally likely elementary outcomes.",

                        [
                            ["P(A)", "Probability of event A"],
                            ["|A|", "Number of favorable outcomes"],
                            ["|S|", "Total number of possible outcomes"]
                        ],

                        "Find the probability of rolling an even number on a fair six-sided die.",

                        [
                            "A = {2, 4, 6}",
                            "|A| = 3",
                            "|S| = 6",
                            "P(A) = 3 / 6 = .50"
                        ],

                        "Half of the equally likely outcomes are even."
                    ),

                    formula(
                        "Empirical Probability",
                        "p̂ = x / n",

                        "Estimate an event probability using observed data.",

                        [
                            ["p̂", "Observed sample proportion"],
                            ["x", "Number of successes"],
                            ["n", "Number of observations"]
                        ],

                        "A basketball player makes 80 of 100 free throws.",

                        [
                            "x = 80",
                            "n = 100",
                            "p̂ = 80 / 100 = .80"
                        ],

                        "The player made 80% of the observed attempts."
                    )
                ],

                commonMistake:
                    "Do not confuse an observed success proportion with a guaranteed future result."
            }
        },


        /* ==========================================
           3.3 — COMPLEMENT RULE
        ========================================== */

        {
            id: "u03-complement",
            number: "3.3",
            title: "Complement Rule",
            icon: "Aᶜ",
            theme: "Basketball",

            explanation: `
The complement of event A consists of every outcome in which A does not occur.

Event A and its complement together cover the entire sample space without overlapping.

The complement rule is:

P(Aᶜ) = 1 − P(A)

The rule is particularly useful for questions containing phrases such as:

At least one.
None.
Not all.
At least one failure.

For repeated independent trials with a constant success probability p, the probability of no successes in n trials is (1 − p) raised to the power n.

Therefore, the probability of at least one success is one minus the probability of no successes.

The complement rule itself does not require independence. Independence is required for the simplified repeated-trial multiplication.
            `.trim(),

            example: `
A basketball player makes each free throw with probability .80.

Probability of missing:

P(Miss) = 1 − .80 = .20

Assume three independent attempts.

Probability of missing all three:

P(No makes) = .20 × .20 × .20

= .008

Probability of making at least one:

P(At least one make) = 1 − .008

= .992

The probability is 99.2%.
            `.trim(),

            remember:
                "At least one is the complement of none, not the complement of all.",

            activity: complementActivity,

            questions: [
                numeric(
                    "A quarterback completes a pass with probability .65. What is the probability of an incomplete pass, assuming completion and noncompletion are exhaustive?",
                    0.35,
                    "P(Not complete) = 1 − .65 = .35."
                ),

                numeric(
                    "A basketball player makes each of two independent free throws with probability .80. What is the probability of making at least one?",
                    0.96,
                    "P(No makes) = .20² = .04. Therefore P(At least one) = 1 − .04 = .96."
                ),

                tf(
                    "The complement of making at least one of three shots is making all three shots.",
                    false,
                    "The complement of at least one success is zero successes."
                )
            ],

            cheatSheet: {
                summary:
                    "Complementary events represent an event and everything outside that event.",

                keyPoints: [
                    "Aᶜ means not A.",
                    "A and Aᶜ cannot overlap.",
                    "Their probabilities sum to 1.",
                    "At least one success is the complement of zero successes.",
                    "Repeated-trial formulas require independence and constant success probability."
                ],

                formulas: [
                    formula(
                        "Complement Rule",
                        "P(Aᶜ) = 1 − P(A)",

                        "Calculate the probability that an event does not occur.",

                        [
                            ["A", "Event of interest"],
                            ["Aᶜ", "Complement of A"],
                            ["P(A)", "Probability of A"]
                        ],

                        "A free throw has an 80% probability of success.",

                        [
                            "P(A) = .80",
                            "P(Aᶜ) = 1 − .80",
                            "P(Aᶜ) = .20"
                        ],

                        "The probability of a miss is 20%."
                    ),

                    formula(
                        "At Least One Success",
                        "P(X ≥ 1) = 1 − (1 − p)ⁿ",

                        "Find at least one success across independent trials with the same success probability.",

                        [
                            ["X", "Number of successes"],
                            ["p", "Success probability per trial"],
                            ["n", "Number of independent trials"],
                            ["1 − p", "Failure probability"]
                        ],

                        "A player attempts three independent free throws, each with success probability .80.",

                        [
                            "p = .80",
                            "n = 3",
                            "1 − p = .20",
                            "P(X ≥ 1) = 1 − (.20)³",
                            "= 1 − .008",
                            "= .992"
                        ],

                        "The probability of making at least one shot is 99.2%."
                    )
                ],

                commonMistake:
                    "Do not multiply repeated failure probabilities unless the required independence assumptions hold."
            }
        },


        /* ==========================================
           3.4 — ADDITION RULE
        ========================================== */

        {
            id: "u03-addition",
            number: "3.4",
            title: "Addition Rule",
            icon: "∪",
            theme: "UW Greek Life",

            explanation: `
The union of two events contains all outcomes belonging to A, B, or both.

The union is written A ∪ B and corresponds to inclusive OR.

The intersection contains outcomes belonging to both events.

The intersection is written A ∩ B and corresponds to AND.

The general addition rule is:

P(A ∪ B) = P(A) + P(B) − P(A ∩ B)

Adding the two individual probabilities counts their overlap twice.

Subtracting the intersection corrects this double counting.

If the events cannot occur together, the intersection is zero.

Do not subtract an overlap unless that overlap is part of both events.
            `.trim(),

            example: `
A fictional UW fraternity survey includes 50 members.

30 attended an exchange.
25 attended a darty.
15 attended both.

Let A = attended an exchange.
Let B = attended a darty.

P(A) = 30/50 = .60

P(B) = 25/50 = .50

P(A ∩ B) = 15/50 = .30

P(A ∪ B) = .60 + .50 − .30

= .80

Therefore, 40 of the 50 members attended an exchange, a darty, or both.
            `.trim(),

            remember:
                "OR includes both unless the question explicitly says exactly one.",

            activity: additionActivity,

            questions: [
                numeric(
                    "In a fictional PC, 60% attended a GAD, 50% attended an exchange, and 30% attended both. What proportion attended at least one of the two events?",
                    0.8,
                    "P(A ∪ B) = .60 + .50 − .30 = .80."
                ),

                mc(
                    "Which expression means that both A and B occur?",
                    [
                        "A ∪ B",
                        "A ∩ B",
                        "Aᶜ"
                    ],
                    1,
                    "The intersection A ∩ B represents outcomes shared by both events."
                ),

                tf(
                    "In probability, A or B ordinarily excludes the possibility that both events occur.",
                    false,
                    "Probability normally uses inclusive OR. The union includes A only, B only, and both."
                )
            ],

            cheatSheet: {
                summary:
                    "The addition rule calculates the probability of at least one of two events.",

                keyPoints: [
                    "A ∪ B: A or B or both.",
                    "A ∩ B: A and B.",
                    "Subtract the overlap to avoid double counting.",
                    "The addition rule applies whether or not events are independent."
                ],

                formulas: [
                    formula(
                        "General Addition Rule",
                        "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)",

                        "Calculate the probability that at least one of two events occurs.",

                        [
                            ["A, B", "Events of interest"],
                            ["P(A)", "Probability of A"],
                            ["P(B)", "Probability of B"],
                            ["P(A ∩ B)", "Probability of both events"],
                            ["P(A ∪ B)", "Probability of either or both events"]
                        ],

                        "In a survey, .60 attended an exchange, .50 attended a darty, and .30 attended both.",

                        [
                            "P(A) = .60",
                            "P(B) = .50",
                            "P(A ∩ B) = .30",
                            "P(A ∪ B) = .60 + .50 − .30",
                            "= .80"
                        ],

                        "80% attended at least one of the two events."
                    )
                ],

                commonMistake:
                    "Adding probabilities without subtracting overlapping outcomes can produce an incorrect result."
            }
        },


        /* ==========================================
           3.5 — MUTUALLY EXCLUSIVE EVENTS
        ========================================== */

        {
            id: "u03-mutually-exclusive",
            number: "3.5",
            title: "Mutually Exclusive Events",
            icon: "∅",
            theme: "Magic: The Gathering",

            explanation: `
Two events are mutually exclusive, or disjoint, if they cannot occur together.

Their intersection is empty.

Therefore:

P(A ∩ B) = 0

For mutually exclusive events, the addition rule simplifies to:

P(A ∪ B) = P(A) + P(B)

Mutual exclusivity is different from independence.

Mutually exclusive events cannot occur together.

Independent events do not change each other's probabilities.

If two mutually exclusive events both have positive probability, knowing that one occurred makes the other impossible.

Therefore, mutually exclusive events with positive probabilities are dependent.

Events can be mutually exclusive without being complements. Complements must also cover every possible outcome.
            `.trim(),

            example: `
A hypothetical MTG deck contains 60 cards.

24 are lands.
20 are creatures.
16 belong to other categories.

Assume these are non-overlapping classifications for this example.

Let A = draw a land.

Let B = draw a creature.

A and B are mutually exclusive.

P(A) = 24/60

P(B) = 20/60

P(A ∩ B) = 0

P(A ∪ B) = 24/60 + 20/60

= 44/60

≈ .7333

The probability of drawing either type is approximately 73.33%.
            `.trim(),

            remember:
                "Mutually exclusive means cannot happen together. Independent means one event does not change the probability of another.",

            activity: exclusiveActivity,

            questions: [
                mc(
                    "Which pair is mutually exclusive for a single baseball at-bat?",
                    [
                        "A hit and a home run",
                        "A hit and no hit",
                        "A hit and facing a left-handed pitcher"
                    ],
                    1,
                    "A single at-bat cannot simultaneously result in a hit and no hit."
                ),

                tf(
                    "Two mutually exclusive events with positive probabilities are independent.",
                    false,
                    "If one occurs, the other becomes impossible. Its probability changes from a positive value to zero."
                ),

                numeric(
                    "Two mutually exclusive events have probabilities .25 and .35. Calculate the probability of either event.",
                    0.6,
                    "Because the events are disjoint, P(A ∪ B) = .25 + .35 = .60."
                )
            ],

            cheatSheet: {
                summary:
                    "Mutually exclusive events share no outcomes.",

                keyPoints: [
                    "A ∩ B = ∅.",
                    "P(A ∩ B) = 0.",
                    "Add their probabilities directly.",
                    "Positive-probability disjoint events are dependent.",
                    "Complements are disjoint and collectively exhaustive."
                ],

                formulas: [
                    formula(
                        "Addition for Disjoint Events",
                        "P(A ∪ B) = P(A) + P(B)",

                        "Calculate a union when the events cannot occur together.",

                        [
                            ["P(A)", "Probability of event A"],
                            ["P(B)", "Probability of event B"],
                            ["P(A ∪ B)", "Probability of either event"]
                        ],

                        "A fair die is rolled. A means rolling a 1, and B means rolling a 6.",

                        [
                            "P(A) = 1/6",
                            "P(B) = 1/6",
                            "P(A ∩ B) = 0",
                            "P(A ∪ B) = 1/6 + 1/6",
                            "= 2/6 ≈ .3333"
                        ],

                        "There is a one-third probability of rolling either a 1 or a 6."
                    )
                ],

                commonMistake:
                    "Mutual exclusivity and independence describe different properties."
            }
        },


        /* ==========================================
           3.6 — CONDITIONAL PROBABILITY
        ========================================== */

        {
            id: "u03-conditional",
            number: "3.6",
            title: "Conditional Probability",
            icon: "P(A|B)",
            theme: "Baseball Batting",

            explanation: `
Conditional probability measures the likelihood of one event when another event is known to have occurred.

The notation P(A | B) is read as the probability of A given B.

The event after the vertical bar is the condition.

The condition restricts the relevant sample space.

The formula is:

P(A | B) = P(A ∩ B) / P(B)

This formula requires P(B) greater than zero.

For a two-way table, divide the count satisfying both events by the total count satisfying the condition.

Reversing the events generally changes the answer.

P(A | B) is not necessarily equal to P(B | A).

Conditional probability is a foundation for statistical inference, regression, and interpreting p-values.
            `.trim(),

            example: `
Use the baseball dataset from Unit 2.

                         Hit     No hit     Total
Left-handed              30        70        100
Right-handed             20        80        100
Total                    50       150        200

Question 1:

What is the probability of a hit given that the pitcher is left-handed?

P(Hit | Left) = 30/100 = .30

Question 2:

Given that a hit occurred, what is the probability that the pitcher was left-handed?

P(Left | Hit) = 30/50 = .60

Both calculations use the same numerator.

The condition changes the denominator.
            `.trim(),

            remember:
                "Read the condition first. Whatever follows the vertical bar determines your denominator.",

            activity: conditionalActivity,

            questions: [
                numeric(
                    "Using the baseball table, what is P(Hit | Right-handed)?",
                    0.2,
                    "There are 20 hits among 100 at-bats against right-handed pitchers. The probability is 20/100 = .20."
                ),

                numeric(
                    "Using the baseball table, what is P(Left-handed | Hit)?",
                    0.6,
                    "There are 30 hits against left-handed pitchers among 50 total hits. Therefore 30/50 = .60."
                ),

                mc(
                    "In a fictional survey of 80 fraternity members, 30 are new members and 18 of those new members attended an exchange. Given that someone is a new member, what denominator should be used to calculate their exchange-attendance proportion?",
                    ["80", "30", "18"],
                    1,
                    "The condition restricts the relevant group to the 30 new members."
                )
            ],

            cheatSheet: {
                summary:
                    "Conditional probability measures an event within a restricted group.",

                keyPoints: [
                    "P(A | B) means A given B.",
                    "B determines the denominator.",
                    "The numerator contains both A and B.",
                    "The conditioning probability must be positive.",
                    "Reversing A and B generally changes the probability."
                ],

                formulas: [
                    formula(
                        "Conditional Probability",
                        "P(A | B) = P(A ∩ B) / P(B)",

                        "Calculate the probability of A when B is known to have occurred.",

                        [
                            ["A", "Outcome of interest"],
                            ["B", "Conditioning event"],
                            ["P(A ∩ B)", "Probability of both events"],
                            ["P(B)", "Probability of the condition"],
                            ["P(A | B)", "Conditional probability"]
                        ],

                        "Among 200 at-bats, 30 are hits against left-handed pitchers and 100 are against left-handed pitchers.",

                        [
                            "A = Hit; B = Left-handed",
                            "P(A ∩ B) = 30/200 = .15",
                            "P(B) = 100/200 = .50",
                            "P(A | B) = .15/.50",
                            "= .30"
                        ],

                        "The observed hit probability against left-handed pitchers is 30%."
                    ),

                    formula(
                        "Conditional Probability from Counts",
                        "P(A | B) = count(A ∩ B) / count(B)",

                        "Calculate an empirical conditional probability directly from a two-way table.",

                        [
                            ["count(A ∩ B)", "Number satisfying both conditions"],
                            ["count(B)", "Total in the conditioning group"]
                        ],

                        "Find the proportion of all hits occurring against left-handed pitchers.",

                        [
                            "A = Left-handed",
                            "B = Hit",
                            "Joint count = 30",
                            "Total hit count = 50",
                            "P(Left | Hit) = 30/50 = .60"
                        ],

                        "60% of observed hits occurred against left-handed pitchers."
                    )
                ],

                commonMistake:
                    "Do not automatically divide by the grand total. Identify the conditioning group first."
            }
        },


        /* ==========================================
           3.7 — MULTIPLICATION RULE
        ========================================== */

        {
            id: "u03-multiplication",
            number: "3.7",
            title: "Multiplication Rule",
            icon: "∩",
            theme: "Magic: The Gathering",

            explanation: `
The multiplication rule calculates the probability that two events both occur.

The general rule is:

P(A ∩ B) = P(A) × P(B | A)

First calculate the probability of A.

Then calculate the probability of B conditional on A occurring.

Multiply those probabilities.

If the events are independent, the probability of B does not change after A occurs.

The formula then simplifies to:

P(A ∩ B) = P(A) × P(B)

Sampling with replacement and random mixing restores the original selection probabilities.

Sampling without replacement generally changes the probabilities of subsequent selections.

Always update the remaining counts when drawing without replacement.
            `.trim(),

            example: `
A randomly shuffled MTG deck contains 60 cards, including 24 lands.

What is the probability of drawing two lands without replacement?

First draw:

P(Land first) = 24/60

After drawing one land, 23 lands and 59 total cards remain.

Second draw:

P(Land second | Land first) = 23/59

Multiply:

P(Two lands) = (24/60)(23/59)

≈ .1559

With replacement and random mixing:

P(Two lands) = (24/60)(24/60)

= .16

The two sampling procedures produce different probabilities.
            `.trim(),

            remember:
                "Multiply along a sequence of events, but use conditional probabilities when earlier outcomes change later probabilities.",

            activity: multiplicationActivity,

            questions: [
                numeric(
                    "A basketball player makes each of two independent free throws with probability .75. What is the probability of making both?",
                    0.5625,
                    "Multiply independent success probabilities: .75 × .75 = .5625."
                ),

                mc(
                    "A shuffled 60-card deck contains 24 lands. The first card drawn is a land and is not replaced. What is the probability that the next card is a land?",
                    [
                        "24/60",
                        "24/59",
                        "23/59",
                        "23/60"
                    ],
                    2,
                    "After removing one land, there are 23 lands among 59 remaining cards."
                ),

                numeric(
                    "P(A) = .40 and P(B | A) = .50. What is P(A ∩ B)?",
                    0.2,
                    "Use the general multiplication rule: .40 × .50 = .20."
                )
            ],

            cheatSheet: {
                summary:
                    "The multiplication rule calculates joint probabilities.",

                keyPoints: [
                    "AND generally requires multiplication using the appropriate conditional probability.",
                    "Independent events allow multiplication of marginal probabilities.",
                    "Without replacement: Update remaining counts.",
                    "With replacement and random mixing: Original probabilities are restored."
                ],

                formulas: [
                    formula(
                        "General Multiplication Rule",
                        "P(A ∩ B) = P(A)P(B | A)",

                        "Calculate the probability of both events when their dependence is allowed.",

                        [
                            ["A", "First event"],
                            ["B", "Second event"],
                            ["P(A)", "Probability of the first event"],
                            ["P(B | A)", "Probability of B given A"],
                            ["P(A ∩ B)", "Joint probability"]
                        ],

                        "Draw two lands without replacement from a shuffled 60-card deck containing 24 lands.",

                        [
                            "P(A) = 24/60",
                            "P(B | A) = 23/59",
                            "P(A ∩ B) = (24/60)(23/59)",
                            "= 552/3540",
                            "≈ .1559"
                        ],

                        "The probability of drawing two lands is approximately 15.59%."
                    ),

                    formula(
                        "Multiplication for Independent Events",
                        "P(A ∩ B) = P(A)P(B)",

                        "Calculate the joint probability when A and B are independent.",

                        [
                            ["P(A)", "Probability of event A"],
                            ["P(B)", "Probability of event B"],
                            ["P(A ∩ B)", "Probability of both events"]
                        ],

                        "Two independent free throws each have a .75 success probability.",

                        [
                            "P(A) = .75",
                            "P(B) = .75",
                            "P(A ∩ B) = .75 × .75",
                            "= .5625"
                        ],

                        "The probability of making both shots is 56.25%."
                    )
                ],

                commonMistake:
                    "Do not multiply marginal probabilities automatically when the events may be dependent."
            }
        },


        /* ==========================================
           3.8 — INDEPENDENCE
        ========================================== */

        {
            id: "u03-independence",
            number: "3.8",
            title: "Independence and Dependence",
            icon: "⊥",
            theme: "Baseball Analytics",

            explanation: `
Two events are independent when knowing whether one occurs does not change the probability of the other.

For events with positive conditioning probabilities:

P(A | B) = P(A)

Equivalently, independence requires:

P(A ∩ B) = P(A)P(B)

If these relationships do not hold, the events are dependent.

Independence does not mean events cannot happen together.

In fact, two independent events with positive probabilities can both occur.

Mutually exclusive events with positive probabilities cannot be independent.

A sample may exhibit different conditional proportions because of random variability. Observed differences alone do not establish population dependence with certainty.

Later, chi-square tests and regression will help assess evidence for relationships in populations.
            `.trim(),

            example: `
Return to the 200-at-bat baseball dataset.

P(Hit) = 50/200 = .25

P(Hit | Left) = 30/100 = .30

These observed proportions differ.

Check the joint-probability rule:

P(Left ∩ Hit) = 30/200 = .15

P(Left)P(Hit) = .50 × .25 = .125

Because .15 is not equal to .125, the variables are not independent within this empirical distribution.

Additional statistical inference would be needed to assess evidence of dependence in the larger population.
            `.trim(),

            remember:
                "Independence means the probability stays the same after conditioning.",

            activity: independenceActivity,

            questions: [
                mc(
                    "P(A) = .40 and P(A | B) = .40, where P(B) is positive. What does this establish?",
                    [
                        "The events are independent",
                        "The events are mutually exclusive",
                        "The events are complements"
                    ],
                    0,
                    "Knowing that B occurred does not change the probability of A, which is the conditional-probability definition of independence."
                ),

                tf(
                    "Independent events can never happen together.",
                    false,
                    "Independent events can occur together. If both probabilities are positive, their joint probability is also positive."
                ),

                mc(
                    "P(A) = .50, P(B) = .40, and P(A ∩ B) = .30. Are A and B independent?",
                    [
                        "Yes, because both probabilities are positive",
                        "No, because .50 × .40 does not equal .30",
                        "Yes, because the intersection is not zero"
                    ],
                    1,
                    "Independence requires P(A ∩ B) = P(A)P(B). Here .30 differs from .20."
                )
            ],

            cheatSheet: {
                summary:
                    "Independence describes whether conditioning on another event changes a probability.",

                keyPoints: [
                    "Independent: Probability remains unchanged after conditioning.",
                    "Dependent: Conditional probability differs.",
                    "Independent events may occur together.",
                    "Mutually exclusive positive-probability events are dependent.",
                    "Sample relationships do not automatically establish population relationships."
                ],

                formulas: [
                    formula(
                        "Conditional Independence Check",
                        "P(A | B) = P(A)",

                        "Determine whether knowing B changes the probability of A, when P(B) is positive.",

                        [
                            ["P(A | B)", "Conditional probability"],
                            ["P(A)", "Marginal probability"]
                        ],

                        "The overall hit proportion is .25, while the hit proportion against left-handed pitchers is .30.",

                        [
                            "P(Hit | Left) = .30",
                            "P(Hit) = .25",
                            ".30 ≠ .25"
                        ],

                        "The events are dependent in the empirical distribution."
                    ),

                    formula(
                        "Joint Independence Check",
                        "P(A ∩ B) = P(A)P(B)",

                        "Check whether the joint probability equals the product of marginal probabilities.",

                        [
                            ["P(A ∩ B)", "Observed joint probability"],
                            ["P(A)", "Marginal probability of A"],
                            ["P(B)", "Marginal probability of B"]
                        ],

                        "The baseball table gives P(Left) = .50, P(Hit) = .25, and P(Left ∩ Hit) = .15.",

                        [
                            "P(Left)P(Hit) = .50 × .25",
                            "= .125",
                            "Observed joint probability = .15",
                            ".125 ≠ .15"
                        ],

                        "The joint probability does not satisfy independence in this dataset."
                    )
                ],

                commonMistake:
                    "A nonzero intersection does not prove independence. Check the actual probability relationship."
            }
        },


        /* ==========================================
           3.9 — PROBABILITY TREES
        ========================================== */

        {
            id: "u03-probability-trees",
            number: "3.9",
            title: "Probability Trees",
            icon: "⑂",
            theme: "Baseball Analytics",

            explanation: `
A probability tree displays outcomes that occur in stages.

Each branch represents a possible outcome and its probability.

Branches leaving the same node must represent mutually exclusive, exhaustive possibilities whose probabilities sum to 1.

After the first stage, branch probabilities are conditional on the preceding path.

Multiply along a complete path to calculate its joint probability.

Add the probabilities of distinct, mutually exclusive paths leading to the same requested event.

The law of total probability calculates an overall event probability by combining its conditional probabilities across a partition of the sample space.

A partition consists of non-overlapping groups that collectively cover every possible outcome.
            `.trim(),

            example: `
A baseball player faces left-handed and right-handed pitchers equally often.

P(Left) = .50

P(Right) = .50

P(Hit | Left) = .30

P(Hit | Right) = .20

Calculate each path:

Left and hit:
.50 × .30 = .15

Left and no hit:
.50 × .70 = .35

Right and hit:
.50 × .20 = .10

Right and no hit:
.50 × .80 = .40

Check:

.15 + .35 + .10 + .40 = 1

Overall hit probability:

P(Hit) = .15 + .10 = .25
            `.trim(),

            remember:
                "Multiply along branches. Add distinct paths that lead to the requested outcome.",

            activity: treeActivity,

            questions: [
                numeric(
                    "A football team runs the ball 60% of the time and passes 40% of the time. The success probability is .50 for runs and .75 for passes. What is the overall success probability?",
                    0.6,
                    "P(Success) = .60(.50) + .40(.75) = .30 + .30 = .60."
                ),

                mc(
                    "How do you calculate the probability of one complete path through a probability tree?",
                    [
                        "Add all probabilities along the path",
                        "Multiply probabilities along the path",
                        "Divide the final probability by the first"
                    ],
                    1,
                    "Each complete path represents a joint event, calculated by multiplying the appropriate sequential conditional probabilities."
                ),

                numeric(
                    "A baseball player faces a left-handed pitcher with probability .50 and fails to get a hit against that pitcher with conditional probability .70. Find the joint probability.",
                    0.35,
                    "Multiply along the path: .50 × .70 = .35."
                )
            ],

            cheatSheet: {
                summary:
                    "Probability trees organize sequential events and conditional probabilities.",

                keyPoints: [
                    "Branches from the same node sum to 1.",
                    "Later branches contain conditional probabilities.",
                    "Multiply along a path.",
                    "Add mutually exclusive paths.",
                    "All terminal path probabilities sum to 1."
                ],

                formulas: [
                    formula(
                        "Law of Total Probability",
                        "P(A) = Σ P(A | Bᵢ)P(Bᵢ)",

                        "Calculate an overall probability across mutually exclusive and exhaustive groups.",

                        [
                            ["A", "Event of interest"],
                            ["Bᵢ", "One group in the partition"],
                            ["P(Bᵢ)", "Probability of that group"],
                            ["P(A | Bᵢ)", "Conditional probability within the group"],
                            ["Σ", "Add contributions from every group"]
                        ],

                        "A player faces left-handed and right-handed pitchers equally often. Hit probabilities are .30 and .20 respectively.",

                        [
                            "P(Left) = .50",
                            "P(Right) = .50",
                            "P(Hit | Left) = .30",
                            "P(Hit | Right) = .20",
                            "P(Hit) = .50(.30) + .50(.20)",
                            "= .15 + .10",
                            "= .25"
                        ],

                        "The overall probability of a hit is 25%."
                    )
                ],

                commonMistake:
                    "Do not add branch probabilities along a single path. Multiply along paths and add appropriate terminal probabilities."
            }
        },


        /* ==========================================
           3.10 — BAYES' RULE
        ========================================== */

        {
            id: "u03-bayes",
            number: "3.10",
            title: "Bayes' Rule",
            icon: "B",
            theme: "Baseball Analytics",

            explanation: `
Bayes' rule calculates a conditional probability by reversing the direction of another conditional probability.

Suppose we know P(B | A), but want P(A | B).

Bayes' rule is:

P(A | B) = P(B | A)P(A) / P(B)

The prior probability P(A) describes our starting probability before incorporating the information B.

The likelihood P(B | A) describes how probable the observed information is if A occurs.

The marginal probability P(B) describes how probable the observed information is overall.

The posterior probability P(A | B) describes the updated probability after conditioning on B.

The denominator must be greater than zero.

Bayes' rule combines conditional probability and the multiplication rule.

This topic is included as an extension of conditional probability.
            `.trim(),

            example: `
We know:

P(Left) = .50

P(Hit | Left) = .30

P(Hit) = .25

We want:

P(Left | Hit)

Apply Bayes' rule:

P(Left | Hit)

= P(Hit | Left)P(Left) / P(Hit)

= (.30 × .50) / .25

= .15/.25

= .60

Given that a hit occurred, the probability that the pitcher was left-handed is 60% in this model.

The two-way table confirms this result:

30 of the 50 total hits occurred against left-handed pitchers.
            `.trim(),

            remember:
                "Bayes' rule reverses a conditional probability using both the prior probability and the overall probability of the observed information.",

            activity: bayesActivity,

            questions: [
                numeric(
                    "P(A) = .40, P(B | A) = .50, and P(B) = .25. Calculate P(A | B).",
                    0.8,
                    "Apply Bayes' rule: (.50 × .40)/.25 = .20/.25 = .80."
                ),

                mc(
                    "Which expression correctly calculates P(Left-handed | Hit)?",
                    [
                        "P(Hit | Left-handed) alone",
                        "P(Hit | Left-handed)P(Left-handed) / P(Hit)",
                        "P(Hit) / P(Left-handed)"
                    ],
                    1,
                    "Bayes' rule reverses the conditional probability by multiplying by the prior and dividing by the marginal probability of the evidence."
                ),

                tf(
                    "When reversing a conditional probability, P(A | B) can always be found simply by using P(B | A) unchanged.",
                    false,
                    "Reversed conditional probabilities generally differ. Bayes' rule accounts for the marginal probabilities."
                )
            ],

            cheatSheet: {
                summary:
                    "Bayes' rule updates a probability after observing information.",

                keyPoints: [
                    "Prior: Starting probability P(A).",
                    "Likelihood: P(B | A).",
                    "Marginal evidence probability: P(B).",
                    "Posterior: Updated probability P(A | B).",
                    "Bayes' rule reverses the direction of conditioning.",
                    "Use total probability when the marginal denominator is not already known."
                ],

                formulas: [
                    formula(
                        "Bayes' Rule",
                        "P(A | B) = P(B | A)P(A) / P(B)",

                        "Find a reversed conditional probability when the required marginal and conditional probabilities are known.",

                        [
                            ["A", "Event whose probability is being updated"],
                            ["B", "Observed information"],
                            ["P(A)", "Prior probability"],
                            ["P(B | A)", "Likelihood"],
                            ["P(B)", "Marginal probability of the information"],
                            ["P(A | B)", "Posterior probability"]
                        ],

                        "A baseball player faces left-handed pitchers half the time. Their hit probability against left-handed pitchers is .30, and their overall hit probability is .25.",

                        [
                            "A = Left-handed pitcher",
                            "B = Hit",
                            "P(A) = .50",
                            "P(B | A) = .30",
                            "P(B) = .25",
                            "P(A | B) = (.30 × .50)/.25",
                            "= .15/.25",
                            "= .60"
                        ],

                        "Given a hit, the probability of a left-handed pitcher is 60%."
                    ),

                    formula(
                        "Bayes' Rule with Total Probability",
                        "P(A | B) = P(B | A)P(A) / [P(B | A)P(A) + P(B | Aᶜ)P(Aᶜ)]",

                        "Calculate the posterior when the overall probability of B must also be calculated.",

                        [
                            ["A", "Event of interest"],
                            ["Aᶜ", "Complementary event"],
                            ["B", "Observed information"],
                            ["P(A)", "Prior probability"],
                            ["P(Aᶜ)", "Complementary prior probability"],
                            ["P(B | A)", "Likelihood under A"],
                            ["P(B | Aᶜ)", "Likelihood under the complement"]
                        ],

                        "A player faces left-handed pitchers 40% of the time. The hit probabilities are .30 against left-handed pitchers and .20 against right-handed pitchers.",

                        [
                            "P(Left) = .40",
                            "P(Right) = .60",
                            "P(Hit | Left) = .30",
                            "P(Hit | Right) = .20",
                            "Numerator = .30 × .40 = .12",
                            "Denominator = .12 + (.20 × .60)",
                            "= .24",
                            "P(Left | Hit) = .12/.24 = .50"
                        ],

                        "Although 40% of pitchers faced are left-handed in this model, 50% of hits occur against them."
                    )
                ],

                commonMistake:
                    "Do not omit the marginal probability in the denominator or confuse the likelihood with the posterior probability."
            }
        }
    ]
};

export default unit03;
