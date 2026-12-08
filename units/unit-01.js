
/*
    M.H. STAT
    Unit 01 — Statistical Foundations

    9 lessons
    27 mastery questions
    9 interactive activities

    All sports and fraternity statistics
    are fictional educational examples.
*/

/* =====================================
   ACTIVITY HELPERS
===================================== */

function makeElement(tag, text, className) {
    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    if (className) {
        node.className = className;
    }

    return node;
}

function activityHeading(container, title, description) {

    container.append(
        makeElement("h3", title),
        makeElement("p", description)
    );
}

function shuffle(values) {

    const result = [...values];

    for (let i = result.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [result[i], result[j]] =
            [result[j], result[i]];
    }

    return result;
}

function scenarioActivity(
    title,
    description,
    scenarios
) {

    return function(container) {

        activityHeading(
            container,
            title,
            description
        );

        const controls = makeElement(
            "div",
            undefined,
            "activity-controls"
        );

        const output = makeElement(
            "div",
            "Select a scenario to explore.",
            "activity-output"
        );

        scenarios.forEach(scenario => {

            const button = makeElement(
                "button",
                scenario.label,
                "activity-button"
            );

            button.type = "button";

            button.addEventListener("click", () => {

                controls.querySelectorAll("button")
                    .forEach(item => {
                        item.classList.remove("selected");
                        item.setAttribute(
                            "aria-pressed",
                            "false"
                        );
                    });

                button.classList.add("selected");

                button.setAttribute(
                    "aria-pressed",
                    "true"
                );

                output.textContent =
                    scenario.explanation;
            });

            button.setAttribute("aria-pressed", "false");

            controls.append(button);
        });

        output.setAttribute("aria-live", "polite");

        container.append(controls, output);
    };
}

/* =====================================
   ACTIVITY 1 — POPULATION SAMPLING
===================================== */

function populationActivity(container) {

    activityHeading(
        container,
        "Build Your Sample",
        `Imagine a fictional UW fraternity survey
         with 100 eligible members. Each circle
         represents one member. Change the sample
         size and randomly select participants.`
    );

    const slider = document.createElement("input");

    slider.type = "range";
    slider.min = 5;
    slider.max = 100;
    slider.step = 5;
    slider.value = 20;

    slider.setAttribute(
        "aria-label",
        "Number of sampled members"
    );

    const grid = makeElement(
        "div",
        undefined,
        "population-grid"
    );

    const output = makeElement(
        "div",
        undefined,
        "activity-output"
    );

    const redraw = () => {

        const size = Number(slider.value);

        const population = Array.from(
            { length: 100 },
            (_, i) => i
        );

        const selected = new Set(
            shuffle(population).slice(0, size)
        );

        grid.replaceChildren();

        population.forEach(member => {

            const dot = makeElement(
                "span",
                undefined,
                "population-dot"
            );

            if (selected.has(member)) {
                dot.classList.add("selected");
            }

            dot.setAttribute("aria-hidden", "true");

            grid.append(dot);
        });

        output.textContent =
            `Population: 100 members. ` +
            `Sample: ${size} members. ` +
            `${size}% of the population selected. ` +
            (size === 100
                ? "You have selected the entire population: a census."
                : "Purple circles represent sampled members.");
    };

    const resample = makeElement(
        "button",
        "Draw Another Random Sample",
        "activity-button"
    );

    resample.type = "button";

    slider.addEventListener("input", redraw);
    resample.addEventListener("click", redraw);

    container.append(slider, grid, resample, output);

    redraw();
}

/* =====================================
   ACTIVITY 2 — BATTING AVERAGE
===================================== */

function battingActivity(container) {

    activityHeading(
        container,
        "Batting Average Calculator",
        `A player has 100 at-bats.
         Change the number of hits to see
         how the sample proportion changes.`
    );

    const slider = document.createElement("input");

    slider.type = "range";
    slider.min = 0;
    slider.max = 100;
    slider.value = 30;

    slider.setAttribute(
        "aria-label",
        "Number of hits"
    );

    const output = makeElement(
        "div",
        undefined,
        "activity-output"
    );

    const redraw = () => {

        const hits = Number(slider.value);
        const proportion = hits / 100;

        output.textContent =
            `${hits} hits / 100 at-bats = ` +
            `${proportion.toFixed(3)}. ` +
            `This is the observed statistic p̂, ` +
            `not the unknown population parameter p.`;
    };

    slider.addEventListener("input", redraw);

    container.append(slider, output);

    redraw();
}

/* =====================================
   ACTIVITY 3 — VARIABLE CLASSIFICATION
===================================== */

const variableActivity = scenarioActivity(
    "Classify the Variable",
    "Select a variable to reveal its statistical classification.",
    [
        {
            label: "Fraternity affiliation",
            explanation:
                "Nominal categorical. Chapter names are labels without an inherent statistical ranking."
        },
        {
            label: "Touse / Mids / Bouse rating",
            explanation:
                "Ordinal categorical if these labels are explicitly defined as ordered ratings. This is a subjective rating system, not an objective ranking of real UW chapters."
        },
        {
            label: "Stand name",
            explanation:
                "Nominal categorical. Stand names identify categories and have no inherent numerical order."
        },
        {
            label: "Steel Ball Run finishing position",
            explanation:
                "Ordinal when used as a placement or ranking. First place ranks ahead of second place, but the difference between placements does not measure the difference in race times."
        },
        {
            label: "Race completion time",
            explanation:
                "Numerical continuous. Time is a measurable quantity and differences have meaningful units."
        },
        {
            label: "Jersey number",
            explanation:
                "An identifier, not a quantitative measurement of performance."
        }
    ]
);

/* =====================================
   ACTIVITY 4 — COUNTS & MEASUREMENTS
===================================== */

const discreteActivity = scenarioActivity(
    "Count It or Measure It?",
    "Explore the difference between discrete and continuous data.",
    [
        {
            label: "Number of cards drawn",
            explanation:
                "Discrete. You can draw 1, 2, or 3 cards, but not 2.4 cards."
        },
        {
            label: "Successful Warhammer dice rolls",
            explanation:
                "Discrete. The number of successful rolls is a count."
        },
        {
            label: "Pitch velocity",
            explanation:
                "Continuous. A pitch might travel at 94.2 mph or 94.25 mph."
        },
        {
            label: "Race duration",
            explanation:
                "Continuous. Time can theoretically be measured to increasingly fine precision."
        },
        {
            label: "Number of members in a PC",
            explanation:
                "Discrete. Membership is counted in whole individuals."
        }
    ]
);

/* =====================================
   ACTIVITY 5 — STUDY DESIGN
===================================== */

const studyActivity = scenarioActivity(
    "Design a Basketball Study",
    `A coach wants to determine whether a new
     training program improves free-throw performance.`,
    [
        {
            label: "Let players choose",
            explanation:
                "Observational study. Players choose their own training programs. Motivation and previous skill may influence both the choice and the outcome."
        },
        {
            label: "Randomly assign programs",
            explanation:
                "Randomized experiment. The coach assigns training programs randomly, helping balance potential confounding variables."
        },
        {
            label: "Observe existing records",
            explanation:
                "Observational study. The coach records existing outcomes without assigning a treatment."
        },
        {
            label: "Include a control group",
            explanation:
                "A control group provides a comparison baseline. For example, one group continues standard training while another receives the new program."
        },
        {
            label: "Blind the evaluator",
            explanation:
                "The evaluator does not know which training program each athlete received. This can help reduce measurement or expectation bias."
        }
    ]
);

/* =====================================
   ACTIVITY 6 — SAMPLING METHODS
===================================== */

const samplingActivity = scenarioActivity(
    "Survey the UW Greek Community",
    `Suppose a researcher wants to survey
     fraternity members about campus life.`,
    [
        {
            label: "Simple random",
            explanation:
                "Randomly select members from a complete list so every possible sample of the specified size is equally likely."
        },
        {
            label: "Stratified",
            explanation:
                "Separate members by fraternity chapter, then randomly sample members from every chapter."
        },
        {
            label: "Cluster",
            explanation:
                "Randomly select several fraternity chapters and survey every eligible member of those selected chapters."
        },
        {
            label: "Systematic",
            explanation:
                "Choose a random starting point on a membership list, then select every tenth member."
        },
        {
            label: "Convenience",
            explanation:
                "Survey only members at an easily accessible exchange. This is convenient, but participants may not represent the entire community."
        },
        {
            label: "Voluntary response",
            explanation:
                "Post an open survey link and let members decide whether to respond. People with strong opinions may be overrepresented."
        },
        {
            label: "Snowball",
            explanation:
                "Ask initial participants to refer their friends, bigs, littles, or other members. Recruitment through social networks can reduce representativeness."
        }
    ]
);

/* =====================================
   ACTIVITY 7 — BIAS & CONFOUNDING
===================================== */

const biasActivity = scenarioActivity(
    "Find the Hidden Problem",
    "Explore common sources of bias and confounding.",
    [
        {
            label: "Only survey Delt members",
            explanation:
                "Undercoverage or selection bias if the target population includes all UW fraternity members. Members of other chapters cannot be represented by this sampling frame."
        },
        {
            label: "Most members ignore the survey",
            explanation:
                "Potential nonresponse bias if the members who respond differ systematically from those who do not."
        },
        {
            label: "Public reputation survey",
            explanation:
                "Potential response bias. Participants may give socially desirable answers instead of expressing their actual opinions."
        },
        {
            label: "Exchanges and attendance",
            explanation:
                "Chapter size could confound the relationship between the number of exchanges and total attendance. Larger chapters may organize more exchanges and naturally have more attendees."
        },
        {
            label: "Inconsistent radar gun",
            explanation:
                "Measurement bias can occur if the device systematically overestimates or underestimates pitch velocity."
        }
    ]
);

/* =====================================
   ACTIVITY 8 — RANDOM ASSIGNMENT
===================================== */

function assignmentActivity(container) {

    activityHeading(
        container,
        "Randomly Assign the Players",
        `Twelve basketball players are already
         participating in a training study.
         Randomly assign six to each program.`
    );

    const output = makeElement(
        "div",
        undefined,
        "activity-output"
    );

    output.style.whiteSpace = "pre-line";

    const assignButton = makeElement(
        "button",
        "Randomly Assign Again",
        "activity-button"
    );

    assignButton.type = "button";

    const assign = () => {

        const players = Array.from(
            { length: 12 },
            (_, i) => `Player ${i + 1}`
        );

        const randomized = shuffle(players);

        output.textContent =
            `PROGRAM A\n` +
            randomized.slice(0, 6).join(", ") +
            `\n\nPROGRAM B\n` +
            randomized.slice(6).join(", ") +
            `\n\nThe participants did not change. ` +
            `Only their treatment assignments changed.`;
    };

    assignButton.addEventListener("click", assign);

    container.append(assignButton, output);

    assign();
}

/* =====================================
   ACTIVITY 9 — CORRELATION & CAUSATION
===================================== */

const causationActivity = scenarioActivity(
    "Association or Causation?",
    "Decide what each observed relationship actually tells us.",
    [
        {
            label: "Salary and home runs",
            explanation:
                "Association alone. Player ability may influence both salary and home-run performance. Paying a player more does not necessarily cause more home runs."
        },
        {
            label: "Chapter size and exchange attendance",
            explanation:
                "Association alone. A larger chapter may have more members available to attend events. The observed relationship does not establish the effect of organizing additional exchanges."
        },
        {
            label: "Playing time and points scored",
            explanation:
                "Association alone. Player skill, coaching decisions, and other variables may affect both playing time and points."
        },
        {
            label: "Randomized training experiment",
            explanation:
                "An appropriately designed randomized experiment can support causal inference about the assigned training program, subject to the study conditions."
        }
    ]
);

/* =====================================
   UNIT CONTENT
===================================== */

const unit01 = {

    id: "statistical-foundations",
    number: "01",
    title: "Statistical Foundations",

    description:
        "Learn the language of statistics, classify data, and understand how studies produce evidence.",

    topics: [

        /* =================================
           1.1 — POPULATIONS & SAMPLES
        ================================= */

        {
            id: "u01-populations-samples",
            number: "1.1",
            title: "Populations and Samples",
            icon: "◎",
            theme: "UW Greek Life",

            explanation: `
A population is the entire group of individuals or observational units that a researcher wants to understand.

A sample is the subset of that population from which data are collected.

An observational unit, also called an individual or case, is the entity about which information is recorded. It does not have to be a person.

A variable is a characteristic measured about an observational unit.

A census collects information from every member of the population.
            `.trim(),

            example: `
Imagine that a researcher wants to understand how UW fraternity members feel about exchanges.

The researcher randomly selects 80 members from a fictional population of 1,000 eligible members.

Population: All 1,000 eligible members.
Sample: The 80 selected members.
Observational unit: One fraternity member.
Variable: Each member's opinion about exchanges.

If the dataset instead records one row per exchange, the observational unit becomes an exchange.
            `.trim(),

            remember:
                "An individual is the thing being measured. A variable is the characteristic being measured.",

            activity: populationActivity,

            questions: [
                {
                    question:
                        "A researcher surveys 40 UW fraternity members to study all eligible UW fraternity members. What is the population?",

                    options: [
                        "The 40 surveyed members",
                        "All eligible UW fraternity members",
                        "Only the researcher"
                    ],

                    answer: 1,

                    explanation:
                        "The population is the entire group of interest. The 40 surveyed members form the sample."
                },
                {
                    question:
                        "A baseball dataset contains one row for each pitch thrown. What is the observational unit?",

                    options: [
                        "One pitch",
                        "Pitch velocity",
                        "The entire baseball season",
                        "The average pitch velocity"
                    ],

                    answer: 0,

                    explanation:
                        "Each pitch is one entity being observed. Pitch velocity is a variable measured about that entity."
                },
                {
                    question:
                        "True or false: Individuals in a statistical sample must always be human beings.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "Individuals are observational units. They may be people, animals, cards, dice rolls, games, pitches, or other entities."
                }
            ]
        },

        /* =================================
           1.2 — PARAMETERS & STATISTICS
        ================================= */

        {
            id: "u01-parameters-statistics",
            number: "1.2",
            title: "Parameters and Statistics",
            icon: "μ",
            theme: "Baseball & Basketball",

            explanation: `
A parameter is a numerical characteristic of a population.

A statistic is a numerical characteristic calculated from a sample.

Common population parameters:

p = population proportion
μ = population mean
σ = population standard deviation

Common sample statistics:

p̂ = sample proportion
x̄ = sample mean
s = sample standard deviation

We use statistics to estimate unknown population parameters.

Hypotheses must describe population parameters rather than observed sample statistics.
            `.trim(),

            formula: "p̂ = x / n",

            example: `
A baseball player records 30 hits in 100 at-bats.

x = 30 observed hits
n = 100 at-bats

p̂ = 30 / 100 = .300

The observed batting proportion is .300.

The player's underlying probability of getting a hit, represented by p, remains unknown.

The observed result is evidence about that unknown parameter.
            `.trim(),

            remember:
                "Parameters describe populations. Statistics describe samples. Hypotheses use parameters.",

            activity: battingActivity,

            questions: [
                {
                    question:
                        "A basketball player makes 75 out of 100 free throws. Calculate the sample proportion as a decimal.",

                    type: "number",

                    answer: 0.75,
                    tolerance: 0.001,

                    explanation:
                        "The sample proportion is successes divided by attempts: 75 / 100 = .75."
                },
                {
                    question:
                        "Which symbol represents the unknown population mean of a football player's passing yards?",

                    options: ["x̄", "s", "μ", "p̂"],

                    answer: 2,

                    explanation:
                        "The Greek letter μ represents the population mean. The sample mean is x̄."
                },
                {
                    question:
                        "True or false: An alternative hypothesis about a population proportion should use p̂ instead of p.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "Hypotheses concern unknown population parameters. Use p, not p̂. The observed p̂ is used as evidence in the test."
                }
            ]
        },

        /* =================================
           1.3 — VARIABLE CLASSIFICATION
        ================================= */

        {
            id: "u01-variable-types",
            number: "1.3",
            title: "Variable Classification",
            icon: "⊞",
            theme: "Greek Life & JoJo",

            explanation: `
Categorical variables describe groups or labels.

Nominal categorical variables have no inherent order.

Ordinal categorical variables have a meaningful natural order.

Numerical variables describe counts or measurements with meaningful numerical interpretations.

Identifiers distinguish individuals but generally do not measure a meaningful quantity.

An explanatory variable is used to explain or predict a response variable.

A response variable is the outcome of interest.

An explanatory-response relationship does not automatically establish causation.
            `.trim(),

            example: `
Imagine a fictional dataset comparing UW fraternity members.

Chapter affiliation: Nominal categorical.
PC size: Numerical discrete.
Satisfaction rating from poor to excellent: Ordinal categorical.
Member ID: Identifier.

A subjective touse, mids, and bouse rating could be treated as ordinal if a meaningful ranking is explicitly defined.

Similarly, Stand names in JoJo are nominal categories. Listing them alphabetically does not make them ordinal.

A Steel Ball Run finishing position is an ordered placement, whereas race completion time is numerical.
            `.trim(),

            remember:
                "Alphabetical order is not meaningful statistical order. Numbers used as labels are not necessarily numerical measurements.",

            activity: variableActivity,

            questions: [
                {
                    question:
                        "A list of UW fraternities is arranged alphabetically. What type of variable is fraternity affiliation?",

                    options: [
                        "Ordinal categorical",
                        "Nominal categorical",
                        "Numerical continuous"
                    ],

                    answer: 1,

                    explanation:
                        "Fraternity names are category labels. Alphabetical ordering does not create an inherent ranking."
                },
                {
                    question:
                        "Which variable is ordinal?",

                    options: [
                        "Stand name in JoJo",
                        "MTG card name",
                        "Race performance rated poor, average, good, excellent",
                        "Number of home runs"
                    ],

                    answer: 2,

                    explanation:
                        "Performance ratings have a meaningful natural order. The category labels indicate increasing performance quality."
                },
                {
                    question:
                        "True or false: A variable can only be called explanatory if it directly causes the response.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "Explanatory variables can be used for association and prediction without establishing causation."
                }
            ]
        },

        /* =================================
           1.4 — DISCRETE & CONTINUOUS
        ================================= */

        {
            id: "u01-discrete-continuous",
            number: "1.4",
            title: "Discrete and Continuous",
            icon: "∿",
            theme: "MTG, Warhammer & Steel Ball Run",

            explanation: `
Numerical variables can be classified as discrete or continuous.

Discrete variables have countable possible values. Counts are common examples.

Continuous variables can theoretically take any value within an interval.

A continuous measurement may be rounded to a whole number when recorded. Rounding does not change the underlying nature of the variable.

For example, a race time recorded to the nearest second is still a measurement of continuous time.
            `.trim(),

            example: `
In Magic: The Gathering, the number of lands in a deck is discrete.

In Warhammer, the number of successful dice rolls is discrete.

In a Steel Ball Run-inspired race dataset, the time required to complete a stage is continuous.

A baseball pitch's velocity is also continuous, even when a scoreboard displays the nearest whole mph.
            `.trim(),

            remember:
                "Counts are commonly discrete. Measurements of time, distance, mass, and velocity are commonly continuous.",

            activity: discreteActivity,

            questions: [
                {
                    question:
                        "What type of variable is the number of lands in an MTG deck?",

                    options: [
                        "Discrete numerical",
                        "Continuous numerical",
                        "Ordinal categorical"
                    ],

                    answer: 0,

                    explanation:
                        "The number of lands is a count. It takes whole-number values."
                },
                {
                    question:
                        "A Steel Ball Run-inspired race dataset records the number of seconds required to complete a stage. What is the underlying variable type?",

                    options: [
                        "Nominal",
                        "Discrete",
                        "Continuous"
                    ],

                    answer: 2,

                    explanation:
                        "Elapsed time is continuous, even if recorded to the nearest second."
                },
                {
                    question:
                        "True or false: Recording a pitch velocity as 95 mph makes velocity a discrete variable.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "The underlying measurement is continuous. The display merely rounds its value."
                }
            ]
        },

        /* =================================
           1.5 — OBSERVATIONAL STUDIES
                 AND EXPERIMENTS
        ================================= */

        {
            id: "u01-study-design",
            number: "1.5",
            title: "Observational Studies and Experiments",
            icon: "⚗",
            theme: "Basketball Analytics",

            explanation: `
An observational study records information without assigning an experimental treatment.

An experiment deliberately assigns or applies one or more treatments.

Random assignment helps balance potential confounding variables between treatment groups.

A control group provides a baseline for comparison.

Blinding reduces bias by concealing treatment assignments from participants or evaluators when appropriate.

Replication uses multiple experimental units to help assess natural variability.

Well-designed randomized experiments can support causal conclusions.
            `.trim(),

            example: `
A basketball coach wants to determine whether a new free-throw training routine improves performance.

Observational study:

Compare players who already chose different training routines.

Randomized experiment:

Randomly assign 40 players to two groups of 20.

Group A continues the existing routine.
Group B receives the new routine.

Measure free-throw performance after four weeks.

The experiment provides stronger evidence about the effect of the assigned routine because random assignment helps balance other factors.
            `.trim(),

            remember:
                "Observational studies observe. Experiments assign treatments. Random assignment is different from random sampling.",

            activity: studyActivity,

            questions: [
                {
                    question:
                        "A coach records the performance of players who independently chose their training routines. What type of study is this?",

                    options: [
                        "Randomized experiment",
                        "Observational study",
                        "Census"
                    ],

                    answer: 1,

                    explanation:
                        "The coach did not assign the treatment. The study observes choices and outcomes that already occurred."
                },
                {
                    question:
                        "What is the primary purpose of a control group?",

                    options: [
                        "Guarantee a significant result",
                        "Increase the population size",
                        "Provide a baseline for comparison",
                        "Remove every source of bias"
                    ],

                    answer: 2,

                    explanation:
                        "The control group provides a comparison baseline for evaluating the experimental treatment."
                },
                {
                    question:
                        "True or false: Keeping the evaluator unaware of each player's training assignment is an example of blinding.",

                    options: ["True", "False"],

                    answer: 0,

                    explanation:
                        "Blinding can reduce the influence of expectations on outcome measurements."
                }
            ]
        },

        /* =================================
           1.6 — SAMPLING METHODS
        ================================= */

        {
            id: "u01-sampling-methods",
            number: "1.6",
            title: "Sampling Methods",
            icon: "⠿",
            theme: "UW Greek Community",

            explanation: `
Simple random sampling:
Every possible sample of a fixed size has an equal probability of being selected.

Stratified sampling:
Divide the population into groups and randomly sample from every group.

Cluster sampling:
Randomly select groups and, in one-stage cluster sampling, observe everyone in the selected groups.

Systematic sampling:
Choose a random starting point and select every kth individual.

Convenience sampling:
Select individuals who are easiest to access.

Voluntary response sampling:
Allow individuals to decide whether to participate.

Snowball sampling:
Recruit initial participants and ask them to refer additional participants.
            `.trim(),

            example: `
Imagine a survey about campus life involving UW fraternity members.

Stratified: Randomly sample members from every chapter.

Cluster: Randomly choose several chapters and survey every eligible member in those chapters.

Convenience: Survey whoever happens to be at an exchange.

Snowball: Ask participants to refer their bigs, littles, or other friends.

Stratified sampling can ensure representation from each defined subgroup. Cluster sampling can reduce collection costs. Convenience and snowball sampling may be easier but can produce unrepresentative samples.
            `.trim(),

            remember:
                "Stratified = some members from every group. Cluster = select groups, then survey their members in a one-stage design.",

            activity: samplingActivity,

            questions: [
                {
                    question:
                        "A researcher randomly selects five members from every UW fraternity chapter in the study. Which sampling method is this?",

                    options: [
                        "Cluster",
                        "Stratified",
                        "Convenience",
                        "Snowball"
                    ],

                    answer: 1,

                    explanation:
                        "Stratified sampling divides the population into subgroups and samples from each subgroup."
                },
                {
                    question:
                        "A researcher randomly selects four fraternity chapters, then surveys every eligible member in those chapters. Which method is this?",

                    options: [
                        "Simple random sampling",
                        "Stratified sampling",
                        "Cluster sampling"
                    ],

                    answer: 2,

                    explanation:
                        "Entire groups are randomly selected, and all their eligible members are surveyed. This is one-stage cluster sampling."
                },
                {
                    question:
                        "A participant refers their big, who refers additional members to participate in a survey. Which sampling method is this?",

                    options: [
                        "Snowball sampling",
                        "Systematic sampling",
                        "Cluster sampling",
                        "Simple random sampling"
                    ],

                    answer: 0,

                    explanation:
                        "Snowball sampling recruits additional participants through referrals from existing participants."
                }
            ]
        },

        /* =================================
           1.7 — BIAS & CONFOUNDING
        ================================= */

        {
            id: "u01-bias-confounding",
            number: "1.7",
            title: "Bias and Confounding",
            icon: "⚠",
            theme: "Greek Life & Sports",

            explanation: `
Bias is a systematic tendency for data collection or estimation to produce misleading results.

Selection bias occurs when the selection process systematically favors particular individuals.

Undercoverage occurs when part of the target population is inadequately represented in the sampling frame.

Nonresponse bias can occur when respondents systematically differ from nonrespondents.

Response bias occurs when participants provide systematically inaccurate answers.

Measurement bias occurs when a measurement process systematically distorts observations.

A lurking variable is an unaccounted-for variable that may influence an observed relationship.

A confounding variable is related to the explanatory variable and influences the response, making their relationship difficult to interpret causally.
            `.trim(),

            example: `
Suppose an analyst finds that fictional fraternity chapters organizing more exchanges also have greater total event attendance.

Does organizing more exchanges necessarily cause greater attendance?

Not necessarily.

Chapter size may influence both the number of exchanges organized and the total number of members available to attend.

Chapter size is therefore a potential confounding variable.

To better investigate the relationship, the researcher might compare similarly sized chapters or use an appropriate statistical adjustment.
            `.trim(),

            remember:
                "A large sample does not automatically remove bias. A confounding variable can make two variables appear related for reasons other than a direct causal effect.",

            activity: biasActivity,

            questions: [
                {
                    question:
                        "A survey intended to represent all UW fraternity members only recruits from Delta Tau Delta. What is the main potential problem?",

                    options: [
                        "Undercoverage",
                        "A Type II error",
                        "Too much random assignment"
                    ],

                    answer: 0,

                    explanation:
                        "The sampling frame excludes members of other chapters, although they belong to the target population."
                },
                {
                    question:
                        "Larger fictional chapters organize more exchanges and report greater total attendance. Which variable could confound that relationship?",

                    options: [
                        "Chapter size",
                        "The spreadsheet filename",
                        "The alphabetical order of chapter names",
                        "The survey's font size"
                    ],

                    answer: 0,

                    explanation:
                        "Chapter size can influence both the number of exchanges and attendance, making it a potential confounder."
                },
                {
                    question:
                        "True or false: Randomly sampling people for an observational study automatically eliminates confounding between the explanatory and response variables.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "Random sampling helps population representation. It does not randomly allocate exposures or treatments and cannot automatically eliminate confounding."
                }
            ]
        },

        /* =================================
           1.8 — RANDOMIZATION
        ================================= */

        {
            id: "u01-randomization",
            number: "1.8",
            title: "Random Sampling vs. Assignment",
            icon: "⤨",
            theme: "Basketball & Experimental Design",

            explanation: `
Random sampling determines who enters a study.

It helps obtain a representative sample and supports generalization to the target population when implemented appropriately.

Random assignment determines which treatment participants receive.

It helps balance known and unknown confounding variables between treatment groups and supports causal inference.

Random sampling and random assignment solve different problems.

A study may use both techniques, either technique, or neither.

Random assignment does not guarantee perfectly balanced groups, but balances characteristics in expectation across repeated random assignments.
            `.trim(),

            example: `
Imagine a population of 200 eligible basketball players.

Step 1:
Randomly select 40 players from the population.

This is random sampling.

Step 2:
Randomly assign 20 selected players to Training Program A and 20 to Training Program B.

This is random assignment.

The first step determines who participates.

The second determines who receives each training program.
            `.trim(),

            remember:
                "Sampling = who enters. Assignment = who receives what.",

            activity: assignmentActivity,

            questions: [
                {
                    question:
                        "A researcher randomly chooses 20 players from a list of 200 eligible players. What technique is being used?",

                    options: [
                        "Random assignment",
                        "Random sampling",
                        "Blinding"
                    ],

                    answer: 1,

                    explanation:
                        "The researcher is selecting participants, not allocating treatments. This is random sampling."
                },
                {
                    question:
                        "Already-selected players are randomly divided between two training programs. What does this primarily help accomplish?",

                    options: [
                        "Guarantee perfect population representation",
                        "Guarantee identical groups",
                        "Balance potential confounding variables",
                        "Eliminate all measurement errors"
                    ],

                    answer: 2,

                    explanation:
                        "Random assignment helps balance potential confounders between treatment groups, supporting causal inference."
                },
                {
                    question:
                        "True or false: Randomly selecting participants and randomly assigning participants to treatments are the same statistical procedure.",

                    options: ["True", "False"],

                    answer: 1,

                    explanation:
                        "Random sampling selects participants. Random assignment allocates treatments. Their purposes are different."
                }
            ]
        },

        /* =================================
           1.9 — CORRELATION & CAUSATION
        ================================= */

        {
            id: "u01-correlation-causation",
            number: "1.9",
            title: "Correlation versus Causation",
            icon: "↗",
            theme: "Baseball Analytics",

            explanation: `
Association means that variables exhibit a statistical relationship.

Pearson correlation describes the direction and strength of a linear relationship between two numerical variables.

Causation means that changing one variable produces a change in another.

An association can arise because of a direct causal effect, reverse causation, confounding, or sampling variability.

The presence of a strong association alone does not establish causation.

Appropriately designed randomized experiments can support causal inference. Observational studies can also support causal inference under additional design and modeling assumptions.
            `.trim(),

            example: `
A baseball analyst finds that players with higher salaries tend to hit more home runs.

Possible explanation:

More skilled players tend to earn higher salaries and hit more home runs.

Player ability may influence both variables.

This does not mean that increasing a player's salary will automatically increase their home-run total.

Salary may help predict home-run performance without directly causing it.
            `.trim(),

            remember:
                "Prediction is not the same as causation. An observed relationship is evidence of association, not automatic proof of a causal effect.",

            activity: causationActivity,

            questions: [
                {
                    question:
                        "High-salary baseball players tend to hit more home runs. Which conclusion is justified by this association alone?",

                    options: [
                        "Raising every player's salary will increase home runs",
                        "Salary and home runs are associated",
                        "Salary is the only factor affecting home runs",
                        "Every highly paid player hits more home runs"
                    ],

                    answer: 1,

                    explanation:
                        "An observed association does not establish the direction or existence of a causal effect."
                },
                {
                    question:
                        "A dataset shows an association between minutes played and points scored. Which is a possible confounding variable?",

                    options: [
                        "Player skill",
                        "The chart's background color",
                        "The dataset's filename"
                    ],

                    answer: 0,

                    explanation:
                        "Player skill may influence how much playing time an athlete receives and how many points they score."
                },
                {
                    question:
                        "True or false: A randomized experiment is generally better suited to establishing a causal effect than an ordinary observational comparison.",

                    options: ["True", "False"],

                    answer: 0,

                    explanation:
                        "Random assignment helps balance confounders and supports causal inference when the experimental design and implementation are appropriate."
                }
            ]
        }
    ]
};



/* =====================================
   UNIT 01 — NOTEBOOKLM VIDEO
===================================== */

unit01.video = {
    title: "Unit 01 — Statistical Foundations",

    duration: "11:21",

    platform: "NotebookLM",

    url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/28db3a85-9b64-405b-b712-c3dea2b7573a"
};


/* =====================================
   UNIT 01 — CHEAT SHEET CONTENT
===================================== */

const unit01CheatSheet = {

    /* 1.1 — Populations and Samples */

    "u01-populations-samples": {

        summary:
            "Statistics uses information from a sample to learn about a population.",

        keyPoints: [
            "Population: The entire group of interest.",
            "Sample: The subset from which data are collected.",
            "Individual or case: The entity being observed.",
            "Variable: A characteristic measured about an individual.",
            "Census: Collecting data from the entire population."
        ],

        example:
            "A fictional survey selects 80 members from 1,000 eligible UW fraternity members to study opinions about exchanges.\n\nPopulation = 1,000 eligible members.\nSample = 80 surveyed members.\nIndividual = One fraternity member.\nVariable = Opinion about exchanges.",

        commonMistake:
            "The sample provides the data. The population is the larger group we want to understand."
    },


    /* 1.2 — Parameters and Statistics */

    "u01-parameters-statistics": {

        summary:
            "A parameter describes a population. A statistic describes a sample.",

        keyPoints: [
            "μ = Population mean.",
            "x̄ = Sample mean.",
            "σ = Population standard deviation.",
            "s = Sample standard deviation.",
            "σ² = Population variance.",
            "s² = Sample variance.",
            "p = Population proportion.",
            "p̂ = Sample proportion.",
            "N = Population size.",
            "n = Sample size.",
            "Hypotheses describe population parameters."
        ],

        formulas: [
            {
                name: "Sample Proportion",

                equation: "p̂ = x / n",

                when:
                    "Calculate the observed proportion of successes in a sample.",

                variables: [
                    {
                        symbol: "p̂",
                        meaning: "Sample proportion"
                    },
                    {
                        symbol: "x",
                        meaning: "Number of observed successes"
                    },
                    {
                        symbol: "n",
                        meaning: "Total number of observations"
                    }
                ],

                example: {

                    scenario:
                        "A baseball player records 30 hits in 100 at-bats.",

                    steps: [
                        "Identify your inputs:\nx = 30 hits\nn = 100 at-bats",

                        "Substitute into the equation:\np̂ = 30 / 100",

                        "Calculate:\np̂ = 0.300 = 30%"
                    ],

                    interpretation:
                        "The observed batting proportion is .300. The player recorded a hit in 30% of these at-bats."
                }
            },

            {
                name: "Sample Mean",

                equation: "x̄ = Σxᵢ / n",

                when:
                    "Calculate the average of numerical observations.",

                variables: [
                    {
                        symbol: "x̄",
                        meaning: "Sample mean"
                    },
                    {
                        symbol: "xᵢ",
                        meaning: "An individual observation"
                    },
                    {
                        symbol: "Σ",
                        meaning: "Add together all observations"
                    },
                    {
                        symbol: "n",
                        meaning: "Number of observations"
                    }
                ],

                example: {

                    scenario:
                        "A basketball player scores 12, 18, 20, 20, and 30 points over five games.",

                    steps: [
                        "Identify your inputs:\nx = 12, 18, 20, 20, 30\nn = 5 games",

                        "Add the observations:\nΣxᵢ = 12 + 18 + 20 + 20 + 30 = 100",

                        "Substitute:\nx̄ = 100 / 5",

                        "Calculate:\nx̄ = 20 points"
                    ],

                    interpretation:
                        "The player averaged 20 points per game across these five games."
                }
            }
        ],

        commonMistake:
            "Use p and μ in hypotheses, not p̂ and x̄. Sample statistics provide evidence about population parameters."
    },


    /* 1.3 — Variable Classification */

    "u01-variable-types": {

        summary:
            "Variables may describe categories, numerical quantities, or identifying labels.",

        keyPoints: [
            "Nominal: Categories without meaningful order.",
            "Ordinal: Categories with meaningful order.",
            "Numerical: Counts or measurements.",
            "Identifier: A label identifying an individual.",
            "Explanatory variable: Used to explain or predict an outcome.",
            "Response variable: The outcome being studied."
        ],

        example:
            "Fraternity affiliation = Nominal.\n\nA defined subjective bouse, mids, touse rating = Ordinal.\n\nNumber of members in a PC = Numerical.\n\nStand names in JoJo = Nominal.\n\nSteel Ball Run completion time = Numerical.\n\nStudent ID = Identifier.",

        commonMistake:
            "Alphabetical ordering does not make a variable ordinal. Explanatory variables do not necessarily cause response variables."
    },


    /* 1.4 — Discrete and Continuous */

    "u01-discrete-continuous": {

        summary:
            "Numerical variables can be discrete or continuous.",

        keyPoints: [
            "Discrete: Countable possible values.",
            "Continuous: Any possible value within an interval.",
            "Counts are commonly discrete.",
            "Measurements are commonly continuous.",
            "Rounding does not change the underlying variable type."
        ],

        example:
            "Number of lands in an MTG deck = Discrete.\n\nNumber of successful Warhammer dice rolls = Discrete.\n\nFastball velocity = Continuous.\n\nSteel Ball Run race duration = Continuous.",

        commonMistake:
            "A velocity rounded to 95 mph is still a continuous measurement."
    },


    /* 1.5 — Study Design */

    "u01-study-design": {

        summary:
            "Observational studies record existing information. Experiments assign treatments.",

        keyPoints: [
            "Observational study: Researchers do not assign treatments.",
            "Experiment: Researchers deliberately assign treatments.",
            "Random assignment: Helps balance confounding variables.",
            "Control group: Provides a comparison baseline.",
            "Blinding: Helps reduce expectation and measurement bias.",
            "Replication: Uses multiple experimental units.",
            "Placebo: An inactive or sham treatment used for comparison where appropriate."
        ],

        example:
            "A basketball coach randomly assigns 40 players to two training routines, with 20 players in each group. The coach measures their free-throw performance after four weeks.\n\nThis is a randomized experiment.",

        commonMistake:
            "Randomly selecting participants is sampling. Randomly assigning treatments is an experimental design technique."
    },


    /* 1.6 — Sampling Methods */

    "u01-sampling-methods": {

        summary:
            "Sampling methods determine how observational units enter a sample.",

        keyPoints: [
            "Simple random: Every possible sample of a fixed size is equally likely.",
            "Stratified: Randomly sample from every subgroup.",
            "Cluster: Randomly select groups and observe their members in a one-stage design.",
            "Systematic: Random starting point, then every kth individual.",
            "Convenience: Select easily accessible individuals.",
            "Voluntary response: Individuals choose whether to respond.",
            "Snowball: Existing participants refer new participants."
        ],

        example:
            "Stratified: Randomly select five members from every participating UW fraternity chapter.\n\nCluster: Randomly select four chapters and survey all their eligible members.\n\nConvenience: Survey people attending an exchange.\n\nSnowball: Ask members to refer their bigs, littles, or friends.",

        commonMistake:
            "Stratified sampling uses every defined group. One-stage cluster sampling selects entire groups."
    },


    /* 1.7 — Bias and Confounding */

    "u01-bias-confounding": {

        summary:
            "Bias systematically distorts results. Confounding makes relationships difficult to interpret causally.",

        keyPoints: [
            "Selection bias: The selection method favors certain individuals.",
            "Undercoverage: Some population members are inadequately represented.",
            "Nonresponse bias: Respondents differ systematically from nonrespondents.",
            "Response bias: Participants systematically provide inaccurate answers.",
            "Measurement bias: Measurements are systematically distorted.",
            "Lurking variable: An unaccounted-for variable affecting a relationship.",
            "Confounding variable: Related to the explanatory variable and influences the response."
        ],

        example:
            "Fictional fraternity chapters with more exchanges also have higher total attendance.\n\nPossible confounder: Chapter size.\n\nLarger chapters may organize more exchanges and have more members available to attend them.",

        commonMistake:
            "Increasing the sample size does not automatically remove bias or confounding."
    },


    /* 1.8 — Randomization */

    "u01-randomization": {

        summary:
            "Random sampling and random assignment solve different statistical problems.",

        keyPoints: [
            "Random sampling determines who participates.",
            "Random sampling supports population generalization.",
            "Random assignment determines who receives each treatment.",
            "Random assignment supports causal inference.",
            "Both techniques may appear in the same study.",
            "Random assignment balances potential confounders in expectation, not necessarily perfectly."
        ],

        example:
            "Step 1: Randomly select 40 basketball players from 200 eligible players.\nThis is random sampling.\n\nStep 2: Randomly assign 20 selected players to each training program.\nThis is random assignment.",

        commonMistake:
            "Random sampling alone does not establish causation. Random assignment alone does not guarantee population representativeness."
    },


    /* 1.9 — Correlation and Causation */

    "u01-correlation-causation": {

        summary:
            "An association between variables does not automatically demonstrate causation.",

        keyPoints: [
            "Association: A statistical relationship between variables.",
            "Correlation: Direction and strength of a linear relationship between numerical variables.",
            "Causation: Changing one variable produces a change in another.",
            "Confounding and reverse causation can explain observed associations.",
            "Well-designed randomized experiments can support causal conclusions.",
            "Observational causal inference requires additional assumptions."
        ],

        example:
            "Baseball players with higher salaries tend to hit more home runs.\n\nPossible explanation: More skilled players receive higher salaries and hit more home runs.\n\nThe association alone does not establish that increasing a salary causes more home runs.",

        commonMistake:
            "A strong association or accurate prediction is not proof of causation."
    }
};


/* =====================================
   CONNECT CHEAT SHEETS TO TOPICS
===================================== */

unit01.topics.forEach(topic => {

    topic.cheatSheet =
        unit01CheatSheet[topic.id];
});


export default unit01;

