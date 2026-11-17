function NeuronWeb(canvasId, options) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const settings = Object.assign({
        maxOrbs: 300,
        margin: 170,
        linkDistance: 170,
        dotColor: "55, 128, 189",
        lineColor: "47, 109, 161",
        glowColor: "#1D3E5B10"
    }, options || {});

    const linkDistance = settings.linkDistance;
    const linkDistance2 = linkDistance * linkDistance;

    let activeLoop = false;
    let rafId = null;
    let lastUpdate = performance.now();
    let deltaTime = 0;

    let mouseX = 0;
    let mouseY = 0;
    let lastClientX = null;
    let lastClientY = null;
    let click = false;
    let visibilityMoussRadius = -0.5;

    let nbOrbs = 0;
    let collectionOfOrbs = [];

    let gridCells = [];
    let gridCols = 0;
    let gridRows = 0;

    const glowSprite = document.createElement("canvas");
    const glowSpriteHalf = 512;

    function buildGlowSprite() {
        glowSprite.width = glowSpriteHalf * 2;
        glowSprite.height = glowSpriteHalf * 2;
        const gctx = glowSprite.getContext("2d");
        gctx.fillStyle = settings.glowColor;
        for (let i = 0; i < 6; i++) {
            gctx.beginPath();
            gctx.arc(glowSpriteHalf, glowSpriteHalf, ((100 * i + 400) / 900) * glowSpriteHalf, 0, Math.PI * 2);
            gctx.fill();
        }
    }

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        updateMousePosition();
    }

    function updateMousePosition() {
        if (lastClientX === null) return;
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        mouseX = (lastClientX - rect.left) * (canvas.width / rect.width);
        mouseY = (lastClientY - rect.top) * (canvas.height / rect.height);
    }

    function createOrb() {
        const direction = nb_random(0, Math.PI * 2 * 1000) / 1000;
        return {
            x: nb_random(-settings.margin, canvas.width + settings.margin),
            y: nb_random(-settings.margin, canvas.height + settings.margin),
            size: nb_random(4, 6),
            phase: nb_random(0, 600),
            dirCos: Math.cos(direction),
            dirSin: Math.sin(direction),
            currentSize: 0,
            cellX: 0,
            cellY: 0,
            distToMouse: 0
        };
    }

    function setup() {
        resizeCanvas();
        mouseX = canvas.width / 2;
        mouseY = canvas.height / 2;

        nbOrbs = Math.floor(((canvas.width + 340) * (canvas.height + 340)) / 10000);
        nbOrbs = Math.min(nbOrbs, settings.maxOrbs);

        collectionOfOrbs = new Array(nbOrbs);
        for (let i = 0; i < nbOrbs; i++) {
            collectionOfOrbs[i] = createOrb();
        }

        buildGlowSprite();
    }

    function updateGrid() {
        const cellSize = linkDistance;
        gridCols = Math.ceil((canvas.width + settings.margin * 2) / cellSize) + 1;
        gridRows = Math.ceil((canvas.height + settings.margin * 2) / cellSize) + 1;
        gridCells = new Array(gridCols * gridRows);

        for (let i = 0; i < nbOrbs; i++) {
            const orb = collectionOfOrbs[i];
            let cx = Math.floor((orb.x + settings.margin) / cellSize);
            let cy = Math.floor((orb.y + settings.margin) / cellSize);
            if (cx < 0) cx = 0; else if (cx >= gridCols) cx = gridCols - 1;
            if (cy < 0) cy = 0; else if (cy >= gridRows) cy = gridRows - 1;
            orb.cellX = cx;
            orb.cellY = cy;
            const index = cy * gridCols + cx;
            const bucket = gridCells[index];
            if (bucket) bucket.push(i);
            else gridCells[index] = [i];
        }
    }

    function drawGlow() {
        const maxRadius = 900 * -visibilityMoussRadius;
        if (maxRadius <= 0) return;
        const scale = maxRadius / glowSpriteHalf;
        const half = glowSpriteHalf * scale;
        ctx.globalAlpha = 1;
        ctx.drawImage(glowSprite, mouseX - half, mouseY - half, half * 2, half * 2);
    }

    function drawLines() {
        ctx.strokeStyle = "rgb(" + settings.lineColor + ")";
        for (let i = 0; i < nbOrbs; i++) {
            const orb = collectionOfOrbs[i];
            const minX = orb.cellX - 1;
            const maxX = orb.cellX + 1;
            const minY = orb.cellY - 1;
            const maxY = orb.cellY + 1;

            for (let cy = minY; cy <= maxY; cy++) {
                if (cy < 0 || cy >= gridRows) continue;
                const rowOffset = cy * gridCols;
                for (let cx = minX; cx <= maxX; cx++) {
                    if (cx < 0 || cx >= gridCols) continue;
                    const bucket = gridCells[rowOffset + cx];
                    if (!bucket) continue;
                    for (let k = 0; k < bucket.length; k++) {
                        const j = bucket[k];
                        if (j <= i) continue;
                        const other = collectionOfOrbs[j];
                        const dx = orb.x - other.x;
                        const dy = orb.y - other.y;
                        const dist2 = dx * dx + dy * dy;
                        if (dist2 >= linkDistance2) continue;
                        let alpha = 1 - Math.sqrt(dist2) / linkDistance;
                        if (orb.distToMouse > 0) alpha -= orb.distToMouse;
                        if (alpha <= 0) continue;
                        if (alpha > 1) alpha = 1;
                        ctx.globalAlpha = alpha;
                        ctx.beginPath();
                        ctx.moveTo(orb.x, orb.y);
                        ctx.lineTo(other.x, other.y);
                        ctx.stroke();
                    }
                }
            }
        }
    }

    function moveOrb(orb) {
        orb.phase += 1;
        const pulse = orb.size + Math.sin(orb.phase / 100) * 1.8;
        orb.currentSize = pulse;
        orb.x += pulse * 10 * orb.dirCos * deltaTime;
        orb.y += pulse * 10 * orb.dirSin * deltaTime;

        if (orb.x - settings.margin > canvas.width) orb.x = -settings.margin;
        if (orb.y - settings.margin > canvas.height) orb.y = -settings.margin;
        if (orb.x + settings.margin < 0) orb.x = canvas.width + settings.margin;
        if (orb.y + settings.margin < 0) orb.y = canvas.height + settings.margin;
    }

    function drawOrb(orb) {
        const dx = orb.x - mouseX;
        const dy = orb.y - mouseY;
        let alpha = 1 - (visibilityMoussRadius + Math.sqrt(dx * dx + dy * dy) / 400);
        if (alpha <= 0) return;
        if (alpha > 1) alpha = 1;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    function updateDeltaTime() {
        const now = performance.now();
        const dt = (now - lastUpdate) / 1000;
        lastUpdate = now;
        return Math.min(dt, 0.5);
    }

    function neuronWebLoop() {
        if (!activeLoop) return;

        deltaTime = updateDeltaTime();

        if (click) {
            visibilityMoussRadius = visibilityMoussRadius * 1.1;
            if (visibilityMoussRadius < -10) visibilityMoussRadius = -10;
        } else {
            visibilityMoussRadius = visibilityMoussRadius * 0.8;
            if (visibilityMoussRadius > -0.9) visibilityMoussRadius = -0.9;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        drawGlow();
        updateGrid();

        for (let i = 0; i < nbOrbs; i++) {
            const orb = collectionOfOrbs[i];
            const dx = orb.x - mouseX;
            const dy = orb.y - mouseY;
            orb.distToMouse = visibilityMoussRadius + Math.sqrt(dx * dx + dy * dy) / 500;
        }

        drawLines();

        ctx.fillStyle = "rgb(" + settings.dotColor + ")";
        for (let i = 0; i < nbOrbs; i++) {
            const orb = collectionOfOrbs[i];
            moveOrb(orb);
            drawOrb(orb);
        }

        ctx.globalAlpha = 1;

        rafId = requestAnimationFrame(neuronWebLoop);
    }

    function nb_random(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    this.StopNeuronWeb = function() {
        activeLoop = false;
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
    };

    this.StartNeuroneWeb = function() {
        if (activeLoop) return;
        activeLoop = true;
        updateMousePosition();
        lastUpdate = performance.now();
        rafId = requestAnimationFrame(neuronWebLoop);
    };

    document.body.addEventListener("mousedown", function() {
        click = true;
    });
    document.body.addEventListener("mouseup", function() {
        click = false;
    });
    document.body.addEventListener("mousemove", function(event) {
        if (event.clientX === 0 && event.clientY === 0) return;
        lastClientX = event.clientX;
        lastClientY = event.clientY;
        if (activeLoop) updateMousePosition();
    });

    let resizeTimeout = null;
    window.addEventListener("resize", function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(resizeCanvas, 150);
    });

    setup();
}

var NeuronWebCanvas = new NeuronWeb("neuronWeb");
var contactNeuronWebCanvas = new NeuronWeb("contactNeuronWeb");
