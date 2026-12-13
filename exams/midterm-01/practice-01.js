
/* ============================================
   M.H. STAT — MIDTERM 1 PRACTICE EXAMS

   Three fixed 100-point assessments.
   Practice 1 and 2: untimed.
   Practice 3: timed.

   Original practice questions modeled on
   the returned midterm's assessment format.
============================================ */

const tf = (topicId, prompt, answer, explanation) => ({
    type: "tf",
    topicId,
    prompt,
    answer,
    explanation,
    points: answer ? 1 : 2
});

const written = (topicId, prompt, rubric, extra = {}) => ({
    type: "written",
    topicId,
    prompt,
    rubric: rubric.map(([label, points]) => ({
        label, points
    })),
    points: rubric.reduce((sum, item) => sum + item[1], 0),
    ...extra
});

const sketch = (topicId, prompt, rubric, extra = {}) => ({
    ...written(topicId, prompt, rubric, extra),
    type: "sketch"
});


/* --------------------------------------------
   SECTION 1 — STATISTICAL TERMINOLOGY

   12 statements:
   5 true × 1 point
   7 false × 2 points
   Total: 19 points
-------------------------------------------- */

const terminology = [

    {
        topic: "u01-variable-types",
        answer: false,
        variants: [
            ["Variables must have meaningful numerical values to be included in a statistical analysis.",
             "Variables may be numerical or categorical."],

            ["A variable such as a player's team cannot be analyzed statistically because it contains names rather than numbers.",
             "Team membership is a categorical variable that can be analyzed statistically."],

            ["Assigning numbers to jersey colors makes jersey color a quantitative variable.",
             "Numerical labels do not change a categorical variable into a quantitative measurement."]
        ]
    },

    {
        topic: "u01-variable-types",
        answer: true,
        variants: [
            ["Student identification numbers may distinguish cases without being useful quantitative measurements.",
             "Identifiers label cases rather than measure meaningful quantities."],

            ["A player's jersey number can be an identifier rather than a meaningful numerical measurement.",
             "Arithmetic on an identifier need not have a meaningful interpretation."],

            ["Postal codes can consist entirely of digits while still functioning as categorical labels.",
             "Digits alone do not establish that a variable is quantitative."]
        ]
    },

    {
        topic: "u01-populations-samples",
        answer: false,
        variants: [
            ["The population of a survey consists only of the people who actually responded.",
             "The population is the full group of interest; respondents form the observed sample."],

            ["The 120 students selected from a university enrollment list constitute the entire university population.",
             "The selected students form a sample of the population."],

            ["The subjects of a clinical study include everyone to whom researchers want to generalize their results.",
             "Subjects are the individuals studied; the target population is the larger group of interest."]
        ]
    },

    {
        topic: "u01-parameters-statistics",
        answer: false,
        variants: [
            ["A sample mean is a population parameter.",
             "A sample mean is a statistic; a population mean is a parameter."],

            ["The proportion calculated from 80 surveyed students is automatically the true population proportion.",
             "The sample proportion is a statistic estimating the population parameter."],

            ["The standard deviation calculated from a sample is a fixed population parameter.",
             "Sample standard deviation is a statistic estimating population variability."]
        ]
    },

    {
        topic: "u01-variable-types",
        answer: true,
        variants: [
            ["An explanatory variable may be investigated for a possible relationship with a response variable.",
             "Explanatory variables can be used to explain or predict variation in a response."],

            ["In a study predicting exam scores from study hours, exam score is the response variable.",
             "The response is the outcome being modeled."],

            ["In a model predicting baseball hits from practice hours, practice hours can be treated as the explanatory variable.",
             "Practice hours are used as a predictor of the response."]
        ]
    },

    {
        topic: "u01-correlation-causation",
        answer: false,
        variants: [
            ["Explanatory and response variables can only be identified after a causal relationship has been established.",
             "These terms can describe predictive or associational relationships without established causation."],

            ["Calling a variable an explanatory variable proves that it causes changes in the response.",
             "Its role as a predictor does not establish causation."],

            ["Observational studies cannot have explanatory variables because the researchers do not assign treatments.",
             "Observational studies can investigate explanatory and response variables."]
        ]
    },

    {
        topic: "u01-variable-types",
        answer: false,
        variants: [
            ["An alphabetical ordering of favorite sports makes favorite sport an ordinal variable.",
             "Ordinal categories must have an intrinsically meaningful order."],

            ["Ranking eye colors alphabetically turns eye color into ordinal data.",
             "Eye color is nominal because the alphabetical ordering is not substantively meaningful."],

            ["Any categorical variable becomes ordinal when its categories are assigned numbers.",
             "Ordinal classification requires meaningful category ordering, not arbitrary numerical codes."]
        ]
    },

    {
        topic: "u01-populations-samples",
        answer: true,
        variants: [
            ["A dataset with one row per surveyed student contains students as its observational cases.",
             "Cases are the individual observational units represented by the records."],

            ["If a dataset has one row per baseball game, each game is an observational case.",
             "The observational unit is a game in this dataset."],

            ["A dataset with one record per household treats households as its observational units.",
             "Each record represents a household."]
        ]
    },

    {
        topic: "u01-study-design",
        answer: true,
        variants: [
            ["A well-designed randomized experiment can provide stronger evidence of causation than an ordinary observational association.",
             "Random assignment helps balance confounding variables across treatment groups."],

            ["A researcher who assigns participants to different training programs is conducting an experiment.",
             "An experiment involves imposing treatments or conditions."],

            ["Recording participants' existing exercise habits without assigning those habits is an observational study.",
             "The researcher observes rather than imposes the explanatory conditions."]
        ]
    },

    {
        topic: "u01-bias-confounding",
        answer: false,
        variants: [
            ["An association between two variables rules out the possibility that a third variable explains their relationship.",
             "A lurking or confounding variable can explain an observed association."],

            ["A correlation between coffee purchases and exam scores establishes that coffee improves academic performance.",
             "Other variables, such as study time, could explain the association."],

            ["A strong relationship between practice time and athletic performance proves that practice is the sole cause of performance differences.",
             "Association alone cannot establish causation or exclude other explanatory variables."]
        ]
    },

    {
        topic: "u01-study-design",
        answer: true,
        variants: [
            ["A control group provides a comparison condition for evaluating an experimental treatment.",
             "The control condition provides a baseline against which treatment outcomes can be compared."],

            ["Blinding can reduce changes in behavior caused by knowing which treatment was received.",
             "Blinding reduces expectation-related effects."],

            ["A placebo may help researchers separate treatment effects from effects associated with participants' expectations.",
             "A placebo provides a comparison that can account for expectation effects."]
        ]
    },

    {
        topic: "u01-randomization",
        answer: false,
        variants: [
            ["Random sampling in an observational study eliminates confounding between its explanatory and response variables.",
             "Random sampling supports representativeness; random assignment helps balance confounders across treatment groups."],

            ["Randomly selecting athletes for a survey guarantees that differences between their existing training programs are causal.",
             "Random selection does not randomly assign training programs or eliminate confounding."],

            ["Random sampling and random treatment assignment are interchangeable experimental design techniques.",
             "Random sampling concerns participant selection; random assignment concerns treatment allocation."]
        ]
    }
];


/* --------------------------------------------
   SECTION 2 — GRAPH INTERPRETATION
   Total: 15 points
-------------------------------------------- */

const graphScenarios = [

    {
        title: "Average basketball free-throw percentages",
        xLabel: "Season",
        yLabel: "Free-throw percentage",
        x: [2018, 2020, 2022, 2024, 2026],
        groups: [
            { name: "League A", values: [72, 74, 76, 78, 80] },
            { name: "League B", values: [62, 65, 69, 73, 77] }
        ],
        population: "Team-season averages for the teams in the two leagues being displayed.",
        response: "Free-throw percentage",
        group: "League",
        trend: "Both leagues improve; League A remains higher, but the difference narrows.",
        explanation: "Improved training or shot mechanics could contribute to higher percentages, but the graph cannot establish a cause.",
        limitation: "The graph contains group averages, so it cannot establish whether every individual player improved."
    },

    {
        title: "Average assignment completion times",
        xLabel: "Year",
        yLabel: "Time in minutes",
        x: [2022, 2023, 2024, 2025, 2026],
        groups: [
            { name: "Method A", values: [75, 71, 66, 62, 58] },
            { name: "Method B", values: [92, 84, 75, 67, 61] }
        ],
        population: "The annual group-level completion-time records for the two methods.",
        response: "Completion time",
        group: "Method",
        trend: "Completion times decrease in both groups; Method A remains faster, but the gap narrows.",
        explanation: "Familiarity or improved tools could help explain declining completion times, although the display cannot establish causation.",
        limitation: "Group averages do not reveal the distribution of individual completion times."
    },

    {
        title: "Average baseball attendance by division",
        xLabel: "Season",
        yLabel: "Average attendance (thousands)",
        x: [2018, 2020, 2022, 2024, 2026],
        groups: [
            { name: "Division A", values: [22, 20, 24, 28, 30] },
            { name: "Division B", values: [14, 12, 18, 24, 28] }
        ],
        population: "The division-season attendance averages shown in the display.",
        response: "Average attendance",
        group: "Division",
        trend: "Both divisions initially decline, then increase; Division A remains higher, and the gap narrows overall.",
        explanation: "Changes in scheduling, popularity or venue access might contribute to the trends, but the graph does not establish the cause.",
        limitation: "The displayed group averages cannot determine how attendance changed at each individual stadium."
    }
];

function graphQuestions(version) {

    const scenario = graphScenarios[version];

    const chart = {
        title: scenario.title,
        xLabel: scenario.xLabel,
        yLabel: scenario.yLabel,
        x: scenario.x,
        groups: scenario.groups
    };

    return [

        written(
            "u01-populations-samples",
            "Identify the observational population represented by this illustrative graphical display.",
            [[scenario.population, 2]],
            { chart }
        ),

        written(
            "u01-variable-types",
            "Identify all three variables represented in the display. Classify each as numerical or categorical.",
            [
                [`${scenario.xLabel}: numerical.`, 2],
                [`${scenario.response}: numerical.`, 2],
                [`${scenario.group}: categorical.`, 2]
            ],
            { chart }
        ),

        written(
            "u02-interpreting-displays",
            "Describe the overall trend, the within-group trends, and how the groups compare.",
            [
                ["Correctly describes the overall temporal pattern.", 1],
                ["Describes the pattern within both groups.", 1],
                ["Correctly compares the groups and their changing gap: " + scenario.trend, 1]
            ],
            { chart }
        ),

        written(
            "u02-interpreting-displays",
            "Offer a plausible explanation for the observed within-group trends.",
            [
                [scenario.explanation, 1],
                ["Distinguishes a plausible explanation from an established causal conclusion.", 1]
            ],
            { chart }
        ),

        written(
            "u02-interpreting-displays",
            "Describe one important limitation of interpreting the displayed group averages.",
            [
                [scenario.limitation, 2]
            ],
            { chart }
        )
    ];
}


/* --------------------------------------------
   SECTION 3 — GRAPH SELECTION AND SKETCHING
   Six questions × 3 points = 18 points
-------------------------------------------- */

const graphTasks = [

    {
        topic: "u02-numerical-graphs",
        variants: [
            "Compare the distributions of batting averages across four baseball teams.",
            "Compare the distributions of exam scores across three statistics classes.",
            "Compare the distributions of weekly study hours across four university majors."
        ],
        rubric: [
            ["Uses side-by-side boxplots or another suitable distribution comparison.", 1],
            ["Uses a shared numerical scale and clearly identifies each group.", 1],
            ["Shows meaningful distributional variation rather than only group means.", 1]
        ]
    },

    {
        topic: "u02-categorical-graphs",
        variants: [
            "Display how many students participate in each campus club. Students may join multiple clubs.",
            "Display how many athletes play each sport. Athletes may participate in several sports.",
            "Display the number of respondents who use each study application. Multiple selections are permitted."
        ],
        rubric: [
            ["Uses a bar chart suitable for multiple-response categorical data.", 1],
            ["Labels the category and count axes.", 1],
            ["Shows separate counts without assuming mutually exclusive categories.", 1]
        ]
    },

    {
        topic: "u02-categorical-graphs",
        variants: [
            "Display the distribution of students' single favorite baseball teams.",
            "Display the distribution of respondents' single favorite movie genres.",
            "Display the distribution of students' single preferred study locations."
        ],
        rubric: [
            ["Uses a suitable pie chart or categorical bar chart.", 1],
            ["Clearly labels the categories.", 1],
            ["Represents category frequencies or proportions consistently.", 1]
        ]
    },

    {
        topic: "u02-graph-selection",
        variants: [
            "Show how Seattle's annual rainfall changes over a 30-year period.",
            "Show how a baseball team's annual win totals change over 20 seasons.",
            "Show how a university's yearly enrollment changes over several decades."
        ],
        rubric: [
            ["Uses a time-series plot.", 1],
            ["Places time on the horizontal axis and the measured quantity on the vertical axis.", 1],
            ["Displays observations in chronological order with an interpretable trend.", 1]
        ]
    },

    {
        topic: "u02-relationships",
        variants: [
            "Show the relationship between practice hours and free-throw percentages for two basketball teams.",
            "Show the relationship between sleep hours and exam scores for students from two courses.",
            "Show the relationship between exercise time and running speed for two training groups."
        ],
        rubric: [
            ["Uses a scatterplot showing individual pairs of numerical observations.", 1],
            ["Correctly labels both numerical axes.", 1],
            ["Distinguishes the two groups using symbols, colors or a legend.", 1]
        ]
    },

    {
        topic: "u02-graph-selection",
        variants: [
            "Show the locations where hikers observed wildlife within a national park.",
            "Show where visitors reported bicycle thefts around a university campus.",
            "Show the locations where a baseball team's home runs landed inside and around a stadium."
        ],
        rubric: [
            ["Uses an appropriate spatial map or spatial coordinate display.", 1],
            ["Provides meaningful geographic or spatial reference points.", 1],
            ["Displays the locations of individual observations or spatial counts.", 1]
        ]
    }
];

function graphSketches(version) {

    return graphTasks.map(task =>
        sketch(
            task.topic,
            task.variants[version] +
                "\n\nSketch an appropriate graphical display using illustrative data. Include meaningful labels, axes or a legend where appropriate. Briefly justify your choice.",
            task.rubric
        )
    );
}


/* --------------------------------------------
   SECTIONS 4 AND 5 — STUDY DESIGN
   9 points each
-------------------------------------------- */

function designQuestions(version) {

    const situations = [
        "a new baseball training program intended to improve batting performance",
        "a new study technique intended to improve exam performance",
        "a new recovery routine intended to reduce athletes' muscle soreness"
    ];

    const scenario = situations[version];

    return [

        written(
            "u01-randomization",
            `Researchers want to evaluate ${scenario}. Describe random assignment and explain specifically how it improves this experiment.`,
            [
                ["Randomly allocates participating subjects to treatment conditions.", 1],
                ["Explains that assignment helps balance confounding characteristics across groups in expectation.", 1],
                ["Connects the benefit to the given experimental scenario.", 1]
            ]
        ),

        written(
            "u01-study-design",
            `For the experiment investigating ${scenario}, describe an appropriate control group and its purpose.`,
            [
                ["Identifies a suitable baseline or comparison treatment.", 1],
                ["Explains why treatment outcomes must be compared against a baseline.", 1],
                ["Provides a scenario-specific implementation.", 1]
            ]
        ),

        written(
            "u01-study-design",
            version === 1
                ? "Explain how blinding outcome assessors could reduce bias when comparing two study techniques."
                : `Explain how blinding or a feasible placebo condition could improve the experiment investigating ${scenario}.`,
            [
                ["Correctly describes an appropriate blinding or placebo technique.", 1],
                ["Identifies expectation, behavior or assessment bias that it can reduce.", 1],
                ["Explains a feasible application in the scenario.", 1]
            ]
        )
    ];
}

function samplingQuestions(version) {

    const populations = [
        "students enrolled at a university",
        "members of a city's recreational sports leagues",
        "customers of a local bookstore"
    ];

    const population = populations[version];

    const methods = [

        ["Simple random sampling", [
            ["Describes selecting a sample so every possible sample of the specified size has equal selection probability.", 1],
            ["Describes a realistic sampling frame and random selection method.", 1],
            ["Gives a specific advantage or disadvantage, such as representativeness in expectation or difficulty obtaining a complete list.", 1]
        ]],

        ["Convenience sampling", [
            ["Describes recruiting easily accessible individuals.", 1],
            ["Provides a relevant recruitment example.", 1],
            ["Explains a specific advantage or disadvantage, including possible selection bias.", 1]
        ]],

        ["Snowball sampling", [
            ["Describes recruiting initial participants who refer additional participants.", 1],
            ["Applies referral recruitment to the given population.", 1],
            ["Explains a relevant advantage or disadvantage, such as access to hard-to-reach groups or network-based bias.", 1]
        ]]
    ];

    return methods.map(([name, rubric]) =>

        written(
            "u01-sampling-methods",
            `Suppose you want to survey ${population}. Describe how you would use ${name.toLowerCase()} and identify one specific advantage or disadvantage.`,
            rubric
        )
    );
}


/* --------------------------------------------
   SECTION 6 — INFERENCE AND PROPORTIONS

   11 statements: 4 true, 7 false
   Total: 18 points
-------------------------------------------- */

const inference = [

    ["u05-confidence-intervals", false,
        [
            "A particular calculated 90% confidence interval has a 90% probability of containing the fixed population parameter.",
            "After a 95% confidence interval has been calculated, the true population mean is randomly located inside it with probability 0.95.",
            "A realized 99% confidence interval has a frequentist probability of 0.99 of containing the fixed parameter."
        ],
        "The fixed parameter either lies inside the realized interval or does not; confidence describes the long-run coverage of the procedure."
    ],

    ["u05-confidence-intervals", true,
        [
            "Before sampling, a valid 95% confidence interval procedure has approximately 95% coverage under its assumptions.",
            "Repeated application of a valid 90% confidence interval procedure captures the true parameter in approximately 90% of repetitions.",
            "A confidence interval constructed from a future random sample is random before the sample is observed."
        ],
        "Confidence concerns the behavior of the interval-generating procedure over repeated samples."
    ],

    ["u05-hypotheses", false,
        [
            "Hₐ: p = 0.40 is an appropriate alternative hypothesis for demonstrating that the population proportion equals 0.40.",
            "Hₐ: μ = 20 is the usual alternative hypothesis for a two-sided test of whether a population mean differs from 20.",
            "A conventional significance test can establish exact equality simply by assigning equality to its alternative hypothesis."
        ],
        "A conventional alternative specifies departure from the null value, such as ≠, > or <; it does not establish exact equality."
    ],

    ["u05-hypotheses", false,
        [
            "To investigate whether p exceeds 0.60, the alternative hypothesis should be Hₐ: p < 0.60.",
            "To investigate whether a population mean has decreased below 50, use Hₐ: μ > 50.",
            "To test whether a population proportion exceeds 0.75, a suitable null hypothesis is H₀: p > 0.75."
        ],
        [
            "Use Hₐ: p > 0.60.",
            "Use Hₐ: μ < 50.",
            "Use H₀: p ≤ 0.75, evaluated at the boundary p = 0.75 for the conventional test."
        ]
    ],

    ["u05-hypotheses", false,
        [
            "Hₐ: p̂₁ − p̂₂ ≠ 0 is the correct parameter-level alternative for comparing two population proportions.",
            "A hypothesis about the difference between population means should use x̄₁ − x̄₂ as its parameter.",
            "Statistical hypotheses are statements about observed sample statistics rather than unknown population parameters."
        ],
        "Hypotheses concern population parameters, such as p₁ − p₂ or μ₁ − μ₂, rather than observed sample statistics."
    ],

    ["u06-standard-error-selection", false,
        [
            "The ordinary two-proportion confidence interval uses a pooled estimate of the two population proportions.",
            "Pooling is required when constructing an ordinary confidence interval for p₁ − p₂.",
            "The standard error for an ordinary two-proportion confidence interval assumes that both population proportions are equal."
        ],
        "The ordinary two-proportion confidence interval uses separate sample proportions; pooling is used in the standard equality hypothesis test."
    ],

    ["u06-one-proportion-test", false,
        [
            "The standard error of a conventional one-proportion Z test is calculated by assuming the alternative hypothesis is true.",
            "A one-proportion Z test for H₀: p = 0.30 must use p̂ instead of 0.30 in its null standard error.",
            "The null distribution for a one-proportion Z test is constructed using the alternative parameter value."
        ],
        "The conventional null standard error uses the hypothesized null proportion p₀."
    ],

    ["u06-comparing-proportions", true,
        [
            "A hypothesis about the difference between two population proportions can specify a nonzero difference.",
            "A research hypothesis may ask whether the difference between two population proportions exceeds 0.10.",
            "The null value for a comparison of population proportions need not always be zero."
        ],
        "A nonzero benchmark is possible, although the standard pooled equality-test formula does not automatically apply."
    ],

    ["u05-p-values", false,
        [
            "A p-value of 0.03 means there is a 3% probability that the null hypothesis is true.",
            "A p-value of 0.10 means the alternative hypothesis has a 90% probability of being true.",
            "A p-value measures the probability that the observed result occurred by chance alone."
        ],
        "A p-value is the probability, under the null hypothesis and model assumptions, of obtaining a statistic at least as extreme as the observed statistic in the relevant direction or directions."
    ],

    ["u05-decisions", true,
        [
            "A p-value of 0.04 leads to rejection at α = 0.05 but not at α = 0.01.",
            "The rejection decision depends on the chosen significance level as well as the p-value.",
            "A p-value of 0.08 does not lead to rejection when α = 0.05."
        ],
        "Reject the null when the p-value is at or below the chosen significance level."
    ],

    ["u05-decisions", true,
        [
            "Failing to reject a null hypothesis does not establish that the null hypothesis is true.",
            "Insufficient evidence for a difference is not equivalent to proof that there is no difference.",
            "A nonsignificant test result can occur even when the alternative hypothesis is true."
        ],
        "Failure to reject may reflect limited evidence or low power, not proof of the null."
    ]
];


/* --------------------------------------------
   SECTION 7 — DESCRIPTIVE STATISTICS

   8 statements: 4 true, 4 false
   Total: 12 points
-------------------------------------------- */

const descriptive = [

    ["u02-center", true,
        [
            "The arithmetic mean is sensitive to unusually large observations.",
            "Adding a sufficiently large observation can increase the mean substantially.",
            "The mean is generally pulled toward the longer tail of a skewed distribution."
        ],
        "The mean incorporates the numerical magnitude of every observation."
    ],

    ["u02-center", false,
        [
            "The median is generally more sensitive to extreme observations than the mean.",
            "Changing the largest observation to an extremely large value necessarily changes the median by a large amount.",
            "The median is calculated by summing every observation and dividing by the sample size."
        ],
        "The median is based on the middle ordered position and is generally resistant to extreme values."
    ],

    ["u02-spread", false,
        [
            "If observations are measured in centimeters, their standard deviation is measured in squared centimeters.",
            "A sample of weights in kilograms has variance measured in kilograms rather than squared kilograms.",
            "The standard deviation and variance always have the same measurement units."
        ],
        [
            "Standard deviation is measured in centimeters; variance is measured in squared centimeters.",
            "Variance is measured in squared kilograms; standard deviation is measured in kilograms.",
            "Standard deviation has the original units, whereas variance has squared units."
        ]
    ],

    ["u05-critical-values", true,
        [
            "The central 95% of a standard normal distribution lies approximately between −1.96 and 1.96.",
            "A central 90% standard normal interval leaves approximately 5% probability in each tail.",
            "A two-sided 95% normal confidence interval uses the 0.975 quantile as its positive critical value."
        ],
        "The total probability outside the central interval is divided between its two tails."
    ],

    ["u05-hypotheses", true,
        [
            "A significance test evaluates evidence against the null by considering what would occur if the null were true.",
            "The null distribution represents the statistic's sampling behavior under the null model.",
            "A test statistic is compared with a reference distribution determined under the null hypothesis."
        ],
        "Hypothesis testing uses the null model as the reference for assessing unusual results."
    ],

    ["u05-confidence-intervals", false,
        [
            "No confidence procedure can have 100% coverage.",
            "A 100% confidence interval for an unrestricted mean is logically impossible.",
            "A confidence set containing the entire parameter space cannot have 100% coverage."
        ],
        "A trivial confidence set containing all possible parameter values has 100% coverage, but may provide no useful precision."
    ],

    ["u05-hypotheses", true,
        [
            "The alternative hypothesis describes the departure from the null for which evidence is sought.",
            "A directional alternative hypothesis specifies the direction of the effect being investigated.",
            "A two-sided alternative allows departures in either direction from the hypothesized null value."
        ],
        "The alternative determines which departures from the null are relevant to the investigation."
    ],

    ["u05-decisions", false,
        [
            "A single statistically significant test proves a scientific hypothesis conclusively.",
            "Once a study produces a significant p-value, replication is unnecessary.",
            "A statistically significant association automatically establishes a causal effect."
        ],
        "A significance test provides evidence, not conclusive proof or automatic causal justification; study design and replication remain important."
    ]
];


/* --------------------------------------------
   BUILD THREE FIXED EXAM VERSIONS
-------------------------------------------- */

function makeExam(version) {

    const number = version + 1;

    const sections = [

        ["Statistical terminology",
            terminology.map(item => {
                const [prompt, explanation] =
                    item.variants[version];

                return tf(
                    item.topic,
                    prompt,
                    item.answer,
                    explanation
                );
            })
        ],

        ["Graph interpretation",
            graphQuestions(version)
        ],

        ["Graph selection and sketching",
            graphSketches(version)
        ],

        ["Experimental design",
            designQuestions(version)
        ],

        ["Sampling methods",
            samplingQuestions(version)
        ],

        ["Hypotheses, confidence and proportions",
            inference.map(([topic, answer, prompts, explanation]) =>
                tf(
                    topic,
                    prompts[version],
                    answer,
                    Array.isArray(explanation)
                        ? explanation[version]
                        : explanation
                )
            )
        ],

        ["Descriptive statistics and inference",
            descriptive.map(([topic, answer, prompts, explanation]) =>
                tf(
                    topic,
                    prompts[version],
                    answer,
                    Array.isArray(explanation)
                        ? explanation[version]
                        : explanation
                )
            )
        ]
    ];

    const id = `midterm-01-practice-0${number}`;

    const questions = sections.flatMap(
        ([section, items], sectionIndex) =>
            items.map((q, index) => ({
                ...q,
                id: `${id}-s${sectionIndex + 1}-q${index + 1}`,
                section,
                label: `${sectionIndex + 1}(${String.fromCharCode(97 + index)})`
            }))
    );

    return {
        id,
        stage: "midterm-01",
        number,
        title: [
            "Foundation Check",
            "Applied Understanding",
            "Midterm 1 Simulation"
        ][version],
        description: [
            "Establish your baseline across the first midterm's core topics.",
            "Apply the same statistical reasoning to unfamiliar scenarios.",
            "Complete a fresh assessment under simulated exam conditions."
        ][version],

        // Only Practice 3 has a timer.
        durationMinutes: version === 2 ? 60 : null,

        questions
    };
}

export const midtermOneExams = [
    makeExam(0),
    makeExam(1),
    makeExam(2)
];






















