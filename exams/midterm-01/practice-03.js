
/* ==================================================
   M.H. STAT
   MIDTERM 1 — PRACTICE EXAM 3

   MIDTERM 1 SIMULATION

   Time limit: 60 minutes
   Total points: 100

   Original questions modeled closely on
   the professor's returned Midterm 1.

   Photographed sections: 99 points
   Exam instruction acknowledgment: 1 point

   The 60-minute duration is provisional.
================================================== */


/* ==================================================
   QUESTION BUILDERS
================================================== */

const tf = (
    topicId,
    prompt,
    answer,
    explanation
) => ({
    type: "tf",
    topicId,
    prompt,
    answer,
    explanation,
    points: answer ? 1 : 2
});

const written = (
    topicId,
    prompt,
    rubric,
    extra = {}
) => ({
    type: "written",
    topicId,
    prompt,
    rubric: rubric.map(([label, points]) => ({
        label,
        points
    })),
    points: rubric.reduce(
        (sum, item) => sum + item[1],
        0
    ),
    ...extra
});

const sketch = (
    topicId,
    prompt,
    rubric
) => ({
    ...written(topicId, prompt, rubric),
    type: "sketch"
});


/* ==================================================
   SECTION 1 — STATISTICAL TERMINOLOGY

   12 statements

   5 true × 1 point
   7 false × 2 points

   Total: 19 points

   For false statements, provide a correction
   or clarification of the statistical error.
================================================== */

const terminology = [

    tf(
        "u01-variable-types",

        "A categorical variable must be converted into a meaningful numerical measurement before it can be analyzed statistically.",

        false,

        "Categorical variables can be analyzed using their categories, frequencies, proportions, and appropriate categorical statistical procedures."
    ),

    tf(
        "u01-variable-types",

        "A dataset may contain identification numbers that distinguish observations without representing meaningful quantitative measurements.",

        true,

        "Identifiers can label observational units without measuring an underlying numerical quantity."
    ),

    tf(
        "u01-populations-samples",

        "The subjects of a study include everyone in the population to whom the researchers hope their conclusions will apply.",

        false,

        "Subjects are the individuals actually studied. The population is the larger group of interest."
    ),

    tf(
        "u01-populations-samples",

        "An individual in a statistical dataset must represent a human participant.",

        false,

        "Observational units may be people, animals, objects, organizations, events, or other entities."
    ),

    tf(
        "u01-variable-types",

        "A variable used to predict or investigate variation in another variable may be described as an explanatory variable.",

        true,

        "An explanatory variable is used to explain or predict variation in a response."
    ),

    tf(
        "u01-correlation-causation",

        "The terms explanatory variable and response variable are appropriate only when researchers have established a direct causal relationship.",

        false,

        "The terminology can also describe predictive and associational relationships without established causation."
    ),

    tf(
        "u01-variable-types",

        "A variable containing city names becomes ordinal if the names are arranged alphabetically.",

        false,

        "Ordinal categories require an intrinsically meaningful order. Alphabetical ordering does not make city names ordinal."
    ),

    tf(
        "u01-populations-samples",

        "When a dataset has one row per sampled observational unit, the number of cases equals the number of sampled observational units.",

        true,

        "Each case corresponds to an observational unit under the stated dataset structure."
    ),

    tf(
        "u01-study-design",

        "Randomly assigning experimental treatments can strengthen causal conclusions by helping balance potential confounding variables.",

        true,

        "Random assignment helps balance measured and unmeasured confounding characteristics across treatment groups in expectation."
    ),

    tf(
        "u01-correlation-causation",

        "A strong positive correlation between two measured variables establishes that increasing one variable causes the other to increase.",

        false,

        "Correlation establishes association, not causation. Confounding, reverse causation, and other explanations may exist."
    ),

    tf(
        "u01-study-design",

        "An experiment involves deliberately imposing one or more conditions or treatments on the observational units.",

        true,

        "Researchers manipulate treatments or conditions in an experimental study."
    ),

    tf(
        "u01-randomization",

        "Randomly sampling participants for an observational study guarantees that lurking variables cannot confound the relationship being investigated.",

        false,

        "Random sampling can support population inference, but it does not randomly assign explanatory-variable values or guarantee the absence of confounding."
    )
];


/* ==================================================
   SECTION 2 — GRAPH INTERPRETATION

   5 written questions
   Total: 15 points

   Synthetic illustrative dataset.

   Scenario:
   Historical completion-time records in
   two divisions of a cycling competition.

   Division B was established later.

   This mirrors the structure of the original
   marathon-record interpretation question.
================================================== */

const cyclingChart = {

    title:
        "Illustrative cycling competition record progression",

    xLabel:
        "Year",

    yLabel:
        "Record completion time (minutes)",

    x: [
        1970,
        1980,
        1990,
        2000,
        2010,
        2020,
        2025
    ],

    groups: [

        {
            name: "Division A",

            values: [
                110,
                104,
                98,
                94,
                91,
                89,
                88
            ]
        },

        {
            name: "Division B",

            values: [
                null,
                null,
                125,
                111,
                102,
                95,
                93
            ]
        }
    ]
};

const graphContext =

    `The graphical display contains illustrative historical record completion times for a fixed-distance cycling competition.

Division A began in 1970.

Division B was officially established in 1990.

Lower completion times represent faster performances.

The displayed observations are record performances, not average times for all competitors.`;


const graphInterpretation = [

    written(
        "u01-populations-samples",

        `${graphContext}

What population of performances does this visual display describe?`,

        [
            [
                "Identifies the record-setting cycling performances represented by the graph.",
                1
            ],
            [
                "Distinguishes these performances from all competitors or all cycling attempts.",
                1
            ]
        ],

        {
            chart: cyclingChart
        }
    ),

    written(
        "u01-variable-types",

        `Using the same graphical display, identify the variables recorded about each represented performance.

Classify each as numerical or categorical.`,

        [
            [
                "Year: numerical.",
                2
            ],
            [
                "Record completion time in minutes: numerical.",
                2
            ],
            [
                "Competition division: categorical.",
                2
            ]
        ],

        {
            chart: cyclingChart
        }
    ),

    written(
        "u02-interpreting-displays",

        `Briefly summarize the trend observed in the graphical display.

Include both within-division and between-division comparisons.`,

        [
            [
                "Record completion times decrease over time in both divisions.",
                1
            ],
            [
                "Division A has lower record times throughout the overlapping period.",
                1
            ],
            [
                "The gap narrows from 27 minutes in 1990 to 5 minutes in 2025.",
                1
            ]
        ],

        {
            chart: cyclingChart
        }
    ),

    written(
        "u02-interpreting-displays",

        `Explain or justify the within-division trend.

You may ignore the between-division differences.`,

        [
            [
                "Provides a plausible explanation such as improved equipment, training, nutrition, or performance techniques.",
                1
            ],
            [
                "Recognizes that a record progression retains the best performance and therefore cannot worsen merely because later attempts are slower, or clearly qualifies the proposed explanation as not proven by the graph.",
                1
            ]
        ],

        {
            chart: cyclingChart
        }
    ),

    written(
        "u02-interpreting-displays",

        `Why are no record times displayed for Division B before 1990?

Does this imply that Division B had completion times of zero before 1990?`,

        [
            [
                "Identifies that Division B was not officially established until 1990.",
                1
            ],
            [
                "Explains that missing or unavailable records are not zero-valued observations.",
                1
            ]
        ],

        {
            chart: cyclingChart
        }
    )
];


/* ==================================================
   SECTION 3 — GRAPH SELECTION AND SKETCHING

   6 questions × 3 points

   Total: 18 points

   Sketch appropriate graphical displays.
   Use illustrative data.
   Include meaningful labels, axes or legends.
================================================== */

const graphSketching = [

    sketch(
        "u02-numerical-graphs",

        `You have data on the final examination scores of students in four different mathematics courses.

You want to compare and contrast the distributions of scores across all four courses.

Sketch an appropriate graphical display.

Use illustrative observations and include all necessary labels.`,

        [
            [
                "Uses side-by-side boxplots or another suitable display of multiple distributions.",
                1
            ],
            [
                "Identifies the four courses and labels a common numerical examination-score scale.",
                1
            ],
            [
                "Represents within-group distributions, including center and spread.",
                1
            ]
        ]
    ),

    sketch(
        "u02-categorical-graphs",

        `You have survey data on the recreational activities in which university students participate.

Some students participate in several activities.

Sketch an appropriate display showing participation in the different activities.`,

        [
            [
                "Uses a bar chart appropriate for multiple-response categorical data.",
                1
            ],
            [
                "Labels activity categories and participation counts or percentages.",
                1
            ],
            [
                "Represents categories separately without requiring mutually exclusive responses.",
                1
            ]
        ]
    ),

    sketch(
        "u02-categorical-graphs",

        `A large group of customers is asked to identify their single favorite ice cream flavor.

Each customer selects exactly one flavor.

Sketch an appropriate graphical display for the distribution of preferences.`,

        [
            [
                "Uses a pie chart or appropriate categorical bar chart.",
                1
            ],
            [
                "Clearly labels the flavor categories.",
                1
            ],
            [
                "Represents meaningful relative counts or proportions.",
                1
            ]
        ]
    ),

    sketch(
        "u02-graph-selection",

        `You have historical observations of the annual maximum temperature in a city spanning one hundred years.

You wish to display how the annual maximum temperature changes over time.

Sketch an appropriate graphical display.`,

        [
            [
                "Uses a time-series plot or appropriately ordered temporal plot.",
                1
            ],
            [
                "Labels year on the horizontal axis and temperature on the vertical axis.",
                1
            ],
            [
                "Shows an illustrative sequence of observations in chronological order.",
                1
            ]
        ]
    ),

    sketch(
        "u02-relationships",

        `You have data on weekly training hours and performance scores for athletes belonging to two different training programs.

You want to show the relationship between training hours and performance scores for both programs together.

Sketch an appropriate graphical display.`,

        [
            [
                "Uses a grouped scatterplot with individual paired observations.",
                1
            ],
            [
                "Labels training hours and performance scores.",
                1
            ],
            [
                "Distinguishes both programs using symbols, colors, or an appropriate legend.",
                1
            ]
        ]
    ),

    sketch(
        "u02-graph-selection",

        `A wildlife researcher records the geographic locations of bird sightings throughout a large nature reserve.

The researcher wants to display where the sightings occurred during the previous year.

Sketch an appropriate graphical display.`,

        [
            [
                "Uses a spatial map or meaningful geographic-coordinate display.",
                1
            ],
            [
                "Includes a reserve boundary, recognizable spatial reference, or coordinate axes.",
                1
            ],
            [
                "Marks illustrative bird-sighting locations and identifies their meaning.",
                1
            ]
        ]
    )
];


/* ==================================================
   SECTION 4 — EXPERIMENTAL DESIGN

   3 questions × 3 points

   Total: 9 points

   The original exam allowed students to
   identify three valid design techniques.

   These digital questions retain that
   open-ended requirement.
================================================== */

const designRubric = [

    [
        "Identifies a valid experimental design technique not already used in another answer.",
        1
    ],

    [
        "Accurately describes how the technique is implemented in an experiment.",
        1
    ],

    [
        "Explains a specific statistical benefit, such as reducing confounding, expectation bias, measurement bias, or uncontrolled variation.",
        1
    ]
];

const designContext =

    `A researcher wants to determine whether a new training program improves athletic performance.

For this section, identify three distinct experimental design techniques and explain specifically how each improves the experimental procedure.

Examples of valid techniques include random assignment, an appropriate control condition, placebo control, blinding, blocking, and replication when properly explained.

Do not confuse random sampling with random assignment.

Do not repeat the same technique across the three responses.`;


const experimentalDesign = [

    written(
        "u01-study-design",

        `${designContext}

Identify and explain your first experimental design technique.`,

        designRubric
    ),

    written(
        "u01-study-design",

        "Identify and explain a second experimental design technique. It must differ from your first technique.",

        designRubric
    ),

    written(
        "u01-study-design",

        "Identify and explain a third experimental design technique. It must differ from your first two techniques.",

        designRubric
    )
];


/* ==================================================
   SECTION 5 — SAMPLING METHODS

   3 questions × 3 points

   Total: 9 points
================================================== */

const samplingRubric = [

    [
        "Identifies a valid sampling scheme not already used in another response.",
        1
    ],

    [
        "Accurately describes how participants or observational units are selected.",
        1
    ],

    [
        "Explains a specific contextual advantage or disadvantage of that sampling scheme.",
        1
    ]
];

const samplingContext =

    `A university is interested in surveying students about their weekly study habits.

Identify three distinct sampling schemes.

For each scheme, explain how the sample would be collected and provide one specific advantage or disadvantage.

Your advantage or disadvantage must relate to the particular sampling mechanism.

Do not repeat a sampling method.`;


const sampling = [

    written(
        "u01-sampling-methods",

        `${samplingContext}

Describe your first sampling scheme.`,

        samplingRubric
    ),

    written(
        "u01-sampling-methods",

        "Describe your second sampling scheme and a contextual advantage or disadvantage.",

        samplingRubric
    ),

    written(
        "u01-sampling-methods",

        "Describe your third sampling scheme and a contextual advantage or disadvantage.",

        samplingRubric
    )
];


/* ==================================================
   SECTION 6 — STATISTICAL INFERENCE

   11 statements

   4 true × 1 point
   7 false × 2 points

   Total: 18 points
================================================== */

const inference = [

    tf(
        "u05-confidence-intervals",

        "A specific 90% confidence interval calculated from a completed survey has a 90% probability of containing the fixed population proportion.",

        false,

        "A particular calculated frequentist interval either contains the parameter or does not. The confidence level refers to long-run coverage of the procedure."
    ),

    tf(
        "u05-confidence-intervals",

        "Before collecting a sample, a valid 95% confidence interval procedure has approximately 95% probability of producing an interval containing the true parameter.",

        true,

        "The future interval is random before the sample is collected, and its coverage is determined by the procedure under its assumptions."
    ),

    tf(
        "u05-hypotheses",

        "Hₐ: p = 0.40 is an appropriate alternative hypothesis when a researcher wants to establish that a population proportion is exactly 40% using an ordinary significance test.",

        false,

        "Equality normally belongs in the null hypothesis. Ordinary significance testing does not establish exact equality through rejection of an alternative null."
    ),

    tf(
        "u05-hypotheses",

        "For a researcher seeking evidence that a population proportion exceeds 0.65, the composite null H₀: p ≤ 0.65 is appropriate, with the conventional test evaluated at the boundary p = 0.65.",

        true,

        "The null contains the parameter values that do not support the directional alternative Hₐ: p > 0.65."
    ),

    tf(
        "u05-hypotheses",

        "Hₐ: p̂₁ − p̂₂ ≠ 0 is an appropriate alternative hypothesis for testing whether two population proportions differ.",

        false,

        "The hypothesis must concern population parameters: Hₐ: p₁ − p₂ ≠ 0."
    ),

    tf(
        "u06-two-proportion-ci",

        "The ordinary confidence interval for the difference between two independent population proportions should use a single pooled sample proportion in both variance terms.",

        false,

        "The ordinary confidence interval uses the separate sample proportions. Pooling is appropriate for the conventional test under the equality null."
    ),

    tf(
        "u06-one-proportion-test",

        "For a conventional one-proportion Z hypothesis test, the standard error should use the sample proportion because the null proportion is assumed to be false.",

        false,

        "The conventional test uses the hypothesized null proportion in its standard error because the null provides the reference model."
    ),

    tf(
        "u06-comparing-proportions",

        "Hypotheses comparing two population proportions can concern a specified nonzero difference rather than only a difference of zero.",

        true,

        "Researchers can formulate hypotheses about specified nonzero population proportion differences, although the testing method must suit that null hypothesis."
    ),

    tf(
        "u05-p-values",

        "If the p-value of a hypothesis test is 0.03, the probability that the null hypothesis is true equals 0.03.",

        false,

        "The p-value measures the probability of a statistic at least as extreme as observed under the null model. It is not the posterior probability that the null is true."
    ),

    tf(
        "u05-decisions",

        "Whenever the p-value is smaller than 0.05, we must reject the null hypothesis regardless of the selected significance level.",

        false,

        "The p-value must be compared with the chosen significance level. A p-value below 0.05 may still exceed a more stringent significance level."
    ),

    tf(
        "u05-decisions",

        "A conventional significance test results in rejecting or failing to reject the null hypothesis, rather than proving that the null hypothesis is true.",

        true,

        "Failure to reject indicates insufficient evidence against the null at the selected significance level."
    )
];


/* ==================================================
   SECTION 7 — DESCRIPTIVE STATISTICS AND INFERENCE

   8 statements

   5 true × 1 point
   3 false × 2 points

   Total: 11 points
================================================== */

const descriptive = [

    tf(
        "u02-center",

        "The arithmetic mean is sensitive to unusually large or unusually small observations.",

        true,

        "Extreme observations affect the sum used to calculate the mean."
    ),

    tf(
        "u02-center",

        "The median is affected by an increase in the magnitude of the largest observation to the same extent as the arithmetic mean.",

        false,

        "The median depends on ordered position and is generally more resistant to extreme observation magnitudes."
    ),

    tf(
        "u02-spread",

        "If running times are measured in seconds, the sample standard deviation is measured in squared seconds.",

        false,

        "The variance is measured in squared seconds. The standard deviation is measured in seconds."
    ),

    tf(
        "u05-critical-values",

        "The central 90% of a standard normal distribution lies between its 0.05 and 0.95 quantiles.",

        true,

        "A central 90% region leaves 5% probability in each tail."
    ),

    tf(
        "u05-test-statistics",

        "A conventional hypothesis test evaluates evidence against the null using a reference distribution determined under the null model.",

        true,

        "The null model provides the reference distribution against which the observed test statistic is evaluated."
    ),

    tf(
        "u05-confidence-intervals",

        "Constructing any confidence interval with 100% coverage is mathematically impossible.",

        false,

        "A trivial interval containing the entire possible parameter space has 100% coverage, though it is generally uninformative."
    ),

    tf(
        "u05-hypotheses",

        "The alternative hypothesis expresses the type of departure from the null for which a researcher seeks statistical evidence.",

        true,

        "The alternative specifies the departure or direction relevant to the research question."
    ),

    tf(
        "u05-decisions",

        "A statistically significant result provides evidence rather than conclusive proof, and its interpretation depends on the study design and model assumptions.",

        true,

        "A significance test does not establish certainty, causation, or practical importance by itself."
    )
];


/* ==================================================
   DIGITAL EXAM INSTRUCTION ACKNOWLEDGMENT

   1 point

   This additional question is a digital
   adaptation because the seven visible
   original sections total 99 points.
================================================== */

const acknowledgment = [

    {
        type: "choice",

        topicId: "u05-decisions",

        prompt:
            "Before submitting, confirm that you understand the examination instructions.",

        options: [

            "I have reviewed the instructions and understand that false statements require corrections, sketches require appropriate labels, and written answers require statistical reasoning."
        ],

        answer: 0,

        explanation:
            "Examination instruction acknowledgment.",

        points: 1
    }
];


/* ==================================================
   BUILD THE COMPLETE EXAM
================================================== */

const sections = [

    [
        "Statistical terminology",
        terminology
    ],

    [
        "Graphical display interpretation",
        graphInterpretation
    ],

    [
        "Graphical display construction",
        graphSketching
    ],

    [
        "Experimental design techniques",
        experimentalDesign
    ],

    [
        "Sampling schemes",
        sampling
    ],

    [
        "Hypotheses, confidence intervals and proportions",
        inference
    ],

    [
        "Descriptive statistics and inference",
        descriptive
    ],

    [
        "Examination instruction acknowledgment",
        acknowledgment
    ]
];

const id = "midterm-01-practice-03-v2";

const questions = sections.flatMap(

    ([section, items], sectionIndex) =>

        items.map((question, index) => ({

            ...question,

            id: `${id}-s${sectionIndex + 1}-q${index + 1}`,

            section,

            label:
                `${sectionIndex + 1}(${String.fromCharCode(97 + index)})`
        }))
);

export const midtermOnePracticeThree = {

    id,

    stage: "midterm-01",

    number: 3,

    title: "Midterm 1 Simulation",

    description:
        "A timed examination modeled on the original Midterm 1 structure, with fresh statistical terminology questions, graphical interpretation, independent graph construction, experimental design, sampling schemes, and statistical inference.",

    durationMinutes: 60,

    questions
};


/* ==================================================
   EXAM VALIDATION
================================================== */

const total = questions.reduce(
    (sum, question) => sum + question.points,
    0
);

if (total !== 100) {

    throw new Error(
        `Midterm 1 Simulation must contain 100 points. Found ${total}.`
    );
}

export default midtermOnePracticeThree;
