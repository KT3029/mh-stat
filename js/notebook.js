
/* ==================================================
   M.H. STAT — STUDY NOTEBOOK

   Persistent text highlighting
   Personal annotations
   Lesson bookmarks
   Search and filters
   Important passages
   Export and import
   Original lesson navigation

   No external dependencies.
================================================== */

const STORAGE_KEY = "mh-stat-notebook-v1";


const COLORS = {
    red: {
        name: "Red",
        value: "#cf7272",
        label: "Revisit",
        category: "Priority Review",
        description: "Critical concepts to review before the exam"
    },
    blue: {
        name: "Blue",
        value: "#829fc9",
        label: "Definition",
        category: "Definition Library",
        description: "Important definitions and terminology"
    },
    purple: {
        name: "Purple",
        value: "#a18bd1",
        label: "Formula",
        category: "Formula Collection",
        description: "Formulas, equations and calculations"
    },
    green: {
        name: "Green",
        value: "#68a987",
        label: "Example",
        category: "Worked Examples",
        description: "Useful worked examples and applications"
    },

    yellow: {
    name: "Yellow",
    value: "#d4ad68",
    label: "General",
    category: "General Notes",
    description: "General information worth saving or remembering"
    }
};

const DEFAULT_COLOR = "yellow";




const MAX_TEXT_LENGTH = 12000;
const MAX_NOTE_LENGTH = 10000;


/* ==================================================
   GENERAL HELPERS
================================================== */

function el(tag, className = "", text) {

    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

function button(text, action, style = "") {

    const node = el(
        "button",
        `nb-button ${style}`,
        text
    );

    node.type = "button";

    node.addEventListener("click", action);

    return node;
}

function uid() {

    if (globalThis.crypto?.randomUUID) {
        return crypto.randomUUID();
    }

    return Date.now().toString(36)
        + "-"
        + Math.random().toString(36).slice(2);
}

function dateLabel(value) {

    const date = new Date(value);

    return Number.isNaN(date.getTime())

        ? "Unknown date"

        : date.toLocaleDateString(
            undefined,
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );
}

function colorValue(name) {

    return COLORS[name]?.value
        || COLORS.yellow.value;
}

function downloadFile(
    filename,
    content,
    type
) {

    const blob = new Blob(
        [content],
        { type }
    );

    const url = URL.createObjectURL(blob);

    const link = el("a");

    link.href = url;
    link.download = filename;

    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
}


/* ==================================================
   STORAGE & VALIDATION
================================================== */

function emptyNotebook() {

    return {
        version: 1,
        highlights: [],
        bookmarks: []
    };
}

function cleanHighlight(entry) {

    if (
        !entry ||
        typeof entry.id !== "string" ||
        typeof entry.topicId !== "string" ||
        typeof entry.quote !== "string" ||
        !entry.quote.trim()
    ) {
        return null;
    }

    return {

        id: entry.id.slice(0, 200),

        topicId:
            entry.topicId.slice(0, 200),

        quote:
            entry.quote.slice(0, MAX_TEXT_LENGTH),

        start:
            Number.isInteger(entry.start)
            && entry.start >= 0

                ? entry.start

                : null,

        end:
            Number.isInteger(entry.end)
            && entry.end >= 0

                ? entry.end

                : null,

        prefix:
            typeof entry.prefix === "string"
                ? entry.prefix.slice(-100)
                : "",

        suffix:
            typeof entry.suffix === "string"
                ? entry.suffix.slice(0, 100)
                : "",

        color:
            Object.hasOwn(COLORS, entry.color)
                ? entry.color
                : DEFAULT_COLOR,

        note:
            typeof entry.note === "string"
                ? entry.note.slice(0, MAX_NOTE_LENGTH)
                : "",

        starred:
            Boolean(entry.starred),

        createdAt:
            Number.isFinite(entry.createdAt)
                ? entry.createdAt
                : Date.now(),

        updatedAt:
            Number.isFinite(entry.updatedAt)
                ? entry.updatedAt
                : Date.now()
    };
}

function cleanBookmark(entry) {

    if (
        !entry ||
        typeof entry.topicId !== "string"
    ) {
        return null;
    }

    return {

        topicId: entry.topicId.slice(0, 200),

        note:
            typeof entry.note === "string"
                ? entry.note.slice(0, MAX_NOTE_LENGTH)
                : "",

        starred: Boolean(entry.starred),

        createdAt:
            Number.isFinite(entry.createdAt)
                ? entry.createdAt
                : Date.now(),

        updatedAt:
            Number.isFinite(entry.updatedAt)
                ? entry.updatedAt
                : Date.now()
    };
}

function validateNotebook(data) {

    if (
        !data ||
        data.version !== 1 ||
        !Array.isArray(data.highlights) ||
        !Array.isArray(data.bookmarks)
    ) {
        throw new Error(
            "This is not a valid M.H. STAT notebook backup."
        );
    }

    const highlights = new Map();
    const bookmarks = new Map();

    data.highlights.forEach(entry => {

        const clean = cleanHighlight(entry);

        if (clean) {
            highlights.set(clean.id, clean);
        }
    });

    data.bookmarks.forEach(entry => {

        const clean = cleanBookmark(entry);

        if (clean) {
            bookmarks.set(
                clean.topicId,
                clean
            );
        }
    });

    return {
        version: 1,
        highlights: [...highlights.values()],
        bookmarks: [...bookmarks.values()]
    };
}

function loadNotebook() {

    try {

        const saved =
            localStorage.getItem(STORAGE_KEY);

        if (!saved) {

            return {
                data: emptyNotebook(),
                error: ""
            };
        }

        return {
            data: validateNotebook(
                JSON.parse(saved)
            ),
            error: ""
        };

    } catch {

        return {
            data: emptyNotebook(),
            error:
                "Saved notebook data could not be read. "
                + "Import a valid backup if you have one."
        };
    }
}


/* ==================================================
   TEXT ANCHORING
================================================== */

/*
   Restrict highlighting to instructional text.

   Interactive controls, simulations, SVG graphs,
   and the mastery quiz are intentionally excluded.
*/

function eligibleTextNode(node, root) {

    const parent = node.parentElement;

    if (!parent || !root.contains(parent)) {
        return false;
    }

    if (
        parent.closest(
            ".activity, .nb-lesson-tools, "
            + ".nb-selection-toolbar, "
            + ".nb-notice, "
            + "button, input, textarea, select, "
            + "svg, canvas, script, style, "
            + "[contenteditable]"
        )
    ) {
        return false;
    }

    return node.nodeValue.length > 0;
}

function getTextMap(root) {

    const walker = document.createTreeWalker(

        root,

        NodeFilter.SHOW_TEXT,

        {
            acceptNode(node) {

                return eligibleTextNode(
                    node, root
                )

                    ? NodeFilter.FILTER_ACCEPT

                    : NodeFilter.FILTER_REJECT;
            }
        }
    );

    let text = "";
    const nodes = [];

    let node;

    while ((node = walker.nextNode())) {

        const start = text.length;

        text += node.nodeValue;

        nodes.push({
            node,
            start,
            end: text.length
        });
    }

    return {
        text,
        nodes
    };
}


/*
   Convert a DOM text selection into a stable
   lesson-relative text anchor.
*/

function selectionAnchor(root, range) {

    if (
        !root.contains(range.startContainer) ||
        !root.contains(range.endContainer)
    ) {
        return null;
    }

    const map = getTextMap(root);

    let start = null;
    let end = null;

    for (const item of map.nodes) {

        if (!range.intersectsNode(item.node)) {
            continue;
        }

        let localStart = 0;

        let localEnd =
            item.node.nodeValue.length;

        if (
            range.startContainer === item.node
        ) {
            localStart = range.startOffset;
        }

        if (
            range.endContainer === item.node
        ) {
            localEnd = range.endOffset;
        }

        if (localEnd <= localStart) {
            continue;
        }

        if (start === null) {
            start = item.start + localStart;
        }

        end = item.start + localEnd;
    }

    if (
        start === null ||
        end === null ||
        end <= start
    ) {
        return null;
    }

    let quote = map.text.slice(start, end);

    const leading =
        quote.length - quote.trimStart().length;

    const trailing =
        quote.length - quote.trimEnd().length;

    start += leading;
    end -= trailing;

    quote = map.text.slice(start, end);

    if (
        !quote.trim() ||
        quote.length > MAX_TEXT_LENGTH
    ) {
        return null;
    }

    /*
       Refuse selections that include excluded text,
       such as interactive activity controls.
    */

    const normalize = value =>
        value.replace(/\s+/g, "").trim();

    if (
        normalize(range.toString())
            !== normalize(quote)
    ) {
        return null;
    }

    return {
        quote,
        start,
        end,

        prefix: map.text.slice(
            Math.max(0, start - 70),
            start
        ),

        suffix: map.text.slice(
            end,
            end + 70
        )
    };
}


/*
   Restore an anchor by exact position first.

   If the lesson was edited, search for the
   quotation and compare surrounding text.
*/

function locateAnchor(text, entry) {

    if (
        Number.isInteger(entry.start) &&
        Number.isInteger(entry.end) &&
        text.slice(
            entry.start,
            entry.end
        ) === entry.quote
    ) {

        return {
            start: entry.start,
            end: entry.end
        };
    }

    const matches = [];

    let index = text.indexOf(entry.quote);

    while (index !== -1) {

        const end =
            index + entry.quote.length;

        let score = 0;

        const prefix = text.slice(
            Math.max(
                0,
                index - entry.prefix.length
            ),
            index
        );

        const suffix = text.slice(
            end,
            end + entry.suffix.length
        );

        if (
            entry.prefix &&
            prefix === entry.prefix
        ) {
            score += 2;
        }

        if (
            entry.suffix &&
            suffix === entry.suffix
        ) {
            score += 2;
        }

        matches.push({
            start: index,
            end,
            score
        });

        index = text.indexOf(
            entry.quote,
            index + 1
        );
    }

    if (!matches.length) {
        return null;
    }

    if (matches.length === 1) {
        return matches[0];
    }

    matches.sort(
        (a, b) => b.score - a.score
    );

    /*
       Do not silently highlight the wrong
       occurrence when repeated text is ambiguous.
    */

    if (
        matches[0].score === 0 ||
        matches[0].score === matches[1].score
    ) {
        return null;
    }

    return matches[0];
}


/* ==================================================
   MAIN NOTEBOOK CONTROLLER
================================================== */

export function createStudyNotebook({

    container,
    curriculum,
    onOpenTopic

}) {

    const loaded = loadNotebook();

    let data = loaded.data;
    let storageError = loaded.error;

    const topics = new Map();

    curriculum.forEach(unit => {

        unit.topics.forEach(topic => {

            topics.set(topic.id, {
                unit,
                topic
            });
        });
    });

    const dialog = document.getElementById(
        "lesson-dialog"
    );

    const lessonContent =
        document.getElementById(
            "lesson-content"
        );

    let activeTopic = null;
    let activeRoot = null;
    let pendingSelection = null;
    let activeColor = DEFAULT_COLOR;
    let selectionTimer = null;
    let toolbarEditing = false;

    let screen = null;

    const filters = {
        tab: "all",
        search: "",
        unit: "all",
        color: "all",
        starred: false,
        sort: "recent"
    };

    const toolbar = el(
        "div",
        "nb-selection-toolbar"
    );

    toolbar.hidden = true;

    /*
       The toolbar must live inside the modal
       dialog so it remains interactive while
       the lesson dialog is open.
    */

    dialog.append(toolbar);

    const lessonNotice = el(
        "div", "nb-notice"
    );

    lessonNotice.hidden = true;

    let noticeTimer = null;


    /* ----------------------------------------------
       Storage
    ---------------------------------------------- */

    function persist() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            storageError = "";

            return true;

        } catch {

            storageError =
                "The notebook could not be saved. "
                + "Your latest changes are only available "
                + "in this open page. Export a backup "
                + "before refreshing.";

            return false;
        }
    }

    function notify(message, error = false) {

        if (noticeTimer) {
            clearTimeout(noticeTimer);
        }

        lessonNotice.textContent = message;

        lessonNotice.classList.toggle(
            "error", error
        );

        lessonNotice.hidden = false;

        noticeTimer = setTimeout(() => {
            lessonNotice.hidden = true;
        }, error ? 7000 : 2500);
    }

    function saveLessonChange(message) {

        const saved = persist();

        notify(
            saved ? message : storageError,
            !saved
        );

        return saved;
    }


    /* ----------------------------------------------
       Bookmarks
    ---------------------------------------------- */

    function isBookmarked(topicId) {

        return data.bookmarks.some(
            entry => entry.topicId === topicId
        );
    }

    function updateNodeBookmarks() {

        document.querySelectorAll(
            ".topic-node[data-topic-id]"
        ).forEach(node => {

            node.classList.toggle(
                "nb-bookmarked",
                isBookmarked(node.dataset.topicId)
            );
        });
    }

    function toggleBookmark(topicId) {

        if (isBookmarked(topicId)) {

            data.bookmarks =
                data.bookmarks.filter(
                    entry =>
                        entry.topicId !== topicId
                );

            saveLessonChange(
                "Lesson bookmark removed."
            );

        } else {

            data.bookmarks.push({
                topicId,
                note: "",
                starred: false,
                createdAt: Date.now(),
                updatedAt: Date.now()
            });

            saveLessonChange(
                "Lesson saved to your Study Notebook."
            );
        }

        updateBookmarkButton();
        updateNodeBookmarks();
    }

    function updateBookmarkButton() {

        const bookmarkButton =
            lessonContent.querySelector(
                ".nb-bookmark-button"
            );

        if (!bookmarkButton || !activeTopic) {
            return;
        }

        const saved =
            isBookmarked(activeTopic.id);

        bookmarkButton.textContent = saved

            ? "◆ Lesson saved"

            : "◇ Bookmark lesson";

        bookmarkButton.classList.toggle(
            "saved", saved
        );

        bookmarkButton.setAttribute(
            "aria-pressed",
            String(saved)
        );
    }


    /* ----------------------------------------------
       Highlight rendering
    ---------------------------------------------- */

    function clearRenderedHighlights(root) {

        const parents = new Set();

        root.querySelectorAll(
            "mark.nb-highlight"
        ).forEach(mark => {

            const parent = mark.parentNode;

            if (!parent) return;

            parents.add(parent);

            mark.replaceWith(
                ...mark.childNodes
            );
        });

        parents.forEach(parent => {
            parent.normalize();
        });
    }

    function restoreHighlights() {

        if (!activeRoot || !activeTopic) {
            return;
        }

        clearRenderedHighlights(activeRoot);

        const map = getTextMap(activeRoot);

        const entries = data.highlights

            .filter(
                entry =>
                    entry.topicId === activeTopic.id
            )

            .map(entry => ({

                entry,

                position: locateAnchor(
                    map.text,
                    entry
                )
            }))

            .filter(item => item.position);


        /*
           Split text into segments.

           This avoids wrapping entire paragraphs
           or breaking the existing formula tables.

           Overlapping annotations remain saved.
           The most recently updated color is shown
           wherever their text overlaps.
        */

        map.nodes.forEach(item => {

            const matches = entries.filter(
                ({ position }) =>
                    position.start < item.end
                    && position.end > item.start
            );

            if (!matches.length) return;

            const original =
                item.node.nodeValue;

            const boundaries = new Set([
                0,
                original.length
            ]);

            matches.forEach(({ position }) => {

                boundaries.add(
                    Math.max(
                        0,
                        position.start - item.start
                    )
                );

                boundaries.add(
                    Math.min(
                        original.length,
                        position.end - item.start
                    )
                );
            });

            const sorted =
                [...boundaries].sort(
                    (a, b) => a - b
                );

            const fragment =
                document.createDocumentFragment();

            for (
                let i = 0;
                i < sorted.length - 1;
                i++
            ) {

                const start = sorted[i];
                const end = sorted[i + 1];

                const value =
                    original.slice(start, end);

                if (!value) continue;

                const covering = matches

                    .filter(({ position }) =>

                        position.start
                            <= item.start + start

                        && position.end
                            >= item.start + end
                    )

                    .sort(
                        (a, b) =>
                            b.entry.updatedAt
                            - a.entry.updatedAt
                    );

                if (!covering.length) {

                    fragment.append(
                        document.createTextNode(value)
                    );

                    continue;
                }

                const entry =
                    covering[0].entry;

                const mark = el(
                    "mark",
                    "nb-highlight",
                    value
                );

                mark.dataset.highlightId =
                    entry.id;

                mark.dataset.highlightIds =
                    JSON.stringify(
                        covering.map(
                            match => match.entry.id
                        )
                    );

                mark.style.setProperty(
                    "--highlight-color",
                    colorValue(entry.color)
                );

                mark.title = entry.note

                    ? entry.note

                    : "Click to edit this highlight";

                fragment.append(mark);
            }

            item.node.replaceWith(fragment);
        });
    }


    /* ----------------------------------------------
       Saving selected text
    ---------------------------------------------- */

    function saveSelection(
        anchor,
        color = DEFAULT_COLOR,
        note
    ) {

        if (!anchor || !activeTopic) return;

        const existing = data.highlights.find(

            entry =>
                entry.topicId === activeTopic.id

                && entry.start === anchor.start

                && entry.end === anchor.end

                && entry.quote === anchor.quote
        );

        if (existing) {

            existing.color = color;

            if (note !== undefined) {
                existing.note = note.trim();
            }

            existing.updatedAt = Date.now();

        } else {

            data.highlights.push({

                id: uid(),

                topicId: activeTopic.id,

                ...anchor,

                color,

                note: (note || "").trim(),

                starred: false,

                createdAt: Date.now(),

                updatedAt: Date.now()
            });
        }

        window.getSelection()?.removeAllRanges();

        hideToolbar();

        restoreHighlights();

        saveLessonChange(
            "Passage saved to your Study Notebook."
        );
    }


    /* ----------------------------------------------
       Floating toolbar
    ---------------------------------------------- */

    function hideToolbar() {

        toolbar.hidden = true;
        toolbarEditing = false;
        pendingSelection = null;
    }

    function placeToolbar(rect) {

        toolbar.hidden = false;

        toolbar.style.left = "10px";
        toolbar.style.top = "10px";

        const width = toolbar.offsetWidth;
        const height = toolbar.offsetHeight;

        const left = Math.max(

            10,

            Math.min(
                rect.left
                    + rect.width / 2
                    - width / 2,

                window.innerWidth
                    - width - 10
            )
        );

        let top = rect.top - height - 12;

        if (top < 10) {
            top = rect.bottom + 12;
        }

        top = Math.max(
            10,
            Math.min(
                top,
                window.innerHeight - height - 10
            )
        );

        toolbar.style.left = `${left}px`;
        toolbar.style.top = `${top}px`;
    }

    
    function colorButton(name, action, selected) {

        const node = el(
            "button",
            "nb-labeled-color"
        );

        node.type = "button";

        const circle = el(
            "span",
            "nb-color-button"
        );

        circle.style.background = colorValue(name);

        circle.classList.toggle("active", selected);

        const label = el(
            "span",
            "nb-color-label",
            COLORS[name].label
        );

        node.append(circle, label);

        node.title = COLORS[name].description;

        node.setAttribute(
            "aria-label",
            COLORS[name].description
        );

        node.setAttribute(
            "aria-pressed",
            String(selected)
        );

        node.addEventListener(
            "mousedown",
            event => event.preventDefault()
        );

        node.addEventListener("click", action);

        return node;
    }


    function toolbarButton(text, action, style = "") {

        const node = button(
            text, action, style
        );

        node.addEventListener(
            "mousedown",
            event => event.preventDefault()
        );

        return node;
    }

    function showSelectionToolbar(
        anchor,
        rect
    ) {

        pendingSelection = anchor;

        toolbarEditing = false;

        toolbar.replaceChildren();

        Object.keys(COLORS).forEach(name => {

            toolbar.append(

                colorButton(
                    name,

                    () => {

                        activeColor = name;

                        saveSelection(
                            anchor, name
                        );
                    },

                    name === activeColor
                )
            );
        });

        toolbar.append(

            el("span", "nb-divider"),

            toolbarButton(
                "◇ Save",
                () => saveSelection(
                    anchor, activeColor
                )
            ),

            toolbarButton(
                "+ Note",
                () => showNewNoteEditor(
                    anchor, rect
                )
            )
        );

        placeToolbar(rect);
    }

    function showNewNoteEditor(
        anchor,
        rect
    ) {

        toolbarEditing = true;
        pendingSelection = anchor;

        toolbar.replaceChildren();

        const editor = el(
            "div",
            "nb-toolbar-editor"
        );

        const preview = el(
            "p",
            "nb-toolbar-preview",

            anchor.quote.length > 180

                ? anchor.quote.slice(0, 180) + "…"

                : anchor.quote
        );

        const input = el(
            "textarea",
            "nb-textarea"
        );

        input.placeholder =
            "Write a personal study note…";

        input.maxLength = MAX_NOTE_LENGTH;

        const actions = el(
            "div", "nb-row"
        );

        actions.append(

            button("Save annotation", () => {

                saveSelection(
                    anchor,
                    activeColor,
                    input.value
                );

            }, "primary"),

            button("Cancel", hideToolbar, "secondary")
        );

        editor.append(
            preview,
            input,
            actions
        );

        toolbar.append(editor);

        placeToolbar(rect);

        input.focus();
    }


    /* ----------------------------------------------
       Editing existing lesson highlights
    ---------------------------------------------- */

    function showHighlightEditor(
        entry,
        rect
    ) {

        toolbarEditing = true;

        window.getSelection()?.removeAllRanges();

        toolbar.replaceChildren();

        Object.keys(COLORS).forEach(name => {

            toolbar.append(

                colorButton(
                    name,

                    () => {

                        entry.color = name;
                        entry.updatedAt = Date.now();

                        restoreHighlights();

                        saveLessonChange(
                            "Highlight color updated."
                        );

                        showHighlightEditor(
                            entry, rect
                        );
                    },

                    entry.color === name
                )
            );
        });

        toolbar.append(

            toolbarButton(

                entry.starred
                    ? "★ Important"
                    : "☆ Important",

                () => {

                    entry.starred = !entry.starred;
                    entry.updatedAt = Date.now();

                    saveLessonChange(
                        entry.starred
                            ? "Marked as important."
                            : "Importance removed."
                    );

                    showHighlightEditor(
                        entry, rect
                    );
                },

                entry.starred ? "selected" : ""
            )
        );

        const editor = el(
            "div", "nb-toolbar-editor"
        );

        const input = el(
            "textarea", "nb-textarea"
        );

        input.value = entry.note;

        input.placeholder =
            "Add a personal note…";

        input.maxLength = MAX_NOTE_LENGTH;

        const actions = el(
            "div", "nb-row"
        );

        actions.append(

            button("Save note", () => {

                entry.note = input.value.trim();
                entry.updatedAt = Date.now();

                hideToolbar();
                restoreHighlights();

                saveLessonChange(
                    "Personal note updated."
                );

            }, "primary"),

            button("Delete", () => {

                if (
                    !confirm(
                        "Remove this highlight and its note?"
                    )
                ) {
                    return;
                }

                data.highlights =
                    data.highlights.filter(
                        item => item.id !== entry.id
                    );

                hideToolbar();
                restoreHighlights();

                saveLessonChange(
                    "Highlight removed."
                );

            }, "danger"),

            button(
                "Close",
                hideToolbar,
                "secondary"
            )
        );

        editor.append(

            el(
                "p",
                "nb-toolbar-preview",
                "Personal annotation"
            ),

            input,
            actions
        );

        toolbar.append(editor);

        placeToolbar(rect);
    }


    /* ----------------------------------------------
       Text selection events
    ---------------------------------------------- */

    function inspectSelection() {

        if (
            !dialog.open ||
            !activeRoot ||
            toolbarEditing
        ) {
            return;
        }

        const selection =
            window.getSelection();

        if (
            !selection ||
            selection.isCollapsed ||
            selection.rangeCount === 0
        ) {
            hideToolbar();
            return;
        }

        const range = selection.getRangeAt(0);

        const anchor =
            selectionAnchor(activeRoot, range);

        if (!anchor) {
            hideToolbar();
            return;
        }

        const rect =
            range.getBoundingClientRect();

        showSelectionToolbar(
            anchor, rect
        );
    }

    function scheduleSelectionInspection() {

        if (toolbarEditing) return;

        clearTimeout(selectionTimer);

        selectionTimer = setTimeout(
            inspectSelection,
            160
        );
    }

    document.addEventListener(
        "selectionchange",
        scheduleSelectionInspection
    );

    lessonContent.addEventListener(
        "pointerup",
        scheduleSelectionInspection
    );

    lessonContent.addEventListener(
        "keyup",
        scheduleSelectionInspection
    );

    lessonContent.addEventListener(
        "click",
        event => {

            const mark = event.target.closest(
                ".nb-highlight"
            );

            if (!mark) return;

            const selection =
                window.getSelection();

            if (
                selection
                && !selection.isCollapsed
            ) {
                return;
            }

            const ids = JSON.parse(
                mark.dataset.highlightIds || "[]"
            );

            const matching = ids.map(id =>

                data.highlights.find(
                    item => item.id === id
                )

            ).filter(Boolean);

            if (!matching.length) return;

            if (matching.length === 1) {

                showHighlightEditor(
                    matching[0],
                    mark.getBoundingClientRect()
                );

                return;
            }

            /*
               Multiple annotations may overlap.
               Let the student choose which one
               to edit.
            */

            toolbarEditing = true;

            toolbar.replaceChildren();

            const rect =
                mark.getBoundingClientRect();

            matching.forEach(entry => {

                const preview = entry.quote.length > 50

                    ? entry.quote.slice(0, 50) + "…"

                    : entry.quote;

                toolbar.append(

                    button(

                        `${COLORS[entry.color].name}: ${preview}`,

                        () => showHighlightEditor(
                            entry, rect
                        )
                    )
                );
            });

            toolbar.append(
                button(
                    "Close",
                    hideToolbar,
                    "secondary"
                )
            );

            placeToolbar(rect);
        }
    );

    dialog.addEventListener(
        "close",
        () => {

            hideToolbar();

            activeTopic = null;
            activeRoot = null;

            clearTimeout(selectionTimer);
        }
    );

    dialog.addEventListener(
        "scroll",
        () => {
            if (!toolbarEditing) {
                hideToolbar();
            }
        },
        { passive: true }
    );

    window.addEventListener(
        "resize",
        hideToolbar
    );

    document.addEventListener(

        "pointerdown",

        event => {

            if (
                !toolbar.hidden
                && !toolbar.contains(event.target)
                && !event.target.closest(".nb-highlight")
            ) {
                hideToolbar();
            }
        }
    );


    /* ----------------------------------------------
       Attach to an opened lesson
    ---------------------------------------------- */

    function attachLesson(topic, root) {

        activeTopic = topic;
        activeRoot = root;

        hideToolbar();

        root.querySelector(
            ".nb-lesson-tools"
        )?.remove();

        const tools = el(
            "div",
            "nb-lesson-tools"
        );

        const bookmarkButton = button(

            "◇ Bookmark lesson",

            () => toggleBookmark(topic.id),

            "nb-bookmark-button"
        );

        tools.append(

            el(
                "p",
                "nb-muted",

                "Select any instructional text "
                + "to highlight it or add a personal note."
            ),

            bookmarkButton
        );

        const title = root.querySelector("h2");

        if (title) {

            title.after(tools);

        } else {

            root.prepend(tools);
        }

        tools.after(lessonNotice);

        lessonNotice.hidden = true;

        restoreHighlights();

        updateBookmarkButton();
        updateNodeBookmarks();
    }


    /* ----------------------------------------------
       Jump to a saved passage
    ---------------------------------------------- */

    function revealHighlight(id) {

        requestAnimationFrame(() => {

            const marks = [
                ...lessonContent.querySelectorAll(
                    ".nb-highlight"
                )
            ].filter(mark => {

                const ids = JSON.parse(
                    mark.dataset.highlightIds
                    || "[]"
                );

                return ids.includes(id);
            });

            if (!marks.length) {

                notify(

                    "The original passage could not be located. "
                    + "The lesson may have been edited. "
                    + "Your saved quotation remains in the notebook.",

                    true
                );

                return;
            }

            marks.forEach(mark => {
                mark.classList.add("nb-jump");
            });

            marks[0].scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            setTimeout(() => {

                marks.forEach(mark => {
                    mark.classList.remove("nb-jump");
                });

            }, 2200);
        });
    }

    function openOriginal(entry, kind) {

        const result =
            topics.get(entry.topicId);

        if (!result) {

            alert(
                "The original lesson is no longer "
                + "available in this curriculum."
            );

            return;
        }

        onOpenTopic(
            result.unit,
            result.topic
        );

        if (kind === "highlight") {

            revealHighlight(entry.id);
        }
    }


    /* ==================================================
       NOTEBOOK WORKSPACE
    ================================================== */

    function allEntries() {

        return [

            ...data.highlights.map(entry => ({
                entry,
                kind: "highlight"
            })),

            ...data.bookmarks.map(entry => ({
                entry,
                kind: "bookmark"
            }))
        ];
    }

    function filteredEntries() {

        const query =
            filters.search.toLowerCase().trim();

        return allEntries()

            .filter(({ entry, kind }) => {

                const info =
                    topics.get(entry.topicId);

                if (
                    filters.tab !== "all"
                    && filters.tab !== kind
                ) {
                    return false;
                }

                if (
                    filters.unit !== "all"

                    && info?.unit.number
                        !== filters.unit
                ) {
                    return false;
                }

                if (
                    filters.color !== "all"

                    && (
                        kind !== "highlight"
                        || entry.color !== filters.color
                    )
                ) {
                    return false;
                }

                if (
                    filters.starred
                    && !entry.starred
                ) {
                    return false;
                }

                const searchable = [

                    entry.quote,

                    entry.note,

                    entry.color,

                    info?.topic.title,

                    info?.topic.number,

                    info?.unit.title

                ].filter(Boolean)

                    .join(" ")

                    .toLowerCase();

                return !query
                    || searchable.includes(query);
            })

            .sort((a, b) => {

                if (filters.sort === "oldest") {

                    return a.entry.createdAt
                        - b.entry.createdAt;
                }

                if (filters.sort === "lesson") {

                    const aNumber =
                        topics.get(a.entry.topicId)
                            ?.topic.number || "";

                    const bNumber =
                        topics.get(b.entry.topicId)
                            ?.topic.number || "";

                    return aNumber.localeCompare(
                        bNumber,
                        undefined,
                        { numeric: true }
                    );
                }

                return b.entry.createdAt
                    - a.entry.createdAt;
            });
    }

    function statCard(label, value) {

        const card = el(
            "div", "nb-stat"
        );

        card.append(

            el(
                "div",
                "nb-stat-value",
                value
            ),

            el(
                "p",
                "nb-muted",
                label
            )
        );

        return card;
    }

    function selectField(
        label,
        options,
        value,
        onChange
    ) {

        const wrapper = el(
            "label", "nb-field"
        );

        const select = el(
            "select", "nb-select"
        );

        options.forEach(([key, name]) => {

            const option = el(
                "option", "", name
            );

            option.value = key;

            select.append(option);
        });

        select.value = value;

        select.addEventListener(
            "change",
            () => onChange(select.value)
        );

        wrapper.append(

            el(
                "span",
                "nb-field-label",
                label
            ),

            select
        );

        return wrapper;
    }

    function renderEntry(
        entry,
        kind,
        refresh
    ) {

        const info =
            topics.get(entry.topicId);

        const card = el(
            "article", "nb-entry"
        );

        const header = el(
            "div", "nb-entry-header"
        );

        const metadata = el(

            "p",

            "nb-kicker",

            info

                ? `UNIT ${info.unit.number} · LESSON ${info.topic.number}`

                : "Original lesson unavailable"
        );

        const icons = el(
            "div", "nb-row"
        );

        const star = button(

            entry.starred ? "★" : "☆",

            () => {

                entry.starred = !entry.starred;
                entry.updatedAt = Date.now();

                persist();
                refresh();
            },

            `nb-icon-button ${
                entry.starred ? "starred" : ""
            }`
        );

        star.title = entry.starred

            ? "Remove importance"

            : "Mark as important";

        star.setAttribute(
            "aria-label", star.title
        );

        star.setAttribute(
            "aria-pressed",
            String(entry.starred)
        );

        const remove = button(

            "×",

            () => {

                const message =
                    kind === "highlight"

                        ? "Delete this highlight and its note?"

                        : "Remove this lesson bookmark and its note?";

                if (!confirm(message)) return;

                if (kind === "highlight") {

                    data.highlights =
                        data.highlights.filter(
                            item =>
                                item.id !== entry.id
                        );

                } else {

                    data.bookmarks =
                        data.bookmarks.filter(
                            item =>
                                item.topicId
                                    !== entry.topicId
                        );
                }

                persist();
                updateNodeBookmarks();
                refresh();
            },

            "nb-icon-button"
        );

        remove.title = "Remove saved item";

        remove.setAttribute(
            "aria-label", remove.title
        );

        icons.append(star, remove);

        header.append(
            metadata,
            icons
        );

        card.append(

            header,

            el(

                "h3",

                "nb-entry-title",

                info?.topic.title
                    || entry.topicId
            )
        );

        if (kind === "highlight") {

            const quote = el(
                "div",
                "nb-quote",
                entry.quote
            );

            quote.style.setProperty(
                "--entry-color",
                colorValue(entry.color)
            );

            card.append(quote);

        } else {

            card.append(

                el(

                    "p",

                    "nb-muted",

                    "◆ Entire lesson bookmarked"
                )
            );
        }

        if (entry.note) {

            const note = el(
                "div",
                "nb-personal-note"
            );

            note.append(

                el(
                    "p",
                    "nb-muted",
                    "PERSONAL NOTE"
                ),

                el(
                    "p", "", entry.note
                )
            );

            card.append(note);
        }

        const editor = el(
            "div", "nb-editor"
        );

        editor.hidden = true;

        const noteInput = el(
            "textarea", "nb-textarea"
        );

        noteInput.value = entry.note || "";

        noteInput.placeholder =
            "Write your personal study note…";

        noteInput.maxLength =
            MAX_NOTE_LENGTH;

        const editorActions = el(
            "div", "nb-row"
        );

        editorActions.append(

            button("Save note", () => {

                entry.note =
                    noteInput.value.trim();

                entry.updatedAt = Date.now();

                persist();
                refresh();

            }, "primary"),

            button("Cancel", () => {

                noteInput.value = entry.note;

                editor.hidden = true;

            }, "secondary")
        );

        editor.append(
            noteInput,
            editorActions
        );

        const actions = el(
            "div",
            "nb-entry-actions"
        );

        const original = button(

            kind === "highlight"

                ? "Return to passage ↗"

                : "Open lesson ↗",

            () => openOriginal(entry, kind)
        );

        original.disabled = !info;

        actions.append(

            original,

            button(

                entry.note
                    ? "Edit note"
                    : "+ Add note",

                () => {

                    editor.hidden = !editor.hidden;

                    if (!editor.hidden) {
                        noteInput.focus();
                    }
                },

                "secondary"
            )
        );

        if (kind === "highlight") {

            Object.keys(COLORS).forEach(name => {

                actions.append(

                    colorButton(
                        name,

                        () => {

                            entry.color = name;

                            entry.updatedAt =
                                Date.now();

                            persist();
                            refresh();
                        },

                        entry.color === name
                    )
                );
            });
        }

        card.append(

            actions,

            editor,

            el(
                "p",
                "nb-date",
                `Saved ${dateLabel(entry.createdAt)}`
            )
        );

        return card;
    }


    /* ----------------------------------------------
       Export and backup
    ---------------------------------------------- */

    function exportNotes() {

        const sections = allEntries().map(
            ({ entry, kind }) => {

                const info =
                    topics.get(entry.topicId);

                const title = info

                    ? `${info.topic.number} — ${info.topic.title}`

                    : entry.topicId;

                const lines = [
                    title,
                    `Saved: ${dateLabel(entry.createdAt)}`
                ];

                if (entry.starred) {
                    lines.push("Important: Yes");
                }

                if (kind === "highlight") {

                    lines.push(

                        `Color: ${COLORS[entry.color].name}`,

                        "",

                        entry.quote
                    );

                } else {

                    lines.push(
                        "Entire lesson bookmarked."
                    );
                }

                if (entry.note) {

                    lines.push(

                        "",

                        "Personal note:",

                        entry.note
                    );
                }

                return lines.join("\n");
            }
        );

        const output = [

            "M.H. STAT — PERSONAL STUDY NOTEBOOK",

            `Exported ${dateLabel(Date.now())}`,

            "",

            sections.join(
                "\n\n--------------------------------\n\n"
            )

        ].join("\n");

        downloadFile(

            "mh-stat-study-notes.txt",

            output,

            "text/plain;charset=utf-8"
        );
    }

    function exportBackup() {

        downloadFile(

            "mh-stat-notebook-backup.json",

            JSON.stringify(data, null, 2),

            "application/json"
        );
    }

    async function importBackup(
        file,
        refresh,
        status
    ) {

        if (!file) return;

        try {

            if (file.size > 5 * 1024 * 1024) {

                throw new Error(
                    "The backup exceeds the 5 MB import limit."
                );
            }

            const incoming = validateNotebook(
                JSON.parse(await file.text())
            );

            if (
                !confirm(

                    `Import ${incoming.highlights.length} highlights `
                    + `and ${incoming.bookmarks.length} bookmarks? `
                    + "Your current notebook will be merged with the backup."

                )
            ) {
                return;
            }

            const highlights = new Map(

                data.highlights.map(
                    entry => [entry.id, entry]
                )
            );

            incoming.highlights.forEach(entry => {

                const existing =
                    highlights.get(entry.id);

                if (
                    !existing

                    || entry.updatedAt
                        > existing.updatedAt
                ) {

                    highlights.set(
                        entry.id, entry
                    );
                }
            });

            const bookmarks = new Map(

                data.bookmarks.map(
                    entry => [
                        entry.topicId, entry
                    ]
                )
            );

            incoming.bookmarks.forEach(entry => {

                const existing =
                    bookmarks.get(entry.topicId);

                if (
                    !existing

                    || entry.updatedAt
                        > existing.updatedAt
                ) {

                    bookmarks.set(
                        entry.topicId, entry
                    );
                }
            });

            data = {

                version: 1,

                highlights:
                    [...highlights.values()],

                bookmarks:
                    [...bookmarks.values()]
            };

            const saved = persist();

            updateNodeBookmarks();
            refresh();

            status.textContent = saved

                ? "Notebook backup successfully imported."

                : storageError;

            status.classList.toggle(
                "error", !saved
            );

            status.hidden = false;

        } catch (error) {

            status.textContent =
                error.message
                || "Unable to import the backup.";

            status.classList.add("error");
            status.hidden = false;
        }
    }


    /* ----------------------------------------------
       Render the Study Notebook page
    ---------------------------------------------- */

    function render() {

        screen = el(
            "section",
            "nb-workspace"
        );

        container.replaceChildren(screen);

        screen.append(

            el(
                "p",
                "nb-kicker",
                "Personal workspace"
            ),

            el(
                "h2",
                "nb-heading",
                "Study Notebook"
            ),

            el(

                "p",

                "nb-muted",

                "Collect important concepts. "
                + "Revisit difficult material. "
                + "Build your own study reference."
            )
        );

        const stats = el(
            "div", "nb-stats"
        );

        const tabs = el(
            "div", "nb-tabs"
        );

        const categories = el(
            "div", "nb-category-grid"
        );

        const search = el(
            "input",
            "nb-input nb-search"
        );

        search.type = "search";

        search.placeholder =
            "Search highlights, notes or lessons…";

        search.value = filters.search;

        search.setAttribute(
            "aria-label",
            "Search your study notebook"
        );

        const filterRow = el(
            "div", "nb-filters"
        );

        const resultsHeader = el(
            "div", "nb-row nb-spread"
        );

        const count = el(
            "p", "nb-muted"
        );

        resultsHeader.append(
            count,

            el(
                "p",
                "nb-muted",
                "Your personal collection"
            )
        );

        const list = el(
            "div", "nb-list"
        );

        list.style.marginTop = "14px";

        const status = el(
            "div", "nb-notice"
        );

        status.hidden = true;

        function refresh() {

            const entries = allEntries();


            categories.replaceChildren();

            Object.entries(COLORS).forEach(([key, color]) => {

                const count = data.highlights.filter(
                    entry => entry.color === key
                ).length;

                const card = el(
                    "button",
                    "nb-category-card"
                );

                card.type = "button";

                card.style.setProperty(
                    "--category-color",
                    color.value
                );

                card.classList.toggle(
                    "selected",
                    filters.color === key
                );

                const info = el(
                    "div",
                    "nb-category-info"
                );

                info.append(
                    el(
                        "div",
                        "nb-category-title",
                        color.category
                    ),
                    el(
                        "p",
                        "nb-muted",
                        color.description
                    )
                );

                card.append(
                    info,
                    el(
                        "div",
                        "nb-category-count",
                        count
                    )
                );

                card.addEventListener("click", () => {

                    filters.color =
                        filters.color === key
                            ? "all"
                            : key;

                    filters.tab = "all";

                    const colorSelect =
                        filterRow.querySelectorAll("select")[1];

                    if (colorSelect) {
                        colorSelect.value = filters.color;
                    }

                    refresh();
                });

                categories.append(card);
            });


            stats.replaceChildren(

                statCard(
                    "Saved highlights",
                    data.highlights.length
                ),

                statCard(
                    "Bookmarked lessons",
                    data.bookmarks.length
                ),

                statCard(
                    "Personal notes",
                    entries.filter(
                        item => item.entry.note
                    ).length
                ),

                statCard(
                    "Marked important",
                    entries.filter(
                        item => item.entry.starred
                    ).length
                )
            );

            tabs.replaceChildren();

            [

                ["all", "All saved items"],

                ["highlight", "Highlights"],

                ["bookmark", "Bookmarked lessons"]

            ].forEach(([key, name]) => {

                const tab = button(

                    name,

                    () => {

                        filters.tab = key;
                        refresh();
                    },

                    filters.tab === key
                        ? "selected"
                        : "secondary"
                );

                tab.setAttribute(
                    "aria-pressed",
                    String(filters.tab === key)
                );

                tabs.append(tab);
            });

            const visible =
                filteredEntries();

            count.textContent =
                `${visible.length} saved item(s)`;

            list.replaceChildren();

            if (!visible.length) {

                const empty = el(
                    "div", "nb-empty"
                );

                empty.append(

                    el(
                        "div",
                        "nb-empty-icon",
                        "◇"
                    ),

                    el(
                        "h3",
                        "",

                        entries.length

                            ? "No matching saved items"

                            : "Your notebook is empty"
                    ),

                    el(
                        "p",
                        "nb-muted",

                        entries.length

                            ? "Try changing your search or filters."

                            : "Open a lesson and select an important sentence "
                              + "to save your first highlight."
                    )
                );

                list.append(empty);

            } else {

                visible.forEach(
                    ({ entry, kind }) => {

                        list.append(
                            renderEntry(
                                entry,
                                kind,
                                refresh
                            )
                        );
                    }
                );
            }

            if (storageError) {

                status.textContent = storageError;
                status.classList.add("error");
                status.hidden = false;
            }
        }

        search.addEventListener(
            "input",
            () => {
                filters.search = search.value;
                refresh();
            }
        );

        filterRow.append(

            selectField(

                "Learning unit",

                [

                    ["all", "All units"],

                    ...curriculum.map(unit => [

                        unit.number,

                        `${unit.number} — ${unit.title}`
                    ])
                ],

                filters.unit,

                value => {

                    filters.unit = value;
                    refresh();
                }
            ),

            selectField(

                "Highlight color",

                [

                    ["all", "All colors"],

                    ...Object.entries(COLORS)
                        .map(([key, color]) => [

                            key,
                            color.name
                        ])
                ],

                filters.color,

                value => {

                    filters.color = value;
                    refresh();
                }
            ),

            selectField(

                "Sort by",

                [

                    ["recent", "Recently saved"],

                    ["oldest", "Oldest saved"],

                    ["lesson", "Lesson order"]
                ],

                filters.sort,

                value => {

                    filters.sort = value;
                    refresh();
                }
            )
        );

        const important = button(

            filters.starred

                ? "★ Important only"

                : "☆ Important only",

            () => {

                filters.starred =
                    !filters.starred;

                important.textContent =
                    filters.starred

                        ? "★ Important only"

                        : "☆ Important only";

                important.classList.toggle(
                    "selected",
                    filters.starred
                );

                important.setAttribute(
                    "aria-pressed",
                    String(filters.starred)
                );

                refresh();
            },

            filters.starred
                ? "selected"
                : "secondary"
        );

        important.setAttribute(
            "aria-pressed",
            String(filters.starred)
        );

        filterRow.append(important);

        const exportControls = el(
            "div", "nb-row"
        );

        exportControls.style.marginTop =
            "24px";

        const fileInput = el("input");

        fileInput.type = "file";

        fileInput.accept =
            ".json,application/json";

        fileInput.hidden = true;

        fileInput.addEventListener(
            "change",

            async () => {

                const file =
                    fileInput.files?.[0];

                await importBackup(
                    file,
                    refresh,
                    status
                );

                fileInput.value = "";
            }
        );

        exportControls.append(

            button(
                "↓ Export study notes",
                exportNotes
            ),

            button(
                "↓ Export backup",
                exportBackup,
                "secondary"
            ),

            button(
                "↑ Import backup",
                () => fileInput.click(),
                "secondary"
            ),

            fileInput
        );

        const privacy = el(

            "p",

            "nb-muted",

            "Your notebook is saved locally in this browser. "
            + "Export a backup to preserve your annotations "
            + "or transfer them to another device."
        );

        privacy.style.marginTop = "16px";

        screen.append(

            stats,

            categories,

            tabs,

            search,

            filterRow,

            status,

            resultsHeader,

            list,

            exportControls,

            privacy
        );

        refresh();
    }


    /* ==================================================
       PUBLIC CONTROLLER API
    ================================================== */

    return {

        render,

        attachLesson,

        isBookmarked,

        updateNodeBookmarks,

        revealHighlight
    };
}







