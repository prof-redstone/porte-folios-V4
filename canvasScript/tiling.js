function Tiling() {
    let canvas;
    let ctx;
    const texture = document.createElement("canvas");
    const textureCtx = texture.getContext("2d");
    let tableau = [];
    const taille = 40; // taille des cases
    const PI = Math.PI;
    let time = 0;
    const speed = 0.4; // pixels par tick de 50 ms
    let patternHeight = 0;
    let running = false;
    let rafId = null;
    let lastFrame = 0;

    this.setup = function() { // fonction de setup exécutée à chaque (re)démarrage
        canvas = document.getElementById("tilingCanvas");
        if (!canvas) return;
        ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        buildTexture();
        draw();
    };

    // Le motif ne change jamais : on le dessine une seule fois dans un canvas
    // hors écran, puis chaque frame se contente de le recopier en le décalant.
    function buildTexture() {
        const cols = Math.ceil(canvas.width / taille);
        const rows = Math.ceil(canvas.height / taille) + 1;
        patternHeight = rows * taille;

        texture.width = cols * taille;
        texture.height = patternHeight;

        textureCtx.fillStyle = "rgb(21, 28, 36)";
        textureCtx.fillRect(0, 0, texture.width, texture.height);
        textureCtx.strokeStyle = "#2F6DA140";

        tableau = [];
        for (let i = 0; i < cols; i++) {
            tableau[i] = [];
            for (let j = 0; j < rows; j++) {
                tableau[i][j] = nb_random(0, 1);
                drawTile(textureCtx, i * taille, j * taille, taille, tableau[i][j]);
            }
        }
    }

    function draw() { // deux copies pour boucler verticalement sans trou
        const offset = (time % patternHeight) - taille;
        ctx.drawImage(texture, 0, offset);
        ctx.drawImage(texture, 0, offset - patternHeight);
    }

    function loop(now) {
        if (!running) return;
        const dt = Math.min(now - lastFrame, 100);
        lastFrame = now;
        time += (speed * dt) / 50;
        if (time >= patternHeight) time %= patternHeight;
        draw();
        rafId = requestAnimationFrame(loop);
    }

    function drawTile(target, x, y, w, t) {
        //x,y,width,height,type
        const ecart = 0.63;

        if (t === 0) {
            target.beginPath();
            target.arc(x, y, (1 - ecart) * w, 0, PI / 2);
            target.stroke();
            target.beginPath();
            target.arc(x, y, ecart * w, 0, PI / 2);
            target.stroke();
            target.beginPath();
            target.arc(x + w, y + w, (1 - ecart) * w, -PI / 2, PI, true);
            target.stroke();
            target.beginPath();
            target.arc(x + w, y + w, ecart * w, -PI / 2, PI, true);
            target.stroke();

        }
        if (t === 1) {
            target.beginPath();
            target.arc(x, y + w, (1 - ecart) * w, 0, -PI / 2, true);
            target.stroke();
            target.beginPath();
            target.arc(x, y + w, ecart * w, 0, -PI / 2, true);
            target.stroke();
            target.beginPath();
            target.arc(x + w, y, (1 - ecart) * w, PI / 2, PI);
            target.stroke();
            target.beginPath();
            target.arc(x + w, y, ecart * w, PI / 2, PI);
            target.stroke();

        }

    }

    this.Stop = function() {
        running = false;
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = null;
    };

    this.Start = function() {
        this.Stop();
        this.setup();
        running = true;
        lastFrame = performance.now();
        rafId = requestAnimationFrame(loop);
    };

    function nb_random(min, max) { // fonction générant un nombre aléatoire entre min et max inclus
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    this.setup(); // pour démarrer le script
}


let tilingCanvas = new Tiling()

let resizeTimeout = null;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => tilingCanvas.setup(), 150);
});
