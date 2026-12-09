/* The Hairline figure is independent of the portfolio's technology-logo layer. */
const {
    Cam, fit, proj, unproj, facing, rings, prism, put, solid, mk, open, poly, ringAt,
    clamp, lerp, tween, tset, tval, tdone, pointer, register, disposer
} = HL;

function mount({ stage, svg, read }, value) {
    const bag = disposer(), C = Cam(45, 0.5, 1.9);
    fit(C, [[-100, -100, 0], [100, 100, 0], [-100, 100, 0], [100, -100, 0]], 200, 190);
    const P = proj(C), front = facing(C);
    const guides = mk("g", {}, svg), signals = mk("g", {}, svg), bodies = mk("g", {}, svg);
    // id, caption, resting top centre, parent. Four fixed branches, thirteen leaves.
    const specs = [
        ["dotnet", ".NET", 200, 170, -1],
        ["backend", "Backend", 126, 130, 0],
        ["frontend", "Frontend", 274, 130, 0],
        ["integrations", "Integraciones", 274, 211, 0],
        ["tools", "Herramientas", 126, 211, 0],
        ["csharp", "C#", 48, 101, 1],
        ["sql", "SQL Server", 98, 76, 1],
        ["hana", "SAP HANA", 145, 52, 1],
        ["angular", "Angular", 235, 50, 2],
        ["javascript", "JavaScript", 283, 74, 2],
        ["typescript", "TypeScript", 330, 98, 2],
        ["jquery", "jQuery", 355, 139, 2],
        ["sap", "SAP", 355, 211, 3],
        ["salesforce", "Salesforce", 316, 253, 3],
        ["rest", "REST API", 268, 276, 3],
        ["github", "GitHub", 45, 209, 4],
        ["azure", "Azure DevOps", 84, 252, 4],
        ["postman", "Postman", 134, 277, 4]
    ];
    const nodes = specs.map(([id, name, sx, sy, parent], i) => {
        const h = i === 0 ? 7 : 3, half = i === 0 ? 18 : 11.5;
        const [x, y] = unproj(C, sx, sy, h);
        const [ring, inner] = rings(-half, -half, half, half, i === 0 ? 4 : 2.3, 0.8);
        const el = solid(bodies), mark = mk("g", { "data-tech": id }, el.g);
        return { id, name, sx, sy, parent, h, half, x, y, ring, inner, el, mark,
            level: i === 0 ? 0 : i < 5 ? 1 : 2, tw: tween(0), drawn: NaN,
            guide: parent < 0 ? null : mk("path", { class: "nf dash" }, guides),
            signal: parent < 0 ? null : mk("path", { class: "nf hi" }, signals) };
    });
    nodes.slice().sort((a, b) => a.x + a.y - b.x - b.y).forEach(n => bodies.appendChild(n.el.g));
    const rim = mk("path", { class: "nf hi" }, nodes[0].el.g);
    let stagger = value, active = -1, chosen = -1;

    function drawNode(n, amount) {
        const reduce = HL.reducedMotion();
        if (amount === n.drawn && reduce === n.reduce) return false;
        n.drawn = amount;
        n.reduce = reduce;
        // A reduced-motion setting lands the highlight without any spatial movement.
        const lift = reduce ? 0 : amount * (n.level === 0 ? 3 : n.level === 1 ? 6 : 10);
        const Q = (u, v, z) => P(n.x + u, n.y + v, z + lift);
        put(n.el, prism(Q, front, n.ring, n.inner, 0, n.h));
        const o = Q(0, 0, n.h + 0.1), x = Q(1, 0, n.h + 0.1), y = Q(0, 1, n.h + 0.1);
        n.mark.setAttribute("transform", `matrix(${x[0] - o[0]} ${x[1] - o[1]} ${y[0] - o[0]} ${y[1] - o[1]} ${o[0]} ${o[1]})`);
        n.point = Q(0, 0, 0);
        n.el.sil.classList.toggle("hi", amount > 0.05);
        if (n.level === 0) {
            const [inset] = rings(-15, -15, 15, 15, 3, 0.6);
            rim.setAttribute("d", poly(ringAt(Q, inset, n.h)));
        }
        return true;
    }

    function drawLink(n) {
        const from = nodes[n.parent].point, to = n.point;
        n.guide.setAttribute("d", open([from, to]));
        const t = clamp(n.drawn, 0, 1);
        n.signal.setAttribute("d", t > 0 ? open([from, [lerp(from[0], to[0], t), lerp(from[1], to[1], t)]]) : "");
    }

    function draw(now) {
        let changed = false, moving = false;
        nodes.forEach(n => {
            if (drawNode(n, tval(n.tw, now))) changed = true;
            if (!tdone(n.tw, now)) moving = true;
        });
        if (changed) nodes.slice(1).forEach(drawLink);
        return moving;
    }
    const B = register(stage, (_dt, now) => draw(now));
    bag.add(B.unregister);
    draw(0);
    read.textContent = "rest";

    function activate(index) {
        if (index === active) return;
        active = index;
        const path = [];
        for (let i = index; i >= 0; i = nodes[i].parent) path.unshift(i);
        const now = performance.now();
        nodes.forEach((n, i) => {
            const step = path.indexOf(i);
            tset(n.tw, step < 0 ? 0 : 1, now, step < 0 ? 0 : step * stagger);
        });
        read.textContent = index < 0 ? "rest" : nodes[index].name;
        rim.classList.toggle("hi", index < 0 || index === 0);
        B.wake();
    }

    function hit([x, y]) {
        let nearest = -1, distance = 1;
        nodes.forEach((n, i) => {
            const dx = (x - n.sx) / (i === 0 ? 51 : 34);
            const dy = (y - n.sy) / (i === 0 ? 31 : 28);
            const d = dx * dx + dy * dy;
            if (d < distance) { distance = d; nearest = i; }
        });
        return nearest;
    }
    bag.add(pointer(stage, {
        move: p => activate(hit(p)),
        down: p => { chosen = hit(p); activate(chosen); },
        leave: () => activate(chosen)
    }));
    bag.add(() => svg.replaceChildren());
    return {
        set: v => { stagger = v; },
        select: id => { chosen = nodes.findIndex(n => n.id === id); activate(chosen); },
        destroy: bag.dispose
    };
}

hairline({
    name: "skills-relay",
    means: "Un centro y cuatro ramas: el camino a la baldosa elegida se ilumina salto a salto y cada pieza se eleva por turno.",
    rules: [1, 2, 5, 6, 7, 8, 9],
    range: [30, 45, 60],
    tour: [[48, 101], [283, 74], [355, 211], [45, 209], null],
    mount
});
