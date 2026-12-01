let MySkills = new AutoType({
    parent: document.getElementById("MySkills"),
    writeSpeed: 50,
    deleteSpeed: 200,
    opacityTransition: 0.2,
    className: ["rotHover"]
})
    .Write("Tech I work with")
let MySkillsWritten = false;

function StartSection5() {
    document.querySelectorAll("#skillsCarousel .carrousel-track").forEach(track => track.classList.add("carrousel-track--play"));
    if (!MySkillsWritten) {
        MySkillsWritten = true;
        MySkills.Start()
    } else {
        MySkills.Resume()
    }
}

function StopSection5() {
    document.querySelectorAll("#skillsCarousel .carrousel-track").forEach(track => track.classList.remove("carrousel-track--play"));
    MySkills.Pause()
}

function buildSkillItem({ name, icon }) {
    const card = document.createElement("div");
    card.className = "skill-card";
    card.setAttribute("role", "listitem");

    const img = document.createElement("img");
    img.src = icon;
    img.alt = name;
    img.width = 64;
    img.height = 64;
    img.loading = "lazy";
    img.decoding = "async";

    const label = document.createElement("p");
    label.textContent = name;

    card.appendChild(img);
    card.appendChild(label);
    return card;
}

new Carousel({
    id: "skillsCarousel",
    list: skillsList,
    direction: "left",
    itemSize: 150,
    gap: 20,
    renderItem: buildSkillItem
}).generate();
