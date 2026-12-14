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
 <p class="first-tip">第一次学编程？先在网页里跑第一课，无需安装。<a class="link" href="#setup">电脑运行指南 ↗</a></p>
 <div class="map"><div class="stages" aria-label="阶段">${stages.map((t, i) => `<button data-stage="${i}" ${index === i ? 'aria-pressed="true"' : 'aria-pressed="false"'}><span class="dot">${i + 1}</span>${t.name}<small>${count(t.items)}/5</small></button>`).join("")}</div>
 <section class="panel"><div class="intro"><span>阶段 ${pad(index + 1)}</span><h2>${s.name}</h2><p>${s.goal}</p></div>${s.items.map(line).join("")}
 <a class="assignment" href="#work/${index + 1}"><b>${workDone(index) ? "✓ " : ""}阶段作业　${s.work}</b>${arrow}</a>
 ${projects
   .filter((p) => Math.ceil(p.after / 5) === index + 1)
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
 <a href="#setup">在电脑上运行 Go ↗</a>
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
// Inline code is marked explicitly so commands and field names stay together.
function prose(s) {
  return s
    .split(/【([^】]+)】/g)
    .map((part, i) => (i % 2 ? "<code>" + esc(part) + "</code>" : esc(part)))
    .join("");
}
function readAlong(l, demo) {
  let html = "";
  for (let i = 0; i < l.text.length; i++) {
    const line = l.text[i],
      kind = line[0];
    if (line === "@demo") {
      html += demo;
      continue;
    }
    if (kind === "~") continue;
    if (kind === "#") {
      html += '<h2 class="sub">' + esc(line.slice(1)) + "</h2>";
      continue;
    }
    if (kind === "!") {
      const [question, reason] = line.slice(1).split(/(?<![|])[|](?![|])/);
      html +=
        '<details class="pause"><summary><small>停下来想一想</small>' +
        prose(question) +
        "</summary><p>" +
        prose(reason) +
        "</p></details>";
      continue;
    }
    if ([">", "=", "$"].includes(kind)) {
      const lines = [line.slice(1)];
      while (l.text[i + 1]?.startsWith(kind)) lines.push(l.text[++i].slice(1));
      const code = lines.join("\n");
      html +=
        kind === "="
          ? '<div class="paper"><pre>' + esc(code) + "</pre></div>"
          : '<div class="excerpt"><small>' +
            (kind === "$" ? "终端命令" : "代码片段") +
            "</small>" +
            snippet(code, kind === ">") +
            "</div>";
      continue;
    }
    html += "<p>" + prose(line) + "</p>";
  }
  return html;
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
 <div class="chapter-jump"><button data-jump=".live-example">运行示例 ↓</button><button data-jump=".quiz">检查理解 ↓</button><button data-jump="#write">动手写 ↓</button></div>
 ${readAlong(
   l,
   `<section class="live-example">
 <h3>${l.id === 1 ? "第一次运行" : "完整程序 · 动手试一遍"}</h3>
 <p class="notice">点击运行会把当前代码发给 Go 官方的在线运行工具。请不要写入私人信息或密钥。</p>
  <div class="switch"><button aria-pressed="true" data-mode="0">原始示例</button><button aria-pressed="false" data-mode="1">对照实验</button></div>
 <div id="original">${editor(l)}
 <details class="explain"><summary>展开原例推演和预期输出</summary><ol>${l.walk.map((w) => "<li>" + esc(w) + "</li>").join("")}</ol>${snippet(l.output, false)}</details></div>
 <div id="variant" hidden><h3>试一试 · ${esc(l.change)}</h3>
 ${editor(l, false, true)}
 <details class="explain"><summary>对照实验的结果与原因</summary>${snippet(l.result || "（无输出）", false)}<p>${esc(l.explain)}</p></details></div>

 <p class="notice">“对照实验”只改动原例的一处。两栏可分别修改和还原。推演按最初的代码解释，不会跟着修改改变。</p>
 </section>`,
 )}
 ${visual(l)}
 <h2>检查一下你的理解</h2>${quizHTML(l)}
 <h2 id="write">换你来写</h2>
 <p>${esc(l.task)}</p>
 <p>${prose(l.text.find((t) => t.startsWith("~")).slice(1))}</p>
 ${
   l.standalone
     ? '<div class="paper"><small>希望看到的结果</small><pre>' + esc(l.cases[0][1]) + "</pre></div>"
     : '<p class="notice">' +
       (l.id === 4
         ? "每次给 cents 一个新值，只写处理一笔钱的代码。"
         : "左边是程序会依次执行的操作，右边是它应该显示的内容。先看第一组，再想哪些条件变了。") +
       '</p><div class="cases"><div><b>' +
       (l.id === 4 ? "这次收到的金额" : "依次执行") +
       "</b><b>应该显示</b></div>" +
       l.cases
         .map(
           ([c, v]) =>
             "<div><code>" +
             esc(l.id === 4 ? "cents = " + c.match(/\d+/)[0] : c.replace(/^!/, "")) +
             "</code><code>" +
             esc(v) +
             "</code></div>",
         )
         .join("") +
       "</div>"
 }
 <p class="notice">${l.id === 1 ? "把港名和时间换好，再点“运行并验收”，看两行文字是否完全相同。" : "将 /* TODO */ 整段换成你的代码，再点“运行并验收”。系统会比较显示的结果。"}${l.id >= 5 ? " 下面已经写好的部分负责准备数据，点开“查看测试入口”可以看到它按什么顺序调用你的函数。" : ""}</p>
 ${editor(l, true)}
 <details class="explain"><summary>给我一点提示</summary><p>${esc(l.hint)}</p></details>
 <details class="explain"><summary>完成后再看 · 参考实现</summary>${snippet(l.answer)}<p>关上答案，换一个输入重写。对比你的实现能否解释每个边界。</p></details>
 <details class="explain"><summary>网页运行不了？在电脑上核对</summary><p>点练习区的“下载 main.go”，按<a class="link" href="#setup">本地运行指南</a>打开文件所在的文件夹。执行 <code>go run main.go</code>，与题目中的结果逐行比较。在线验收已经通过就不用再做这一步。</p><label class="check"><input type="checkbox" id="local">我已在电脑上运行并核对结果</label></details>
 <p class="reading"><a class="doc" href="${l.ref}" target="_blank" rel="noopener">选读 · 查看对应的 Go 官方资料 ↗</a></p>
 <label class="note">用自己的话记下这节学到的规则<textarea rows="3" placeholder="哪一步最容易出错？怎样写一个反例？"></textarea></label>
 <p class="notice">答对上面的问题并通过代码验收，本节就会记为完成。也可以先去下一节，稍后从复习本回来。</p>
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
  $$("[data-jump]").forEach((b) => (b.onclick = () => $(b.dataset.jump).scrollIntoView()));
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
// 阶段作业按“先做小版本，再加条件”安排。四个起步文件都可以直接运行。
const workSteps = [
  [
    "先算总价。把人数和每张票的价格（分）相乘，先让程序只显示 14450。能看到这个数字，再按第 4 节拆成元和分。一次只改一处，改完就运行一次。",
    "现在只算船数。17 人按每船 6 人分，能坐满两船，还剩 5 人。这里先只考虑至少 1 位乘客。把最后一位旅客留到最后再安排，前 16 人里每满 6 人用一船，最后一位一定需要一个位置。所以总船数可以先算 (n-1)/6，再加 1。拿恰好 6 人试一遍。",
    "想知道最后一班有几个人，用总人数减掉前面所有满船的人数。最后再问一次“总船数是否不超过 3”。试着给结果加上船数、人数、元这几个字，让售票员不用猜每一行表示什么。",
  ],
  [
    "先只处理一趟。写单趟函数 fare，接收文字里程，返回金额和错误。沿用第 10 节的 1 到 1000 公里规则。先用 2 和 abc 分别验证一次。",
    "第二步再加每日上限。假设今天已经付 37 元，下一趟原价 17 元，离上限只差 3 元，所以只能再收 3 元。将实际所收加进已付金额。提前检查错误，不要让一次失败消耗额度。",
    "最后按第 9 节把已付金额放进每张卡自己的外层函数。每创建一张卡都会得到一个新动作。用同一张卡连刷三次，再换另一张，分别打印每次收款和错误。",
  ],
  [
    "先处理三个名字，不用急着排序。用 Fields 把一行分成几项，用 ToLower 统一大小写，把每个名字的票数记到 map。检查 a 和 b 都得到 2。",
    "再把键拿出来排成切片。先按名字升序试一次，确认没有重复名字。然后用第 15 节的两条比较规则替换。先输出全部名次，确认平票顺序。",
    "截取前三名时别忘了可能只有两个人参选。可以先循环，轮到下标 3 就 break。最后单独算简称，把原名、简称和票数一起打印，试一次只有一个字和没有票的情况。",
  ],
  [
    "先在纸上画一条记录，三列分别写总座位数、空位数、已经生效的预约。第三列用 map 把预约号对应到人数。建一艘新船时就把 map 建好。",
    "先只做 Book。已用过的编号、人数不合规、余位不够都直接拒绝。成功时同时登记和扣位。每次操作都检查一条等式，空位加上全部预约的人数应当等于总座位数。",
    "再做 Cancel。先取回人数和是否存在，存在时才加回空位并删除预约。最后给两种票写 Price 方法，分别把相同的预约人数交给结算函数。",
  ],
  [
    "先用 strings.NewReader 模拟两行表格，第一步只把每行原样显示。再替换为 os.Stdin，终端里执行 go run . 后粘贴样本。输入结束时在空白新行按 Ctrl+D，Windows 控制台可用 Ctrl+Z 后回车。",
    "例如输入 船票,80 就写出一行含 name 和 cents 的对象。用 csv.Reader 的 Read 每次取一条，第二列先交给 Atoi。遇到金额错误，向 os.Stderr 说明第几条记录，再 continue。遇到无法确定记录边界的错误就停止。",
    "最后让 JSON 编码器把每个合格对象写入 os.Stdout。用 go run . > result.json 再做一次。打开文件，只应看到合法的 JSON 行，格式错误的提示仍留在终端。",
  ],
  [
    '先写一张名单，里面有雨伞、A&B 和钥匙。约定按完整名称查找，结果是匹配名字组成的字符串数组。程序先只支持 GET /search，读取 r.URL.Query().Get("q")。',
    "在 _test.go 用独立请求测试空值、查到一条、没有找到和方法不对。需要返回 [] 时，准备一个长度为 0 的非 nil 字符串切片。nil 切片默认会编码成 null。",
    '测试通过后在 main 中启动服务。在另一扇终端执行 curl -i "http://127.0.0.1:8080/search?q=A%26B"。-i 会让响应头和正文一起显示。用 Ctrl+C 结束服务。',
  ],
  [
    "先做一个只有三件包裹的版本。上游把编号交给 jobs，三名工人从 jobs 取编号，把编号的平方发到 results。主流程把结果读完，顺序可以不同，但不能少也不能重复。",
    "把读结果的规则换成只要前五份。给上游发送、工人接收和工人发送分别写出取消分支。处理空输入时仍然要有人结束派单，不能让消费方永远等第五份。",
    "给全部任务结束安排一个通知通道。测试里用 select 同时等通知和 time.After(time.Second)。如果一秒先到，就用 t.Fatal 报告超时。把任务数换成 10000，重复测试。",
  ],
  [
    "选一个已经能运行的程序，例如旅行账本。在空目录复制源代码和必要文件。把命令分成安装、构建、运行三个部分，每条命令都写明从哪个目录执行。",
    "给一份正常输入和一份故意写错的输入，记录正确结果和预期错误。按第 39 节给主要计算写一个基准测试，说明它实际测了什么。先记录数字，别急着优化。",
    "把一次成功结果留下，模拟一次后续运行失败。检查上一份数据是否还在，写下重新运行的步骤。能让同伴仅凭说明复现正常和失败情况，才算完成这次交接。",
  ],
];
const starts = [
  `package main

import "fmt"

func main() {
    n := 17
    cents := 850
    seats := 6
    fmt.Println("人数", n)
    fmt.Println("每张票的价格（分）", cents)
    fmt.Println("每船座位", seats)
    // 先在下面加一行，计算所有人的票价
}`,
  `package main

import (
    "fmt"
    "strconv"
)

func fare(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil { return 0, err }
    // 再加上里程范围检查
    return 8 + 3*n, nil
}

func main() {
    fmt.Println(fare("2"))
    fmt.Println(fare("abc"))
}`,
  `package main

import (
    "fmt"
    "strings"
)

func main() {
    names := strings.Fields("B a a b c d")
    for _, name := range names {
        fmt.Println(strings.ToLower(name))
    }
    // 把上面逐个打印改成逐个计数
}`,
  `package main

import "fmt"

type Boat struct {
    Seats int
    Free int
    Orders map[string]int
}

// 在这里给 *Boat 增加 Book 和 Cancel 方法

func main() {
    b := Boat{Seats: 5, Free: 5, Orders: make(map[string]int)}
    fmt.Println("空位", b.Free)
}`,
];

function setup() {
  tabs(0);
  const back = lessons[state.last - 1] || lessons[0];
  page.innerHTML = `<article class="listing">
 <div class="crumb"><a href="${pathFor(back)}">← 回到第 ${back.id} 节</a><a href="#home">课程目录</a></div>
 <h1>第一次在电脑上运行 Go</h1>
 <p class="lead">前四个阶段可以在网页里练习。准备处理文件或做项目时，再用电脑走一遍这里的步骤。</p>
 <h2>1　认识两个窗口</h2>
 <p>第一个是文字编辑器，用来保存代码。可以用平时写代码的编辑器，也可以用纯文本编辑器。文件必须是纯文本，不能是 Word 文档。第二个叫终端，是一个可以打字告诉电脑做什么的窗口。教程里的“终端命令”要在这里输入，每输完一行按一次回车。</p>
 <p>macOS 可以按 Command 和空格，搜索“终端”。Windows 在开始菜单搜索 PowerShell。终端里已经显示的用户名、路径或提示符不用复制。窗口每次打开都站在某个文件夹里，这个文件夹就是当前工作目录。</p>
 <h2>2　安装 Go 并确认能找到它</h2>
 <p>先输入下面一行。如果已经看到了 go version 和版本号，可以直接检查是否为 Go 1.22 或更新版本。若提示找不到命令，按<a class="link" href="https://go.dev/doc/install" rel="noopener" target="_blank">官方安装说明 ↗</a>选择适合自己系统的稳定版，装好后重新打开终端再试。</p>
 ${snippet("go version", false)}
 <h2>3　建一间空的练习室</h2>
 <p>在终端依次执行这三行。mkdir 新建一个名字为 harbor 的文件夹，cd 让终端进入这个文件夹，最后一行给项目起一个名字。这个名称可以照抄，不会把代码上传到网上。</p>
 ${snippet("mkdir harbor\ncd harbor\ngo mod init example.com/harbor", false)}
 <p>如果已经有同名文件夹，可以换一个新名字，第二行跟着改。如果是接着做已有的项目，在它所在的目录打开终端即可。看到 go.mod 已存在就不要重复初始化。这个文件记着项目名称和 Go 版本，项目里一起管理的一组包叫一个模块。</p>
 <h2>4　保存一份完整程序</h2>
 <p>在终端输入 <code>pwd</code> 查看刚才的文件夹在哪里。用编辑器打开那个文件夹，新建 <code>main.go</code>，把下面的内容完整复制进去并保存。如果你是来运行网页下载的练习，把那份文件放在这个文件夹即可，不要再放第二份带 main 的程序。</p>
 ${snippet('package main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("我在自己的电脑上运行了 Go")\n}')}
 <h2>5　第一次运行</h2>
 <p>回到终端输入 <code>ls</code>，查看当前文件夹里有哪些文件。确认 main.go 和 go.mod 都在，文件名不是 main.go.txt。再依次执行下面两行。</p>
 ${snippet("go fmt ./...\ngo run .", false)}
 <p>第一行整理代码格式。第二行检查、编译并执行当前目录的程序，最后的点代表当前目录。第一次可能稍慢。看到“我在自己的电脑上运行了 Go”就成功了。改一改文字，保存后再运行第二行。若仍显示旧内容，先检查是否按了保存、有没有在正确目录运行。</p>
 <h2>6　留下可以直接打开的程序</h2>
 <p>开发中可以一直用 go run .。想留下可执行文件，用 go build。下面第一组给 macOS 或 Linux，第二组给 Windows 的 PowerShell，按你的系统选一组就够了。</p>
 ${snippet("go build -o harbor .\n./harbor", false)}
 ${snippet("go build -o harbor.exe .\n.\\harbor.exe", false)}
 <p>改源码不会把上次生成的程序一起改掉。想交给另一位同伴前，重新构建并试一次。以后每个新作业都单独放进自己的文件夹，在新目录内初始化一次。下载的验收包已经带有 go.mod，直接在含有它的目录运行测试。</p>
 <div class="pager"><a href="#home">← 学习航线</a><a class="btn" href="${pathFor(back)}">回到第 ${back.id} 节</a></div>
 </article>`;
}

function showWork(i) {
  tabs(0);
  const s = stages[i],
    w = homework[i];
  page.innerHTML = `<div class="reader">${side(i, 0)}<article><div class="over">阶段 ${pad(i + 1)}　/　作业</div>
 <h1>${s.work}</h1><p class="lead">${w[0]}</p><h2>分三步来做</h2>
 <ol>${workSteps[i].map((t) => "<li>" + esc(t) + "</li>").join("")}</ol>
 ${starts[i] ? '<h2>先在这里试</h2><p class="notice">先运行一次，再逐步修改这份起步程序。运行会把代码发给官方在线工具，请只用虚构数据。这里不自动判分，请用下面的清单逐项核对。</p>' + editor({ id: "w" + i, example: starts[i] }) : ""}
 <h2>${i < 4 ? "选做 · 搬到自己的电脑" : "在电脑上完成"}</h2>
 <p>${i < 4 ? "这一步可以等你准备好电脑再做。点“下载 main.go”，把刚才的程序放进一个新的空文件夹。" : "这次需要在自己的电脑上实际操作。"} <a class="link" href="#setup">打开第一次运行指南 ↗</a></p>
 ${i === 7 ? "<p>沿用已有的项目目录，按 README 从头试一次，不需要重新创建模块。</p>" : "<p>在新作业的空文件夹打开终端，先用这条命令创建模块。</p>" + snippet("go mod init example.com/work" + (i + 1), false) + "<p>保存好 main.go，再执行下面两条命令。做有自动测试的作业时，把测试放在同一个包的 _test.go 文件里，单独运行 go test ./...。</p>" + snippet("go fmt ./...\ngo run .", false)}
 <h2>交付前自查</h2>${checkboxes(w.slice(1), "work", i)}
 ${projects
   .filter((p) => Math.ceil(p.after / 5) === i + 1)
   .map((p) => `<a class="assignment" href="#project/${p.id}"><b>现在可以挑战 · ${p.name}</b>${arrow}</a>`)
   .join("")}
 <div class="pager"><a href="#lesson/${5 * i + 5}">← 上一节</a><a class="btn" href="${i === 7 ? "#projects" : "#lesson/" + (5 * i + 6)}">${i === 7 ? "项目工坊" : "下一阶段"} →</a></div></article></div>`;
  if (starts[i]) bindLab($(".lab"), { example: starts[i], id: "w" + i });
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
 <a class="btn" href="kits/${p.id}.zip?v=3" download>↓ 下载验收包</a>
 ${p.steps ? "<h2>先把它跑起来</h2><p>把压缩包解开，进入里面的 " + p.id + ' 文件夹。你会看到三个关键文件。main.go 是要修改的程序，go.mod 记录项目名字，accept_test.go 是用来检查结果的测试。后两份保持原样。<a class="link" href="#setup">第一次在电脑上运行 Go ↗</a></p><p>' + p.launch + "</p>" + snippet(p.command, false) + "<p>先对照上面说的现象。下面列出的要求和样例是完成全部步骤后的目标。起步程序现在还通不过全部测试，这是正常的。</p>" : ""}
 <h2>交付约定</h2><ol>${p.spec.map((t) => "<li>" + esc(t) + "</li>").join("")}</ol>
 ${snippet(p.sample, false)}
 ${
   p.steps
     ? `<h2>和我一起做</h2><p>打开已有的 main.go。下面每段只展示当前要改的那一部分，放进对应函数，别把整个文件替换掉。每加入一个新包，在 import 的列表里加上它的路径。写完一小步就保存，再按起步时的命令运行。</p>${p.steps.map(([title, desc, code, question], i) => `<section class="step"><h3>${i + 1}　${title}</h3><p>${esc(desc)}</p>${snippet(code)}<p class="thought">${esc(question)}</p></section>`).join("")}
 <details class="explain"><summary>对照完整参考实现</summary>${snippet(references[p.id])}</details>`
     : ""
 }
 <h2>本地验收</h2><p>在解压后的 ${p.id} 目录交付源码，保留 go.mod 和 accept_test.go。在支持竞态检测的 Go 环境里执行以下命令。第一条命令会逐项显示结果。看到 FAIL 时，先找第一个失败用例，看实际值和要求的差别。全部通过后执行第二条，把测试结果写进 report.json。它不会主动上传。</p>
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
      : "导入通过报告并勾选全部人工检查项，就会记为完成。");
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
    (l) =>
      !done(l) &&
      (state.quiz[l.id] || state.passed[l.id] || state.drafts[(l.id <= 4 ? "intro-p" : "p") + l.id] != null),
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
  else if (name === "setup") setup();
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
            : "导入通过报告并勾选全部人工检查项，就会记为完成。";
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
