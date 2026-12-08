
/*
    M.H. STAT
    Dynamic curriculum loader

    Reads the manifest and imports each unit.
    No need to edit this file when adding lessons.
*/

export async function loadCurriculum() {

    const manifestURL = new URL(
        "../units/manifest.json",
        import.meta.url
    );

    const response = await fetch(manifestURL, {
        cache: "no-cache"
    });

    if (!response.ok) {
        throw new Error("Could not load the unit manifest.");
    }

    const unitFiles = await response.json();

    const units = await Promise.all(
        unitFiles.map(async filename => {

            const unitURL = new URL(
                filename,
                manifestURL
            );

            const module = await import(unitURL.href);

            return module.default;
        })
    );

    const topicIds = new Set();

    units.forEach(unit => {

        if (!unit.id || !Array.isArray(unit.topics)) {
            throw new Error("Invalid unit structure.");
        }

        unit.topics.forEach(topic => {

            if (topicIds.has(topic.id)) {
                throw new Error(
                    `Duplicate topic ID: ${topic.id}`
                );
            }

            topicIds.add(topic.id);

            if (topic.questions.length !== 3) {
                throw new Error(
                    `${topic.title} must have three questions.`
                );
            }
        });
    });

    return units;
}
