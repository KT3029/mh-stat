
/* ==================================================
   M.H. STAT
   MIDTERM 1 — PRACTICE EXAM 2

   APPLIED UNDERSTANDING

   Total points: 100
   Time limit: Unlimited

   Question formats:
   - Multiple choice
   - True/false with corrections
   - Numerical calculations
   - Written responses
   - Graph sketching
   - Procedural error identification
================================================== */


/* ==================================================
   QUESTION BUILDERS
================================================== */

const choice = (
    topicId,
    prompt,
    options,
    answer,
    explanation,
    points = 2
) => ({
    type: "choice",
    topicId,
    prompt,
    options,
    answer,
    explanation,
    points
});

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

const numeric = (
    topicId,
    prompt,
    answer,
    explanation,
    points = 2,
    tolerance = 0.01
) => ({
    type: "number",
    topicId,
    prompt,
    answer,
    explanation,
    points,
    tolerance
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

const procedure = (
    topicId,
    prompt,
    statements,
    explanation
) => ({
    type: "procedure",
    topicId,
    prompt,
    statements: statements.map(
        ([text, error, correction]) => ({
            text,
            error,
            correction
        })
    ),
    explanation,
    points: statements.filter(
        item => item[1]
    ).length * 3
});


/* ==================================================
   SECTION 1 — APPLIED STATISTICAL TERMINOLOGY

   8 multiple-choice questions × 2 points

   Total: 16 points
================================================== */

const terminology = [

    choice(
        "u01-populations-samples",

        `A university randomly selects 240 students from its undergraduate enrollment records.

The researchers record each student's commute duration, transportation method, and year in school.

What is the population of interest?`,

        [
            "The 240 students who were selected.",
            "All undergraduate students at the university.",
            "All university students in the United States.",
            "The transportation methods recorded in the dataset."
        ],

        1,

        "The population is the entire group the researchers intend to study. The selected 240 students form the sample."
    ),

    choice(
        "u01-variable-types",

        `A baseball dataset contains:

Player ID
Batting average
Team
Number of hits
Performance category: low, medium, high

Which classification is correct?`,

        [
            "Player ID is a continuous numerical measurement.",
            "Team is ordinal because team names can be alphabetized.",
            "Performance category is ordinal categorical.",
            "Number of hits is continuous because it is numerical."
        ],

        2,

        "Performance categories possess an intrinsically meaningful ordering. Number of hits is discrete, while team is nominal."
    ),

    choice(
        "u01-parameters-statistics",

        `Among 150 surveyed students, 42% report using public transportation.

Which statement correctly identifies the statistic and parameter?`,

        [
            "42% is the population parameter.",
            "42% is a sample statistic estimating the population proportion.",
            "The 150 students represent the population parameter.",
            "The population proportion is necessarily 42%."
        ],

        1,

        "The observed sample proportion is a statistic. The population proportion remains an unknown parameter."
    ),

    choice(
        "u01-variable-types",

        `A researcher investigates whether daily caffeine consumption is associated with nightly sleep duration.

Which classification is appropriate?`,

        [
            "Sleep duration must be the explanatory variable because it is numerical.",
            "Caffeine consumption is the explanatory variable, and sleep duration is the response.",
            "Both variables must be categorical.",
            "Explanatory and response variables cannot be assigned in observational studies."
        ],

        1,

        "The researchers are investigating whether caffeine consumption explains variation in sleep duration. This terminology does not establish causation."
    ),

    choice(
        "u01-study-design",

        `Researchers randomly select 100 adults and ask about their existing exercise habits and resting heart rates.

Which statement is most accurate?`,

        [
            "This is a randomized experiment.",
            "This is observational because researchers do not assign exercise habits.",
            "Random sampling establishes causation.",
            "This is a double-blind clinical trial."
        ],

        1,

        "Random selection concerns sampling. An experiment requires researchers to impose treatments or conditions."
    ),

    choice(
        "u01-bias-confounding",

        `Students who attend more tutoring sessions tend to receive higher exam scores.

However, highly motivated students are also more likely to attend tutoring.

Why is motivation important?`,

        [
            "Motivation must be the response variable.",
            "Motivation may confound the relationship between tutoring and scores.",
            "Motivation proves tutoring has no effect.",
            "Motivation is irrelevant because the association is positive."
        ],

        1,

        "Motivation may be related to both tutoring participation and examination performance, complicating causal interpretation."
    ),

    choice(
        "u01-randomization",

        `A researcher recruits 80 volunteers and randomly assigns them to two study programs.

Which conclusion is most defensible?`,

        [
            "Random assignment guarantees the volunteers represent every student.",
            "Random assignment supports causal comparison between the programs, subject to study limitations.",
            "The study is observational because volunteers were recruited.",
            "Random assignment eliminates every possible source of bias."
        ],

        1,

        "Random assignment helps balance confounders between experimental groups. Volunteer recruitment can still limit population generalization."
    ),

    choice(
        "u02-correlation",

        `The correlation between training hours and race completion time is r = −0.82.

Which interpretation is correct?`,

        [
            "Training causes race times to decrease by 82%.",
            "There is a strong negative linear association.",
            "82% of athletes improve their times.",
            "Every additional training hour reduces time by 0.82 minutes."
        ],

        1,

        "Correlation describes the direction and strength of a linear association. It is not a slope, percentage improvement, or causal effect."
    )
];


/* ==================================================
   SECTION 2 — NUMERICAL REASONING

   8 questions

   Total: 20 points
================================================== */

const calculations = [

    numeric(
        "u02-center",

        `Five students report the following weekly study hours:

2, 4, 5, 7, 12

Calculate the arithmetic mean.`,

        6,

        "Mean = (2 + 4 + 5 + 7 + 12)/5 = 30/5 = 6 hours.",

        2
    ),

    numeric(
        "u02-center",

        `The following observations are recorded:

2, 4, 5, 7, 40

Calculate the median.`,

        5,

        "The ordered middle observation is 5. The median is relatively resistant to extreme observations.",

        2
    ),

    written(
        "u02-outliers",

        `Consider these two datasets:

Dataset A: 2, 4, 5, 7, 12

Dataset B: 2, 4, 5, 7, 40

Explain how replacing 12 with 40 affects the mean and median.

Identify which measure of center is more resistant to extreme observations.`,

        [
            [
                "The mean increases from 6 to 11.6.",
                1
            ],
            [
                "The median remains equal to 5.",
                1
            ],
            [
                "The median is more resistant to extreme values.",
                1
            ]
        ]
    ),

    numeric(
        "u05-standard-error",

        `Individual examination scores have population standard deviation σ = 16.

A random sample contains 64 students.

Calculate the standard error of the sample mean.`,

        2,

        "SE = σ/√n = 16/√64 = 16/8 = 2 points.",

        2
    ),

    numeric(
        "u05-standard-error",

        `A researcher increases the sample size from 64 to 256.

The population standard deviation remains 16.

Calculate the new standard error of the sample mean.`,

        1,

        "SE = 16/√256 = 16/16 = 1. Quadrupling the sample size halves the standard error.",

        2
    ),

    numeric(
        "u06-one-proportion-ci",

        `A survey of 200 students finds that 120 use public transportation.

Calculate the observed sample proportion.

Enter your answer as a decimal.`,

        0.6,

        "The sample proportion is 120/200 = 0.60.",

        2,

        0.001
    ),

    numeric(
        "u06-two-proportion-test",

        `Two independent samples produce the following results:

Group A:
72 successes out of 120 observations.

Group B:
48 successes out of 80 observations.

Calculate the pooled sample proportion used for the conventional test of H₀: pA = pB.

Enter your answer as a decimal.`,

        0.6,

        "Pooled proportion = (72 + 48)/(120 + 80) = 120/200 = 0.60.",

        3,

        0.001
    ),

    written(
        "u06-standard-error-selection",

        `Explain why the ordinary confidence interval for the difference between two independent population proportions uses separate sample proportions, while the conventional equality hypothesis test uses a pooled proportion.`,

        [
            [
                "The equality test evaluates a null hypothesis specifying a common population proportion.",
                1
            ],
            [
                "Pooling estimates that common proportion under the null.",
                1
            ],
            [
                "The ordinary confidence interval does not impose equality and uses separate sample estimates.",
                1
            ]
        ]
    )
];


/* ==================================================
   SECTION 3 — GRAPHICAL REASONING

   Total: 18 points

   Illustrative data, not real historical records.
================================================== */

const attendanceChart = {

    title:
        "Illustrative average attendance at two sports venues",

    xLabel:
        "Season",

    yLabel:
        "Average attendance (thousands)",

    x: [
        2014,
        2016,
        2018,
        2020,
        2022,
        2024
    ],

    groups: [

        {
            name: "Venue A",

            values: [
                22,
                24,
                26,
                18,
                28,
                32
            ]
        },

        {
            name: "Venue B",

            values: [
                12,
                16,
                20,
                14,
                26,
                30
            ]
        }
    ]
};

const graphicalReasoning = [

    written(
        "u01-variable-types",

        `Examine the graphical display.

Identify the three variables represented by the graph and classify each as numerical or categorical.`,

        [
            [
                "Season/year is numerical.",
                1
            ],
            [
                "Average attendance is numerical.",
                1
            ],
            [
                "Venue is categorical.",
                1
            ]
        ],

        {
            chart: attendanceChart
        }
    ),

    written(
        "u02-interpreting-displays",

        `Describe the overall trend in attendance.

Your answer should discuss both venues, the temporary decline, and how the difference between venues changes over time.`,

        [
            [
                "Attendance generally increases over the full period for both venues.",
                1
            ],
            [
                "Both venues experience a decline in 2020.",
                1
            ],
            [
                "Venue A remains higher throughout.",
                1
            ],
            [
                "The difference narrows overall, from 10 thousand to 2 thousand.",
                1
            ]
        ],

        {
            chart: attendanceChart
        }
    ),

    {
    ...numeric(
            "u02-interpreting-displays",

            `Using the graphical display, calculate the difference between the average attendance of Venue A and Venue B in 2014.

    Enter your answer in thousands of attendees.`,

            10,

            "Venue A has 22 thousand attendees and Venue B has 12 thousand. The difference is 10 thousand.",

            2
        ),

    chart: attendanceChart
},

    written(
        "u02-interpreting-displays",

        `A student concludes:

"Every individual sporting event at Venue B became more popular between 2014 and 2024."

Explain why this conclusion is not justified by the graph.`,

        [
            [
                "The graph presents seasonal averages, not attendance at every individual event.",
                1
            ],
            [
                "An increase in an average does not establish that every individual event increased.",
                1
            ],
            [
                "Individual-event data would be needed to investigate the claim.",
                1
            ]
        ],

        {
            chart: attendanceChart
        }
    ),

    sketch(
        "u02-numerical-graphs",

        `A researcher records the distribution of commute durations for students traveling by:

Bus
Car
Bicycle
Walking

Sketch an appropriate graph comparing the four distributions.

Use illustrative values and include the necessary labels.

Do not simply compare the four means.`,

        [
            [
                "Uses side-by-side boxplots or another appropriate distribution comparison.",
                1
            ],
            [
                "Labels transportation groups and the numerical commute-time scale.",
                1
            ],
            [
                "Displays within-group variation, rather than only a single value per group.",
                1
            ]
        ]
    ),

    sketch(
        "u02-relationships",

        `A researcher records weekly training hours and race completion times for beginner and advanced runners.

Sketch an appropriate graph showing the relationship between both numerical variables while distinguishing the two groups.

Use illustrative observations.`,

        [
            [
                "Uses a scatterplot showing individual paired numerical observations.",
                1
            ],
            [
                "Labels training hours and race completion time.",
                1
            ],
            [
                "Distinguishes runner groups using symbols, colors, or a legend.",
                1
            ]
        ]
    )
];


/* ==================================================
   SECTION 4 — STUDY DESIGN AND SAMPLING

   6 written questions

   Total: 18 points
================================================== */

const studyDesign = [

    written(
        "u01-randomization",

        `A university wants to determine whether a new tutoring program improves exam performance.

Researchers have recruited 100 students.

Describe how random assignment should be used and explain why it improves the experiment.`,

        [
            [
                "Randomly assigns recruited participants to experimental groups.",
                1
            ],
            [
                "Identifies the tutoring and comparison conditions.",
                1
            ],
            [
                "Explains how assignment helps balance potential confounders.",
                1
            ]
        ]
    ),

    written(
        "u01-study-design",

        `Researchers investigate whether a new sports drink improves reaction time.

Explain how a control or placebo condition could improve this experiment.`,

        [
            [
                "Identifies an appropriate comparison or placebo drink.",
                1
            ],
            [
                "Explains how conditions should be similar apart from the treatment.",
                1
            ],
            [
                "Explains why a comparison helps isolate the treatment's effect.",
                1
            ]
        ]
    ),

    written(
        "u01-study-design",

        `In the same sports drink experiment, explain the difference between single-blind and double-blind experimental designs.`,

        [
            [
                "Explains that participants do not know their assigned treatment in a participant-blinded design.",
                1
            ],
            [
                "Explains that relevant investigators or outcome assessors are also blinded in a double-blind design.",
                1
            ],
            [
                "Connects blinding to reducing expectation or measurement bias.",
                1
            ]
        ]
    ),

    written(
        "u01-sampling-methods",

        `A university has a complete list of enrolled students.

Describe how to obtain a simple random sample of 100 students.

State one specific advantage of this approach.`,

        [
            [
                "Uses a complete sampling frame and a random selection mechanism.",
                1
            ],
            [
                "Describes selection so each possible sample of size 100 has equal probability.",
                1
            ],
            [
                "Explains a relevant advantage, such as reducing selection bias or enabling probability-based inference.",
                1
            ]
        ]
    ),

    written(
        "u01-sampling-methods",

        `A researcher surveys the first 100 students entering the campus library.

Identify the sampling method and explain one specific disadvantage.`,

        [
            [
                "Identifies convenience sampling.",
                1
            ],
            [
                "Explains that participants are selected because they are easily accessible.",
                1
            ],
            [
                "Identifies a relevant coverage or selection concern, such as overrepresenting library users.",
                1
            ]
        ]
    ),

    written(
        "u01-sampling-methods",

        `A researcher studies students participating in an informal campus activity.

Initial participants are asked to refer additional participants.

Identify this sampling method and explain one advantage or disadvantage specific to it.`,

        [
            [
                "Identifies snowball sampling.",
                1
            ],
            [
                "Explains recruitment through participant referrals.",
                1
            ],
            [
                "Identifies a relevant benefit or limitation, such as reaching difficult-to-identify participants or overrepresenting connected social networks.",
                1
            ]
        ]
    )
];


/* ==================================================
   SECTION 5 — STATISTICAL ERROR IDENTIFICATION

   Four erroneous statements × 3 points

   Total: 12 points
================================================== */

const proceduralReasoning = [

    procedure(
        "u05-decisions",

        `A researcher investigates whether more than 60% of university students regularly exercise.

A random sample of 200 students contains 136 who regularly exercise.

Review the proposed statistical analysis.

Identify every incorrect statement and provide a specific correction.

Some statements are correct.

Scoring:
1 point for correctly identifying an error.
2 additional points for a correct explanation and correction.
Incorrectly identifying a valid step as an error may incur a deduction.`,

        [

            [
                "The sample proportion is 136/200 = 0.68.",

                false,

                "Correct. The sample proportion is the observed number of successes divided by the sample size."
            ],

            [
                "The hypotheses are H₀: p̂ = 0.60 and Hₐ: p̂ > 0.60.",

                true,

                "The hypotheses must concern the population proportion: H₀: p = 0.60 and Hₐ: p > 0.60, with the null evaluated at its boundary."
            ],

            [
                "For the conventional hypothesis test, calculate the standard error using the observed sample proportion 0.68.",

                true,

                "Use the null proportion: SE₀ = √[0.60(0.40)/200]."
            ],

            [
                "The appropriate alternative is directional, so this is a right-tailed test.",

                false,

                "Correct. The researchers seek evidence that p is greater than 0.60."
            ],

            [
                "If the p-value is 0.01, the null hypothesis has a 1% probability of being true.",

                true,

                "A p-value is a probability of obtaining a test statistic at least as extreme as observed, in the relevant direction, assuming the null model."
            ],

            [
                "If the test rejects H₀, it proves that the population proportion equals the observed value of 0.68.",

                true,

                "Rejection provides evidence against the null and in favor of the directional alternative. It does not determine the exact population proportion."
            ]
        ],

        "Correct hypotheses use population parameters. The null proportion determines the conventional one-proportion test standard error. The p-value and conclusion must be interpreted conditionally."
    )
];


/* ==================================================
   SECTION 6 — STATISTICAL INFERENCE

   8 question parts

   Total: 16 points
================================================== */

const inference = [

    tf(
        "u05-confidence-intervals",

        "A particular calculated 95% frequentist confidence interval has a 95% probability of containing the fixed population parameter.",

        false,

        "The calculated interval either contains the fixed parameter or does not. The 95% confidence level describes the long-run coverage of the procedure."
    ),

    tf(
        "u05-p-values",

        "The p-value is calculated using a reference distribution that assumes the null hypothesis and relevant model assumptions.",

        true,

        "The null reference distribution is used to assess the extremeness of the observed statistic."
    ),

    tf(
        "u05-decisions",

        "A p-value of 0.07 requires rejecting the null hypothesis whenever the significance level is 0.05.",

        false,

        "Because 0.07 exceeds 0.05, fail to reject the null hypothesis."
    ),

    tf(
        "u05-hypotheses",

        "The alternative hypothesis expresses the departure from the null for which evidence is sought.",

        true,

        "The alternative determines the type and direction of departures relevant to the test."
    ),

    choice(
        "u05-critical-values",

        `Which standard normal quantiles are used for a conventional two-sided 95% confidence interval?`,

        [
            "0.05 and 0.95",
            "0.025 and 0.975",
            "0.25 and 0.75",
            "0 and 1"
        ],

        1,

        "A central 95% interval leaves 2.5% of probability in each tail.",

        2
    ),

    numeric(
        "u05-test-statistics",

        `A researcher tests H₀: p = 0.50.

The observed sample proportion is 0.60, and the standard error under the null is 0.04.

Calculate the standardized Z statistic.`,

        2.5,

        "Z = (0.60 − 0.50)/0.04 = 2.5.",

        2
    ),

    written(
        "u05-decisions",

        `A researcher investigates whether the population proportion of students who prefer online textbooks differs from 0.50.

The hypothesis test produces p = 0.032.

Use α = 0.05 and write a complete statistical conclusion.`,

        [
            [
                "Correctly compares 0.032 with 0.05.",
                1
            ],
            [
                "Rejects the null hypothesis.",
                1
            ],
            [
                "States evidence that the population proportion differs from 0.50 without claiming proof.",
                1
            ]
        ]
    ),

    written(
        "u05-confidence-intervals",

        `A 90% confidence interval for the population proportion of students who commute by public transportation is (0.38, 0.52).

Interpret the interval in context and explain why it does not mean that 90% of students have proportions between 0.38 and 0.52.`,

        [
            [
                "Identifies the population proportion.",
                1
            ],
            [
                "Includes the 90% confidence level and both endpoints.",
                1
            ],
            [
                "Explains that confidence refers to estimation of a population parameter.",
                1
            ],
            [
                "Distinguishes the interval from a statement about individual observations.",
                1
            ]
        ]
    )
];


/* ==================================================
   BUILD EXAM
================================================== */

const sections = [

    [
        "Statistical terminology and application",
        terminology
    ],

    [
        "Numerical reasoning and calculations",
        calculations
    ],

    [
        "Graphical interpretation and sketching",
        graphicalReasoning
    ],

    [
        "Experimental design and sampling",
        studyDesign
    ],

    [
        "Identifying statistical procedure errors",
        proceduralReasoning
    ],

    [
        "Statistical inference and interpretation",
        inference
    ]
];

const id = "midterm-01-practice-02-v2";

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

export const midtermOnePracticeTwo = {

    id,

    stage: "midterm-01",

    number: 2,

    title: "Applied Understanding",

    description:
        "An untimed application-based assessment featuring calculations, unfamiliar research scenarios, graphical reasoning, written explanations, and statistical procedure corrections.",

    durationMinutes: null,

    questions
};


/* ==================================================
   VALIDATION
================================================== */

const total = questions.reduce(
    (sum, question) => sum + question.points,
    0
);

if (total !== 100) {

    throw new Error(
        `Practice 2 must contain 100 points. Found ${total}.`
    );
}

export default midtermOnePracticeTwo;
