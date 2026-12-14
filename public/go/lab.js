const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function highlight(code) {
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|`[^`]*`|'(?:\\.|[^'\\\n])*')|\b(package|import|var|const|func|map|type|interface|struct|for|range|switch|case|default|go|defer|chan|select|if|else|return|break|continue)\b|\b(\d+|false|true|nil)\b|\b(string|int|bool|error|int64|byte|rune|float64|any|[A-Za-z_]\w*(?=\())\b/g;
  let html = "",
    i = 0;
  for (const m of code.matchAll(re)) {
    const j = m.slice(1).findIndex(Boolean);
    html += esc(code.slice(i, m.index)) + '<span class="t' + j + '">' + esc(m[0]) + "</span>";
    i = m.index + m[0].length;
  }
  return html + esc(code.slice(i));
}
function snippet(code, go = true) {
  return (
    '<div class="snippet"><button class="copy">复制</button><pre><code>' +
    (go ? highlight(code) : esc(code)) +
    "</code></pre></div>"
  );
}
async function copyText(btn, s) {
  try {
    await navigator.clipboard.writeText(s);
    btn.textContent = "已复制";
  } catch {
    const el = document.createElement("textarea");
    el.value = s;
    document.body.append(el);
    el.select();
    btn.textContent = document.execCommand("copy") ? "已复制" : "请手动复制";
    el.remove();
  }
  setTimeout(() => {
    btn.textContent = btn.dataset.labcopy ? "复制完整代码" : "复制";
  }, 1400);
}
function splitMain(code) {
  const i = code.lastIndexOf("func main()");
  return [code.slice(0, i), code.slice(i)];
}
function labParts(l, practice, variant) {
  if (!practice) return [variant ? l.variant : l.example, "", ""];
  if (l.standalone) return [l.start, "", ""];
  if (l.id === 4) {
    const [head, tail] = l.start.split("/* TODO */");
    return ["/* TODO */", tail, head];
  }
  return [...splitMain(l.start), ""];
}
function editor(l, practice = false, variant = false) {
  const id = (practice ? "p" : variant ? "v" : "e") + l.id;
  const [initial, tail, head] = labParts(l, practice, variant);
  const lines = Math.max(7, Math.min(21, initial.trimEnd().split("\n").length + 1));
  return `<div class="lab" data-lab="${id}">
 <div class="labtop"><span><i></i><i></i><i></i>${head ? "练习区 · 已提供 cents" : "main.go"}</span><div><button data-reset>还原</button><button data-labcopy="1">复制完整代码</button></div></div>
 <div class="edit" style="--lines:${lines}"><pre aria-hidden="true"></pre><textarea autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" wrap="off" maxlength="35000" aria-label="${practice ? "实作" : variant ? "对照实验" : "示例"}代码"></textarea></div>
 ${tail && !head ? '<details class="driver"><summary>查看测试入口 · 运行时自动附加</summary><pre>' + highlight(tail) + "</pre></details>" : ""}
 <div class="tools"><button class="run">▶　${practice ? "运行并验收" : variant ? "运行对照实验" : id.startsWith("ew") ? "运行作业" : "运行示例"}</button><span>⌘ / Ctrl + Enter</span><button data-download>下载 main.go</button></div>
 <div class="result" role="status" hidden></div></div>`;
}
function diagnostic(s) {
  const clue = [
    [/undefined:/, "检查大小写、导入和变量的作用域。"],
    [/imported and not used|declared and not used/, "有名字没有使用，检查你的实现是否遗漏了一步。"],
    [/missing return/, "仍有分支缺少返回值，检查是否替换了 TODO。"],
    [/syntax error/, "从第一条报错给的行号开始，检查括号、逗号和引号。"],
    [/deadlock|time took too long|timeout/i, "检查发送和接收是否配对，等待的任务谁负责结束？"],
    [/panic:/, "从栈中找到自己的 main.go 或 prog.go，检查边界和空指针。"],
    [/cannot use|mismatched types/, "比较左边要求的类型与右边表达式的实际类型。"],
  ].find((x) => x[0].test(s));
  return clue ? "\n\n" + clue[1] : "";
}
function bindLab(el, l) {
  const id = el.dataset.lab,
    practice = id.startsWith("p"),
    variant = id.startsWith("v");
  const [initial, tail, head] = labParts(l, practice, variant);
  const ta = $("textarea", el),
    pre = $(".edit pre", el),
    result = $(".result", el),
    run = $(".run", el);
  const full = () => head + ta.value.trimEnd() + (head ? "" : "\n\n") + tail;
  const key = practice && l.id <= 4 ? "intro-" + id : id;
  ta.value = state.drafts[key] ?? initial.trimEnd();
  function sync() {
    pre.scrollTop = ta.scrollTop;
    pre.scrollLeft = ta.scrollLeft;
  }
  function paint() {
    pre.innerHTML = highlight(ta.value) + "\n ";
    sync();
  }
  paint();
  ta.onscroll = sync;
  const show = (msg, cls = "") => {
    result.hidden = false;
    result.className = "result " + cls;
    result.textContent = msg;
  };
  ta.oninput = () => {
    paint();
    state.drafts[key] = ta.value;
    if (practice && state.passed[l.id]) {
      delete state.passed[l.id];
      statusLesson(l);
    }
    save();
    if (run.disabled) {
      result.hidden = true;
    } else if (!result.hidden && !result.classList.contains("stale")) {
      result.className = "result stale";
      result.textContent = "上次运行的结果 · 代码已修改，请再运行一次\n" + result.textContent;
    }
  };
  ta.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run.click();
    }
    if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end");
      ta.oninput();
    }
  };
  $("[data-reset]", el).onclick = () => {
    if (ta.value !== initial.trimEnd() && !confirm("恢复初始代码？本栏的修改会被覆盖。")) return;
    ta.value = initial.trimEnd();
    ta.oninput();
  };
  $("[data-labcopy]", el).onclick = (e) => copyText(e.currentTarget, full());
  $("[data-download]", el).onclick = () => download("main.go", full());
  run.onclick = async () => {
    const body = full(),
      controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 25000);
    run.disabled = true;
    show("正在等待 Go Playground 编译并执行…");
    try {
      const res = await fetch("https://play.golang.org/compile", {
        method: "POST",
        signal: controller.signal,
        credentials: "omit",
        body: new URLSearchParams({ version: "2", body }),
      });
      if (!res.ok) throw Error(res.status);
      const r = await res.json();
      if (!Number.isInteger(r.Status) || typeof r.Errors !== "string") throw Error("response");
      if (body !== full() || !el.isConnected) return;
      const out = (r.Events || [])
        .map((e) => e.Message)
        .join("")
        .replace(/\r\n/g, "\n")
        .trimEnd();
      if (r.Errors || r.Status !== 0) {
        const msg = r.Errors || out || "退出码 " + r.Status;
        show(msg + diagnostic(msg), "fail");
        return;
      }
      if (!practice) {
        show("运行输出\n" + (out || "（没有输出）"));
        return;
      }
      const expected = l.cases.map((x) => x[1]).join("\n");
      if (out === expected) {
        state.passed[l.id] = "play";
        save();
        statusLesson(l);
        show("✓ 全部样例输出一致 · " + l.cases.length + " 组\n" + out, "ok");
      } else {
        const got = out.split("\n"),
          want = expected.split("\n");
        let i = 0;
        while (i < want.length && got[i] === want[i]) i++;
        show(
          "第 " +
            (i + 1) +
            " 行不同\n期望　" +
            (want[i] ?? "（无此行）") +
            "\n实际　" +
            (got[i] ?? "（无此行）") +
            "\n\n完整输出\n" +
            (out || "（没有输出）"),
          "fail",
        );
      }
    } catch {
      if (el.isConnected && body === full())
        show(
          "暂时无法连接官方运行环境。下载 main.go，在文件所在目录执行 go run main.go。" +
            (practice ? "核对用例后可在下方登记本地自测。" : ""),
          "fail",
        );
    } finally {
      clearTimeout(timer);
      run.disabled = false;
    }
  };
}
