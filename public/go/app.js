const page = $("#page"),
  storageKey = "go-harbor-v2";
const fresh = () => ({
  last: 1,
  drafts: {},
  passed: {},
  quiz: {},
  miss: {},
  stars: {},
  notes: {},
  work: {},
  checks: {},
  reports: {},
});
let state = fresh();
try {
  const old = JSON.parse(localStorage.getItem(storageKey));
  if (old) state = { ...state, ...old };
} catch {
  $("#warning").textContent = "未能读取进度，当前使用临时记录。";
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    $("#warning").textContent = "浏览器存储不可用，请及时复制代码或导出学习记录。";
  }
}
function download(name, s) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([s], { type: "text/plain;charset=utf-8" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const pad = (n) => String(n).padStart(2, "0");
const done = (l) => !!(state.quiz[l.id] && state.passed[l.id]);
const count = (items) => items.filter(done).length;
const pathFor = (l) => "#lesson/" + l.id;
const bar = (n, total) => `<span class="bar"><i style="width:${(n / total) * 100}%"></i></span>`;
const navPaths = [
  "M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
  "M3 7h18v13H3zM8 7V4h8v3M3 12h18M10 11v3h4v-3",
  "M5 4h14v17l-7-5-7 5z",
];
const glyph = (d) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const arrow = glyph("M9 5l7 7-7 7");
const labels = ["学习航线", "项目工坊", "复习本"];
function tabs(active) {
  $("#tabs").innerHTML = labels
    .map(
      (s, i) =>
        `<a href="#${["home", "projects", "review"][i]}" ${active === i ? 'aria-current="page"' : ""}>${glyph(navPaths[i])}${s}</a>`,
    )
    .join("");
}
function line(l) {
  return `<a class="line" href="${pathFor(l)}"><span class="number ${done(l) ? "complete" : ""}">${done(l) ? "✓" : pad(l.id)}</span><span><strong>${l.name}</strong><small>${l.goal}</small></span>${arrow}</a>`;
}
function home(n) {
  tabs(0);
  const l = lessons[state.last - 1] || lessons[0],
    next = done(l) ? lessons.find((x) => x.id > l.id && !done(x)) || lessons.find((x) => !done(x)) || l : l;
  const index = stages[n] ? n : next.stage,
    s = stages[index];
  const has = state.last > 1 || Object.keys(state.drafts).length || Object.keys(state.quiz).length;
  page.innerHTML = `
 <section class="hero"><div>
 <div class="over">零基础实战课　 /　Go 1.22+</div>
 <h1>从第一行 Go 到独立交付</h1>
 <p>跟着小地鼠学写程序，造工具，搭服务。<br>40 节课，8 次阶段作业，5 个真实项目。</p>
 <a class="btn" href="${pathFor(next)}">${count(lessons) === lessons.length ? "回顾课程" : has ? "继续学习 · " + pad(next.id) : "开始第一课"} ${glyph("M4 12h16m-6-6 6 6-6 6")}</a></div></section>
 <div class="heading"><h2>学习航线</h2><div class="progress">${bar(count(lessons), lessons.length)}<b>${count(lessons)} / ${lessons.length} 节</b></div></div>
 <div class="map"><div class="stages" aria-label="阶段">${stages.map((t, i) => `<button data-stage="${i}" ${index === i ? 'aria-pressed="true"' : 'aria-pressed="false"'}><span class="dot">${i + 1}</span>${t.name}<small>${count(t.items)}/5</small></button>`).join("")}</div>
 <section class="panel"><div class="intro"><span>阶段 ${pad(index + 1)}</span><h2>${s.name}</h2><p>${s.goal}</p></div>${s.items.map(line).join("")}
 <a class="assignment" href="#work/${index + 1}"><b>${workDone(index) ? "✓ " : ""}阶段作业　${s.work}</b>${arrow}</a>
 ${projects
   .filter((p) => p.after === s.items.at(-1).id)
   .map(
     (p) =>
       `<a class="assignment project-link" href="#project/${p.id}"><b>${p.steps ? "带做" : "独立"}项目　${p.name}</b>${arrow}</a>`,
   )
   .join("")}
 <div class="pager">${index > 0 ? `<button data-stage="${index - 1}">← 上一阶段</button>` : "<span></span>"}${index < 7 ? `<button data-stage="${index + 1}">下一阶段 →</button>` : '<a href="#projects">前往项目工坊 →</a>'}</div></section></div>`;
  $$("[data-stage]").forEach(
    (b) =>
      (b.onclick = () => {
        const top = scrollY;
        history.replaceState(null, "", "#home/" + (+b.dataset.stage + 1));
        home(+b.dataset.stage);
        if (innerWidth <= 790) {
          $(".stages").scrollIntoView({ block: "start" });
          $(".stages [aria-pressed=true]").scrollIntoView({ block: "nearest", inline: "center" });
        } else {
          scrollTo(0, top);
          $(".stages [aria-pressed=true]").focus({ preventScroll: true });
        }
      }),
  );
}
function side(i, active) {
  const s = stages[i];
  return `<aside><a href="#home/${i + 1}">← 全部阶段</a><h3>${pad(i + 1)}　${s.name}</h3>
 ${s.items.map((x) => `<a class="${x.id === active ? "now" : ""}" href="${pathFor(x)}"><span data-tick="${x.id}">${done(x) ? "✓" : pad(x.id)}</span>${x.name}</a>`).join("")}
 <a href="#work/${i + 1}" class="${active === 0 ? "now" : ""}">作业 · ${s.work}</a></aside>`;
}
function statusLesson(l) {
  const x = $("#statusLesson");
  if (!x) return;
  x.innerHTML =
    "<strong>" +
    (done(l) ? "本节已完成" : "本节进度") +
    "</strong>　" +
    (state.quiz[l.id] ? "✓ 辨析" : "○ 辨析") +
    "　" +
    (state.passed[l.id] ? (state.passed[l.id] === "local" ? "✓ 本地自测" : "✓ 实作") : "○ 实作");
  $('[data-tick="' + l.id + '"]').textContent = done(l) ? "✓" : pad(l.id);
  $("#local").checked = state.passed[l.id] === "local";
  $("#local").disabled = state.passed[l.id] === "play";
}
function quizHTML(l, review = false) {
  return `<div class="quiz" data-q="${l.id}"><h3>${esc(l.question)}</h3>${l.options.map((o, j) => `<button data-pick="${j}"><span>${"ABC"[j]}</span>${esc(o)}</button>`).join("")}<p role="status"></p>${review ? `<a href="${pathFor(l)}">重读第 ${l.id} 节 →</a>` : ""}</div>`;
}
function bindQuizzes(review = false) {
  $$(".quiz").forEach((box) => {
    const l = lessons[box.dataset.q - 1];
    const picks = $$("button", box);
    function choose(j) {
      const ok = j === l.key;
      picks.forEach((b, i) => (b.className = i === j ? (ok ? "right" : "wrong") : ""));
      $("p", box).textContent = (ok ? "回答正确。" : "想一想。") + l.why;
      if (ok) {
        state.quiz[l.id] = true;
        delete state.miss[l.id];
      } else {
        state.miss[l.id] = true;
        delete state.quiz[l.id];
      }
      save();
      if (!review) statusLesson(l);
    }
    picks.forEach((b, i) => (b.onclick = () => choose(i)));
    if (!review && state.quiz[l.id]) choose(l.key);
  });
}
function prose(s) {
  const spans = s.split(
    /(package main|func main\(\)|go (?:run|mod|test|build|vet|tool|get|fmt|version)(?: [a-zA-Z0-9_./@=-]+)*|(?:[a-zA-Z]+[.])?[a-zA-Z_][a-zA-Z0-9_]*(?:\([^()，。；：]*?\))?|:=|\|\||&&|!=|==|>=|<=|<-|%[wdsv])/g,
  );
  return spans.map((x, i) => (i % 2 && x !== "Go" ? "<code>" + esc(x) + "</code>" : esc(x))).join("");
}
function showLesson(l) {
  tabs(0);
  state.last = l.id;
  save();
  const i = l.stage,
    last = l.id % 5 === 0;
  const prev = lessons[l.id - 2];
  page.innerHTML = `<div class="reader">${side(i, l.id)}<article>
 <div class="crumb"><a href="#home/${i + 1}">阶段 ${pad(i + 1)} / 第 ${pad(l.id)} 节</a><button id="star"></button></div>
 <h1>${l.name}</h1><p class="lead">${l.goal}</p>
 ${l.text.map((t, j) => '<h3 class="sub">' + esc(l.titles[j]) + "</h3><p>" + prose(t) + "</p>" + (j === 0 && l.id === 1 ? '<a class="link" href="https://go.dev/doc/install" target="_blank" rel="noopener">查看官方安装步骤 ↗</a>' : "")).join("")}
 <a class="doc" href="${l.ref}" target="_blank" rel="noopener">官方延伸阅读　${l.ref.split("//")[1]} ↗</a>
 ${visual(l)}
 <h2>读一遍，猜猜输出</h2>
 <p>先自己想一遍，再展开推演。切到「对照实验」试试另一种写法，两栏代码会分别保存。</p>
 <p class="notice">点击运行会将对应编辑器的代码发给官方 Go Playground，请勿填写隐私或密钥。也可下载后执行 go run main.go。编辑区用 Tab 缩进，Shift + Tab 移出。</p>
 <div class="switch"><button aria-pressed="true" data-mode="0">原始示例</button><button aria-pressed="false" data-mode="1">对照实验</button></div>
 <div id="original">${editor(l)}
 <details class="explain"><summary>展开原例推演和预期输出</summary><ol>${l.walk.map((w) => "<li>" + esc(w) + "</li>").join("")}</ol>${snippet(l.output, false)}</details></div>
 <div id="variant" hidden><h3>试一试 · ${esc(l.change)}</h3>
 ${editor(l, false, true)}
 <details class="explain"><summary>对照实验的结果与原因</summary>${snippet(l.result || "（无输出）", false)}<p>${esc(l.explain)}</p></details></div>
 <h2>想清楚再动手</h2>${quizHTML(l)}
 <h2>实作 · 把规则写进代码</h2><p>${esc(l.task)}</p>
 <div class="cases"><div><b>调用顺序</b><b>预期输出</b></div>${l.cases.map(([c, v]) => "<div><code>" + esc(c.replace(/^!/, "")) + "</code><code>" + esc(v) + "</code></div>").join("")}</div>
 <p class="notice">在下方编辑器里将 /* TODO */ 整段替换为你的代码，然后点「运行并验收」。按表格从上到下连续执行，验收比对完整输出。算法、并发方式和资源使用还需要自行核对。</p>
 ${editor(l, true)}
 <details class="explain"><summary>给我一点提示</summary><p>${esc(l.hint)}</p></details>
 <details class="explain"><summary>完成后再看 · 参考实现</summary>${snippet(l.answer)}<p>关上答案，换一个输入重写。对比你的实现能否解释每个边界。</p></details>
 <label class="check"><input type="checkbox" id="local">我已在本地运行并逐行核对全部输出</label>
 <label class="note">用自己的话记下这节学到的规则<textarea rows="3" placeholder="哪一步最容易出错？怎样写一个反例？"></textarea></label>
 <div id="statusLesson" role="status"></div>
 <div class="pager">${prev ? `<a href="${pathFor(prev)}">← 上一节</a>` : '<a href="#home">← 学习航线</a>'}
 <a class="btn" href="${last ? "#work/" + (i + 1) : "#lesson/" + (l.id + 1)}">${last ? "阶段作业" : "下一节"} →</a></div>
 </article></div>`;
  $$("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        $$("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", x === b));
        $("#original").hidden = b.dataset.mode === "1";
        $("#variant").hidden = b.dataset.mode === "0";
      }),
  );
  const star = $("#star");
  function update() {
    star.textContent = state.stars[l.id] ? "★ 已收藏" : "☆ 收藏";
    star.setAttribute("aria-pressed", !!state.stars[l.id]);
  }
  update();
  star.onclick = () => {
    state.stars[l.id] = !state.stars[l.id];
    save();
    update();
  };
  const note = $(".note textarea");
  note.value = state.notes[l.id] || "";
  note.oninput = () => {
    state.notes[l.id] = note.value;
    save();
  };
  $("#local").onchange = (e) => {
    state.passed[l.id] = e.target.checked ? "local" : false;
    save();
    statusLesson(l);
  };
  $$(".lab").forEach((el) => bindLab(el, l));
  bindQuizzes();
  statusLesson(l);
  bindVisual(l);
}
function workDone(i) {
  return homework[i].slice(1).every((_, k) => state.work[i + "-" + k]);
}
function checkboxes(list, key, id) {
  return list
    .map(
      (v, k) =>
        `<label class="check"><input type="checkbox" data-store="${key}" data-id="${id}-${k}" ${state[key][id + "-" + k] ? "checked" : ""}>${esc(v)}</label>`,
    )
    .join("");
}
function showWork(i) {
  tabs(0);
  const s = stages[i],
    w = homework[i];
  page.innerHTML = `<div class="reader">${side(i, 0)}<article><div class="over">阶段 ${pad(i + 1)}　/　作业</div>
 <h1>${s.work}</h1><p class="lead">${w[0]}</p><h2>动手做一遍</h2>
 <p>在电脑上新建一个独立文件夹，打开终端，在这个目录执行第一条命令。新建 main.go 写入你的程序，再执行后两条。</p>
 ${snippet("go mod init example.com/work" + (i + 1) + "\ngo fmt ./...\ngo run .", false)}
 <h2>交付前自查</h2>${checkboxes(w.slice(1), "work", i)}
 ${projects
   .filter((p) => p.after === s.items.at(-1).id)
   .map((p) => `<a class="assignment" href="#project/${p.id}"><b>现在可以挑战 · ${p.name}</b>${arrow}</a>`)
   .join("")}
 <div class="pager"><a href="#lesson/${5 * i + 5}">← 上一节</a><a class="btn" href="${i === 7 ? "#projects" : "#lesson/" + (5 * i + 6)}">${i === 7 ? "项目工坊" : "下一阶段"} →</a></div></article></div>`;
}
function projectDone(p) {
  return state.reports[p.id] && p.manual.every((_, k) => state.checks[p.id + "-" + k]);
}
function projectList() {
  tabs(1);
  page.innerHTML = `<section class="listing"><div class="over">3 个带做项目　/　2 个独立项目</div><h1>项目工坊</h1>
 <p class="lead">在自己的电脑上交付能运行的程序。前三个项目有分步讲解，最后两项只提供任务书和验收包。无需先解锁课程。</p>
 ${projects.map((p, i) => `<a class="project" href="#project/${p.id}"><span class="num">${pad(i + 1)}</span><div><span class="over">${p.tag}　·　建议学完第 ${p.after} 节${projectDone(p) ? "　✓ 已完成" : ""}</span><h2>${p.name}</h2><p>${p.desc}</p></div>${arrow}</a>`).join("")}</section>`;
}
function showProject(p) {
  tabs(1);
  page.innerHTML = `<article class="listing">
 <div class="crumb"><a href="#projects">← 项目工坊</a>${p.steps ? "分步带做" : "独立验收"} / ${pad(projects.indexOf(p) + 1)}</div>
 <h1>${p.name}</h1><p class="lead">${p.desc}</p>
 <a class="btn" href="kits/${p.id}.zip" download>↓ 下载验收包</a>
 <h2>交付约定</h2><ol>${p.spec.map((t) => "<li>" + esc(t) + "</li>").join("")}</ol>
 ${snippet(p.sample, false)}
 ${
   p.steps
     ? `<h2>和我一起做</h2><p>解压后在 ${p.id} 目录创建 main.go，保留包内测试文件。先写 package main 和入口，再按下列步骤添加需要的导入与函数。测试发现缺少函数时先补齐签名。</p>${p.steps.map(([title, desc, code, question], i) => `<section class="step"><h3>${i + 1}　${title}</h3><p>${esc(desc)}</p>${snippet(code)}<p class="thought">${esc(question)}</p></section>`).join("")}
 <details class="explain"><summary>对照完整参考实现</summary>${snippet(references[p.id])}</details>`
     : ""
 }
 <h2>本地验收</h2><p>在解压后的 ${p.id} 目录交付源码，保留 go.mod 和 accept_test.go。在支持竞态检测的 Go 环境里执行以下命令。第一条查看测试详情，第二条生成报告。</p>
 ${snippet("go test -v .\ngo test -race -count=1 -timeout=90s -json . > report.json", false)}
 <p class="notice">选择本次生成的 UTF-8 报告。浏览器只在本地核对包名、测试项与结果，无法证明报告来源或是否启用 -race。</p>
 <input aria-label="导入测试报告" id="report" type="file" accept=".json,.txt,.jsonl">
 <p id="testresult" role="status"></p><h2>人工验收</h2>
 ${checkboxes(p.manual, "checks", p.id)}
 <div id="overall"></div>
 <div class="pager"><a href="#projects">← 项目工坊</a><a class="btn" href="${p === projects.at(-1) ? "#review" : "#project/" + projects[projects.indexOf(p) + 1].id}">${p === projects.at(-1) ? "学习复盘" : "下一项目"} →</a></div>
 </article>`;
  const status = $("#testresult"),
    file = $("#report");
  const update = () =>
    ($("#overall").textContent = projectDone(p)
      ? "✓ 自动用例通过，人工项已确认"
      : "完成自动用例和人工验收后，本项目将标为完成。");
  status.textContent = state.reports[p.id] ? "✓ 已导入通过报告" : "尚未导入通过报告";
  update();
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    try {
      if (f.size > 8 * 1024 * 1024) throw Error("报告超过 8 MiB");
      const result = verifyReport(p.id, await f.text());
      state.reports[p.id] = true;
      status.textContent = "✓ 已通过 " + result + " 项测试";
    } catch (e) {
      state.reports[p.id] = false;
      status.textContent =
        "没有通过验收。" + (e instanceof SyntaxError ? "需要 go test -json 生成的 UTF-8 报告。" : e.message);
    }
    save();
    update();
    file.value = "";
  };
}
function verifyReport(id, text) {
  const required = {
    ledger: ["TestBills", "TestBadBill", "TestDiskFull"],
    lost: ["TestRoundTrip", "TestConcurrent"],
    twins: ["TestTree", "TestEdges"],
    traffic: [
      "TestCLI",
      ...["empty", "mixed", "bad", "p95", "batch", "file", "missing", "args", "tooMany", "extra"].map(
        (x) => "TestCLI/" + x,
      ),
    ],
    studio: ["TestFormats", "TestReject", "TestParallelRestart"],
  }[id];
  const events = text
    .trim()
    .split(/\r?\n/)
    .map((x) => JSON.parse(x))
    .filter((e) => e?.Package === "example.com/" + id);
  if (events.some((x) => x.Action === "fail")) throw Error("存在失败用例，请查看终端输出。");
  const passed = new Set(events.filter((x) => x.Action === "pass").map((x) => x.Test));
  const missing = required.filter((x) => !passed.has(x));
  if (!passed.has(undefined) || missing.length) throw Error("缺少本项目完整通过记录 " + missing.join("、"));
  return required.length;
}
function review() {
  tabs(2);
  const marked = lessons.filter((l) => state.stars[l.id] || state.notes[l.id]?.trim());
  const retry = lessons.filter((l) => state.miss[l.id]);
  const todo = lessons.filter(
    (l) => !done(l) && (state.quiz[l.id] || state.passed[l.id] || state.drafts["p" + l.id] != null),
  );
  page.innerHTML = `<section class="listing"><div class="over">学习记录</div><h1>复习本</h1>
 <p class="lead">已完成 ${count(lessons)} / 40 节，${stages.filter((s, i) => workDone(i)).length} / 8 份阶段作业，${projects.filter(projectDone).length} / 5 个项目。</p>
 <h2>错题再试 · ${retry.length}</h2>${retry.map((l) => quizHTML(l, true)).join("") || "<p>暂无待复习的辨析题。答错的题目会出现在这里，答对后移出。</p>"}
 <h2>未完成的实作与辨析</h2>${todo.map(line).join("") || "<p>暂时没有做到一半的练习。</p>"}
 <h2>收藏与笔记</h2>${marked.map((l) => line(l) + (state.notes[l.id] ? "<blockquote>" + esc(state.notes[l.id]) + "</blockquote>" : "")).join("") || "<p>在课程中点收藏，或写下自己的理解，就能在这里找到。</p>"}
 <div class="pager"><a class="btn" href="#home">回到学习航线</a><button id="backup">导出代码和学习记录 ↓</button></div></section>`;
  $("#backup").onclick = () => download("go-dojo-notes.json", JSON.stringify(state, null, 2));
  bindQuizzes(true);
}
function visual(l) {
  const cfg = {
    4: ["分箱模拟", "箱数", 7, 1, 20],
    11: ["切片与原数组", "切片第 0 格", 4, 0, 9],
    33: ["等待中的 select", "切换信号", 0, 0, 3],
    35: ["分拣线排班", "工人数", 2, 1, 6],
    38: ["像素内存估算", "照片宽度", 4000, 100, 8000],
  }[l.id];
  if (!cfg) return "";
  const [name, label, value, min, max] = cfg;
  return `<div class="sim"><b>${name}</b><label>${label} <input type="range" min="${min}" max="${max}" value="${value}"></label><div class="model"></div><output></output></div>`;
}
function bindVisual(l) {
  const slider = $(".sim input");
  if (!slider) return;
  const cells = (a) => a.map((n) => "<span>" + n + "</span>").join("");
  slider.oninput = () => {
    let n = +slider.value,
      model,
      out;
    if (l.id === 4) {
      model = cells([Math.floor(n / 2) + " 箱", Math.floor(n / 2) + " 箱", "余 " + (n % 2)]);
      out = n + " 箱分给 2 艘船，平均 " + (n / 2).toFixed(2) + " 箱。";
    }
    if (l.id === 11) {
      model = "a " + cells([2, n, 6, 8]) + "<br>tide " + cells([n, 6]);
      out = "tide[0] 和 a[1] 指向同一格。backup[1] 仍是 4。";
    }
    if (l.id === 33) {
      model = cells([n & 1 ? "数据就绪" : "没有数据", n & 2 ? "已取消" : "仍有效"]);
      out = ["阻塞等待", "读取数据", "响应取消", "两个 case 都就绪，任一个都可能胜出"][n];
    }
    if (l.id === 35) {
      model = Array.from(
        { length: n },
        (_, i) =>
          "工人 " +
          (i + 1) +
          cells(Array.from({ length: 12 }, (_, j) => j + 1).filter((j) => (j - 1) % n === i)),
      ).join("<br>");
      out = "12 件等时任务，理想情况下用 " + Math.ceil(12 / n) + " 轮。真实调度不保证轮流分配。";
    }
    if (l.id === 38) {
      model = cells([n + " × 3000", "RGBA"]);
      out =
        "单张 " +
        ((n * 3000 * 4) / 1e6).toFixed(2) +
        " MB，四张同时展开 " +
        ((n * 3000 * 16) / 1e6).toFixed(2) +
        " MB。";
    }
    $(".model").innerHTML = model;
    $(".sim output").textContent = out;
  };
  slider.oninput();
}
function route() {
  const [name, x] = location.hash.slice(1).split("/");
  const p = projects.find((p) => p.id === x);
  if (name === "lesson" && lessons[+x - 1]) showLesson(lessons[+x - 1]);
  else if (name === "work" && stages[+x - 1]) showWork(+x - 1);
  else if (name === "projects") projectList();
  else if (name === "project" && p) showProject(p);
  else if (name === "review") review();
  else home(+x - 1);
  $$("[data-store]").forEach(
    (b) =>
      (b.onchange = () => {
        state[b.dataset.store][b.dataset.id] = b.checked;
        save();
        if ($("#overall"))
          $("#overall").textContent = projectDone(p)
            ? "✓ 自动用例通过，人工项已确认"
            : "完成自动用例和人工验收后，本项目将标为完成。";
      }),
  );
  if ($(".stages") && innerWidth <= 790)
    $(".stages").scrollLeft = $("[aria-pressed=true]", $(".stages")).offsetLeft - 15;
  document.title = ($("h1")?.textContent || "课程") + " · Go 训练场";
  scrollTo(0, 0);
  page.focus({ preventScroll: true });
}
document.addEventListener("click", (e) => {
  if (e.target.matches("button.copy")) copyText(e.target, $("code", e.target.parentNode).textContent);
});
window.addEventListener("hashchange", route);
route();
