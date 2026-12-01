let OtherProjects = new AutoType({
    parent: document.getElementById("Otherprojects"),
    writeSpeed: 50,
    deleteSpeed: 200,
    opacityTransition: 0.2,
    className: ["rotHover"]
})
    .Write("Other projects")
let OtherProjectsWritten = false

function StartSection4() {
    document.querySelectorAll('[id^="carrouselImages"] .carrousel-track').forEach(track => track.classList.add("carrousel-track--play"));
    if (!OtherProjectsWritten) {
        OtherProjectsWritten = true;
        OtherProjects.Start()
    }
}

function StopSection4() {
    document.querySelectorAll('[id^="carrouselImages"] .carrousel-track').forEach(track => track.classList.remove("carrousel-track--play"));
}

class Carousel {
    constructor({ id, list, direction = "right", itemSize = 200, gap = 20, renderItem }) {
        this.container = document.getElementById(id);
        this.list = list;
        this.direction = direction;
        this.itemSize = itemSize;
        this.gap = gap;
        this.slotDuration = 4000;
        this.renderItem = renderItem || (item => this.buildItem(item));
    }

    generate() {
        const track = document.createElement("div");
        track.className = "carrousel-track" + (this.direction === "left" ? " carrousel-track--reverse" : "");

        const firstSet = this.list.map(item => this.renderItem(item));
        firstSet.forEach(el => track.appendChild(el));
        firstSet.forEach(el => {
            const clone = el.cloneNode(true);
            clone.setAttribute("aria-hidden", "true");
            track.appendChild(clone);
        });

        this.container.appendChild(track);

        const setWidth = this.list.length * (this.itemSize + this.gap);
        const duration = this.list.length * this.slotDuration;
        track.style.setProperty("--shift", `-${setWidth}px`);
        track.style.setProperty("--duration", `${duration}ms`);
    }

    buildItem({ source, title, action }) {
        const link = document.createElement("a");
        link.className = "carrousel-link";
        link.href = action;
        link.target = "_blank";
        link.rel = "noopener";
        link.setAttribute("aria-label", title ? `${title} — open experiment` : "Open experiment");

        const hold = document.createElement("div");
        hold.className = "holdImg-carrousel";

        const img = document.createElement("img");
        img.className = "img-carrousel";
        img.src = source;
        img.alt = title || "project preview";
        img.width = 200;
        img.height = 200;
        img.loading = "lazy";
        img.decoding = "async";

        const name = document.createElement("span");
        name.className = "carrousel-name";
        name.textContent = title || "";
        name.setAttribute("aria-hidden", "true");

        hold.appendChild(img);
        hold.appendChild(name);
        link.appendChild(hold);
        return link;
    }
}

new Carousel({ id: "carrouselImages1", list: imagesCards1, direction: "right" }).generate();
new Carousel({ id: "carrouselImages3", list: imagesCards3, direction: "right" }).generate();
new Carousel({ id: "carrouselImages2", list: imagesCards2, direction: "left" }).generate();