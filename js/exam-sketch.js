
/* ============================================
   M.H. STAT — EXAM SKETCHING TOOL
============================================ */

export function createSketchPad(
    container,
    savedStrokes = [],
    onChange = () => {},
    readOnly = false
) {

    const WIDTH = 800;
    const HEIGHT = 440;

    let strokes = JSON.parse(
        JSON.stringify(savedStrokes || [])
    );

    let current = null;
    let color = "#eeeeee";
    let erasing = false;

    const wrapper = document.createElement("div");
    wrapper.className = "ex-sketch-wrapper";

    const canvas = document.createElement("canvas");

    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    canvas.className = "ex-sketch-canvas";

    canvas.setAttribute(
        "aria-label",
        "Statistical graph drawing canvas"
    );

    const ctx = canvas.getContext("2d");

    function redraw() {

        ctx.clearRect(0, 0, WIDTH, HEIGHT);

        for (const stroke of strokes) {

            if (!stroke.points?.length) continue;

            ctx.globalCompositeOperation = stroke.erase
                ? "destination-out"
                : "source-over";

            ctx.strokeStyle = stroke.color;
            ctx.fillStyle = stroke.color;
            ctx.lineWidth = stroke.erase ? 24 : 3;

            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            const points = stroke.points;

            ctx.beginPath();

            ctx.moveTo(
                points[0].x * WIDTH,
                points[0].y * HEIGHT
            );

            points.slice(1).forEach(point => {
                ctx.lineTo(
                    point.x * WIDTH,
                    point.y * HEIGHT
                );
            });

            if (points.length === 1) {
                ctx.lineTo(
                    points[0].x * WIDTH + 0.1,
                    points[0].y * HEIGHT
                );
            }

            ctx.stroke();
        }

        ctx.globalCompositeOperation = "source-over";
    }

    function getPoint(event) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: Math.max(0, Math.min(
                1, (event.clientX - rect.left) / rect.width
            )),
            y: Math.max(0, Math.min(
                1, (event.clientY - rect.top) / rect.height
            ))
        };
    }

    function save() {
        onChange(
            JSON.parse(JSON.stringify(strokes))
        );
    }

    function tool(label, action) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "ex-button secondary";
        button.textContent = label;

        button.addEventListener("click", action);

        return button;
    }

    if (!readOnly) {

        const toolbar = document.createElement("div");
        toolbar.className = "ex-sketch-toolbar";

        const pens = [
            ["#eeeeee", "White"],
            ["#829fc9", "Blue"],
            ["#cf7272", "Red"],
            ["#d4ad68", "Yellow"],
            ["#68a987", "Green"],
            ["#a18bd1", "Purple"]
        ];

        const indicator = document.createElement("span");
        indicator.className = "ex-muted";
        indicator.textContent = "White pen";

        pens.forEach(([value, name]) => {

            const pen = tool(name, () => {
                color = value;
                erasing = false;
                indicator.textContent = `${name} pen`;
            });

            pen.style.color = value;

            toolbar.append(pen);
        });

        toolbar.append(
            tool("Eraser", () => {
                erasing = true;
                indicator.textContent = "Eraser active";
            }),
            tool("Undo", () => {
                strokes.pop();
                redraw();
                save();
            }),
            tool("Clear", () => {
                if (!confirm("Clear this sketch?")) return;
                strokes = [];
                current = null;
                redraw();
                save();
            }),
            indicator
        );

        wrapper.append(toolbar);

        canvas.addEventListener("pointerdown", event => {

            if (current) return;

            event.preventDefault();

            canvas.setPointerCapture(event.pointerId);

            current = {
                pointerId: event.pointerId,
                color,
                erase: erasing,
                points: [getPoint(event)]
            };

            strokes.push(current);
            redraw();
        });

        canvas.addEventListener("pointermove", event => {

            if (!current ||
                current.pointerId !== event.pointerId) return;

            current.points.push(getPoint(event));

            redraw();
        });

        function finish(event) {

            if (!current ||
                current.pointerId !== event.pointerId) return;

            delete current.pointerId;
            current = null;

            save();
        }

        canvas.addEventListener("pointerup", finish);
        canvas.addEventListener("pointercancel", finish);
        canvas.addEventListener("lostpointercapture", finish);
    }

    wrapper.append(canvas);
    container.append(wrapper);

    redraw();
}
