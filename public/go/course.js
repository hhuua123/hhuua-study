// 每节依次为目标与讲解、示例、预期输出、推演、辨析、练习、替换代码、用例、提示。
const stages = [],
  lessons = [];
function stage(name, goal, work) {
  stages.push({ name, goal, work, items: [] });
}
function program(imports, body) {
  const deps = [...new Set(["fmt", ...imports.trim().split(" ").filter(Boolean)])];
  if (deps.length === 1) return 'package main\n\nimport "fmt"\n\n' + body + "\n";
  return (
    "package main\n\nimport (\n" +
    deps
      .sort()
      .map((s) => '    "' + s + '"')
      .join("\n") +
    "\n)\n\n" +
    body +
    "\n"
  );
}
function lesson(strings) {
  const parts = String.raw(strings).trim().split("\n::\n");
  if (parts.length !== 9) throw Error(parts[0]);
  const [intro, sample, output, walk, quiz, practice, solution, checks, hint] = parts;
  const [meta, ...text] = intro.split("\n");
  const [name, ref, goal] = meta.split("|");
  const [deps, ...source] = sample.split("\n");
  const [question, a, b, c, key, why] = quiz.split(/(?<![|])[|](?![|])/);
  const [task, libs, ...starter] = practice.split("\n");
  const cases = checks
    .split("\n")
    .map((line) => line.split("=>").map((s, i) => (i ? s.replaceAll("\\n", "\n") : s)));
  const driver =
    "func main() {\n" +
    cases
      .map(([call]) => "    " + (call.startsWith("!") ? call.slice(1) : "fmt.Println(" + call + ")"))
      .join("\n") +
    "\n}";
  const start = program(libs, starter.join("\n") + "\n\n" + driver);
  const item = {
    id: lessons.length + 1,
    stage: stages.length - 1,
    name,
    ref: ref.startsWith("@") ? "https://pkg.go.dev/" + ref.slice(1) : "https://go.dev/" + ref,
    goal,
    text,
    example: program(deps, source.join("\n")),
    output,
    walk: walk.split("\n"),
    question,
    options: [a, b, c],
    key: Number(key),
    why,
    task,
    start,
    answer: start.replace("/* TODO */", () => solution),
    cases,
    hint,
  };
  stages.at(-1).items.push(item);
  lessons.push(item);
}

stage("让程序开口", "搭好环境，读懂编译器，写一台码头出票机。", "渡轮售票机");
lesson`第一声呼叫|doc/tutorial/getting-started|让终端替港口发出第一条广播，认清程序从哪里开始执行。
第一次写代码可以直接使用下方实验台。先读一遍，猜屏幕上会出现什么，再揭开结果。网页里的示例和作答都能改。想在电脑上运行，先按下方官方步骤安装 Go，打开终端输入 go version 确认安装。课程按 Go 1.22 及以上语法编写，建议使用当前稳定版。
把程序想成一家电台。package main 表明我们要生成可执行程序；import 把工具箱带进这个文件；func 声明一段有名字的操作。启动后，系统在初始化完成时进入 main 包里没有参数和返回值的 main 函数。大括号圈出它要做的事。
fmt 是负责格式化输入输出的标准库包。点号从包里选出 Println，括号里放要传给它的数据。双引号界定字符串，屏幕上看不到引号。Println 打完自动换行。试试把第二次调用换成 Print，留意末尾换行的变化。
::

func main() {
    fmt.Println("青屿港")
    fmt.Println("灯塔亮了")
}
::
青屿港
灯塔亮了
::
先找 func main。import 只让名字可用，不会自动播报。
进入第一行调用，写出「青屿港」，光标移到下一行。
第二行接着写，遇到右大括号，main 返回，进程结束。
::
把 Println 写成 println 并保留 fmt. 会怎样？|一样能跑|编译找不到 fmt.println|只少一次换行|1|Go 区分大小写。跨包可见的名字首字母要大写，内建 println 也不是 fmt 的成员。
::
在 broadcast 的空位写两次 Println，先报港名，再报开船时间。下面的 main 已经替你呼叫 broadcast，保留它。

func broadcast() {
    /* TODO */
}
::
fmt.Println("白帆港")
    fmt.Println("09:30 开船")
::
!broadcast()=>白帆港\n09:30 开船
::
照着广播示例写两句 fmt.Println("文字")，用英文半角标点。测试行中的引号不用输出。`;
lesson`在电脑上建一个港口|doc/code|分清源码、模块和可执行文件，学会沿报错找回出错的那一行。
在一个空文件夹打开终端，运行 go mod init example.com/harbor。生成的 go.mod 记下模块路径和 Go 版本。模块是一起发布的一组包；同一目录中的普通源码一般属于同一个包。路径可以先用示例域名，不必把代码上传。
把下方完整程序存为 main.go，运行 go fmt ./... 整理格式，再用 go run . 编译并运行当前包。改字后要重新运行。go build -o harbor . 会留下可执行文件，macOS 或 Linux 用 ./harbor 启动；Windows 用 go build -o harbor.exe . 和 .\harbor.exe。
现在故意把 fmt 改成 fnt 并保存。读第一条错误里的 文件:行:列，再看 undefined 后的名字。修好后再读下一条；后续错误可能只是第一处拼错的连锁反应。Go 会拒绝未用的导入和函数内未用的局部变量。
::

func main() {
    // 这行是写给同伴的说明
    fmt.Print("H", "-")
    fmt.Println(7, "已靠岸")
}
::
H-7 已靠岸
::
注释不会出现在输出里。Print 的两个字符串直接拼接，光标停在连字符后面。
Println 在自己的两个参数之间加一个空格，在末尾换行。
在本地把两个调用交换位置再运行，比较换行究竟属于谁。
::
改了 main.go 后直接执行上次生成的 harbor 会怎样？|输出旧内容|自动重新编译|删除源码|0|可执行文件是上次构建时的快照。开发中可用 go run .，交付前再 build。
::
修理行李牌打印机。补上一行，让两个调用写在同一行，前缀和数字间没有空格。

func tag() {
    /* TODO */
    fmt.Println(42)
}
::
fmt.Print("B-")
::
!tag()=>B-42
::
Print 写完会让光标留在原地，冒号或连字符得自己写进字符串。`;
lesson`给货架上的数取名字|tour/basics/8|用变量保存会变化的库存，用常量表达不变的装箱规格。
一张库存表会被反复更新。var stock int 申请一个整数位置，没有显式初值时取零值。数字是 0，布尔是 false，字符串是空串。= 表示把右边算出的结果存回左边，和数学里的等号用途不同。
函数内部可以用 := 把声明和第一次赋值合在一起，类型由右边推断。在同一作用域再次赋值用 =。一组名字使用 := 时至少要新建一个非空白变量。内层大括号中的同名新变量会暂时遮住外层变量，调试时尤其容易看错。
const 表示编译时可以确定的值。把散落的 6 写成 perBox，规格改变时只要找到这一处。例子里的 += 等价于把原值加上新数量再写回去。请在纸上画两个格子，一个装库存，一个装箱数。
::

func main() {
    const perBox = 6
    var stock int
    boxes := 3
    stock += boxes * perBox
    stock -= 2
    fmt.Println(stock)
}
::
16
::
零值让 stock 从 0 出发。boxes 是 int，起始为 3。
乘法先算出 18，复合赋值把库存从 0 改到 18。
出库 2 个，库存剩 16。规格 perBox 始终没变。
::
同一层已写 stock := 3，再写 stock := 4 会怎样？|覆盖为 4|变成两个变量|没有新变量，编译失败|2|更新库存用 stock = 4。在内层用 := 则会引入同名新变量。
::
修复补给记录。入库 4 箱，每箱 8 瓶，再领走 5 瓶。用提供的变量更新库存。

func supplies() {
    const size = 8
    boxes := 4
    stock := 3
    /* TODO */
    fmt.Println(stock)
}
::
stock += boxes * size
    stock -= 5
::
!supplies()=>30
::
保留起始的 3。若 boxes 没有参与计算，编译器会提醒 declared and not used。`;
lesson`把一箱鱼分给三条船|tour/basics/13|分清整数除法、余数与类型转换，避免把半箱货悄悄丢掉。
每箱只能整箱搬，用整数除法算每船可得几箱，% 取余数。整数相除向零截断，因此 7/2 是 3。要算平均重量，至少在除法之前把两个整数变量都转换成同一种浮点类型。
Go 不会自动把 int 变量和 float64 变量混在一起运算。float64(total / count) 的括号决定先丢小数再转换，已经晚了。钱款优先用整数分计价，浮点数不能精确表示所有十进制小数。除数来自输入时要先处理 0。
Printf 用第一段字符串约定排版，%d 放十进制整数，%.2f 显示两位小数，%s 放字符串，\n 才是换行。格式化只影响展示，之后的计算仍然拿到原值。试试把 7 改成 8，对照整分与平均的差异。
::

func main() {
    boxes, ships := 7, 2
    mean := float64(boxes) / float64(ships)
    fmt.Printf("%d 余 %d，平均 %.2f\n", boxes/ships, boxes%ships, mean)
}
::
3 余 1，平均 3.50
::
boxes 和 ships 从两个整数字面量得到 int 类型。
先转换再除得 3.5，原变量保持原样，所以后面还能取余。
% 对应的余数是 1，%.2f 给 3.5 补上一个 0。
::
n 是值为 5 的 int，float64(n/2) 得到多少？|2.5|2|编译错误|1|先做整数运算得到 2，转换无法还原已经舍弃的小数。
::
售票机按整元和余下的分打印金额，分固定两位。cents 是每次传进来的非负整数，改动函数内部即可。

func receipt(cents int) {
    /* TODO */
}
::
fmt.Printf("%d.%02d 元\n", cents/100, cents%100)
::
!receipt(305)=>3.05 元
!receipt(0)=>0.00 元
!receipt(1270)=>12.70 元
::
%02d 把不足两位的整数在左侧补零。用 100 做除数和取余的基数。`;
lesson`布尔信号与放行条件|tour/flowcontrol/5|把自然语言里的“并且、或者、除非”翻译成可以验证的规则。
船只有同时拿到船票、天气允许时才能离港。每个条件会算出 true 或 false。== 比较是否相等，!= 表示不等，! 会将结果反转。if 后面必须是布尔表达式，不能直接把数字当真假。
&& 表示两项都成立，|| 表示至少一项成立。两者都从左向右短路求值。左侧已经决定答案时，右边根本不会运行。像 seats > 0 && passengers/seats > 1 这样先检查除数，可以避开除零，但整数截断仍可能让超载判断不准确，直接比较人数更清楚。
先把很长的表达式拆成带业务含义的变量，再画一张边界表。容量恰好坐满要用 <=，超出一人要拒绝。把条件放进函数时，参数列表相当于进港清单，return 后的值交回调用者。
::

func canSail(ticket, storm bool, n int) bool {
    return ticket && !storm && n <= 8
}

func main() {
    fmt.Println(canSail(true, false, 8))
    fmt.Println(canSail(true, true, 3))
}
::
true
false
::
第一次 ticket 为真，storm 为假，取反后为真。人数 8 正好达标。
第二次 !storm 为假，整条 && 链已经失败。
第二次甚至不会再看人数。调整参数观察短路发生的位置。
::
普通票或贵宾票都要避开风暴，哪个表达式正确？|(normal || vip) && !storm|normal || (vip && !storm)|normal && vip|0|括号把两种票合成一个条件，否则普通票可能绕过天气检查。
::
渡轮售票机的最后一道门。只有人数在 1 到 6 之间，且有预约或现场有余票时才返回 true。

func allow(n int, booked, spare bool) bool {
    /* TODO */
}
::
return n >= 1 && n <= 6 && (booked || spare)
::
allow(1,true,false)=>true
allow(6,false,true)=>true
allow(0,true,true)=>false
allow(7,false,true)=>false
allow(2,false,false)=>false
::
先写人数范围，再用一对括号合并两个票源。Go 不能写 1 <= n <= 6。`;

stage("把规则写成函数", "拆解复杂决策，写出可反复调用、能解释失败的函数。", "夜航计费器");
lesson`岔路口的优先级|tour/flowcontrol/6|用 if 提前退出，用 switch 给一组互斥规则排序。
想象救援调度台。如果风速读数是负数，后面的风险分级没有意义。先用 if 把异常挡住并 return，正常路线就能少一层缩进。if 的左大括号和条件在同一行，else 也跟在右大括号后面，Go 会在一些行尾自动补分号。
无表达式的 switch 从上往下检查布尔条件，执行第一条匹配的分支后自动结束。先写范围最大的条件会吞掉后面的特例。若只是比较同一个值，可以写 switch kind，再用 case "帆船", "快艇" 合并多个值。
::

func signal(wind int) string {
    if wind < 0 {
        return "故障"
    }
    switch {
    case wind >= 8:
        return "停航"
    case wind >= 5:
        return "减速"
    default:
        return "放行"
    }
}

func main() {
    fmt.Println(signal(-1), signal(8), signal(6))
}
::
故障 停航 减速
::
-1 在第一道门就返回，switch 没有执行。
8 同时满足两道阈值，排在前面的停航优先。
6 跳过第一条 case，被第二条接住。
::
先判断 wind >= 5 再判断 wind >= 8，风力 9 会怎样？|停航|减速|两句都执行|1|除非显式使用 fallthrough，否则匹配后不会继续执行后面的分支。
::
救援电池分级。超出 0 到 100 报「无效」，不超过 10 报「返航」，不超过 30 报「省电」，其余「巡逻」。

func battery(p int) string {
    /* TODO */
}
::
if p < 0 || p > 100 {
        return "无效"
    }
    if p <= 10 {
        return "返航"
    }
    if p <= 30 {
        return "省电"
    }
    return "巡逻"
::
battery(-1)=>无效
battery(10)=>返航
battery(30)=>省电
battery(100)=>巡逻
battery(101)=>无效
::
先排除两端非法值，再按阈值从小到大写。`;
lesson`让巡逻艇重复工作|tour/flowcontrol/1|读懂 for 的初始化、条件和更新，知道如何跳过或终止。
重复工作需要三个答案：从哪里出发，何时继续，每轮怎么前进。for i := 1; i <= 5; i++ 中，初始化只发生一次；每轮开始前检查条件；每轮结束后 i 加一。只写条件相当于其他语言的 while，空条件的 for 会一直执行到 return 或 break。
continue 跳过这一次剩余代码，仍会走更新部分；break 直接离开当前循环。设一个累加器存「到目前为止」的结果，每轮都能说清它的含义，这就是验证循环的好办法。请试着把 continue 换成 break。
::

func main() {
    sum := 0
    for pier := 1; pier <= 6; pier++ {
        if pier == 3 {
            continue
        }
        if pier == 5 {
            break
        }
        sum += pier
    }
    fmt.Println(sum)
}
::
7
::
访问码头 1 和 2，累计 3。
3 号维修，continue 后进入更新，下一轮是 4。累计变成 7。
5 号触发 break，5 和 6 都没有入账。
::
若把 sum := 0 放在循环体内，循环外还能直接打印 sum 吗？|能，最后一轮的值|能，值为零|不能，超出作用域|2|循环体是独立的代码块，跨轮数据要放在循环外。
::
每 3 海里放一个浮标，每 5 海里有礁石不能放。统计 1 到 n 海里内能放几个。

func buoys(n int) int {
    /* TODO */
}
::
count := 0
    for i := 3; i <= n; i += 3 {
        if i%5 != 0 {
            count++
        }
    }
    return count
::
buoys(0)=>0
buoys(3)=>1
buoys(15)=>4
buoys(31)=>8
::
可以直接每次前进 3，再检查当前位置是否为 5 的倍数。`;
lesson`一张订单，两个返回值|tour/basics/6|把计价抽成纯函数，让调用者区分有效的零和失败。
函数签名说明输入和输出的约定。func change(paid, price int) (int, bool) 把两个相同类型的参数并排，括号外的返回列表有两个位置。调用时按顺序接住，名字由接收方决定。
参数按值传入，给函数内的整数重新赋值不会改变外面的整数。纯函数只用给定输入算结果，不直接打印、不读时钟，测试时更容易重现。第二个返回值能区分刚好支付和余额不足；如果调用者需要知道失败原因，后面会用 error。
不需要某个结果时可以用 _ 占位，但忽略成功标记会让失败看起来像正常数据。把 if 的初始化写在分号前，还能把临时结果的作用域限制在分支里。
::

func change(paid, price int) (int, bool) {
    if paid < price {
        return 0, false
    }
    return paid - price, true
}

func main() {
    if money, ok := change(50, 50); ok {
        fmt.Println("找零", money)
    }
    fmt.Println(change(2, 5))
}
::
找零 0
0 false
::
第一笔实付正好等于价格，返回 0 和 true。
ok 决定进入分支。money 只在这组 if 内有效。
第二次调用的两个结果直接交给 Println，0 后跟着 false。
::
调用者只看找零是否为 0 会漏掉什么？|刚好支付与不足的区别|整数类型|参数顺序|0|数字无法同时表达金额和有效性，把状态单独返回。
::
把一批游客按每船 size 人分批，返回最少船数与是否有效。人数不能为负，容量必须为正，零人无需发船。

func trips(n, size int) (int, bool) {
    /* TODO */
}
::
if n < 0 || size <= 0 {
        return 0, false
    }
    count := n / size
    if n%size != 0 {
        count++
    }
    return count, true
::
trips(0,4)=>0 true
trips(8,4)=>2 true
trips(9,4)=>3 true
trips(2,0)=>0 false
trips(-1,1)=>0 false
::
先挡住非法值。整除后还有人就增派一艘。`;
lesson`让函数随身带一份记忆|tour/moretypes/25|把函数当值传递，用闭包保存每个窗口自己的状态。
假设码头开了两个检票窗，每个窗口都要独立编号。把计数器放在全局会串号；放在取号动作内部则每次都会重置。让一个工厂函数创建局部变量，再把能访问这个变量的匿名函数交出去。
func() int 表示一个不接收参数、返回整数的函数类型。next := counter(100) 得到一个动作；next() 才执行动作。闭包捕获变量本身，同一个窗口的多次调用共享变化，另一次工厂调用有独立的变量。并发调用同一闭包仍需要同步。
::

func counter(start int) func() int {
    return func() int {
        start++
        return start
    }
}

func main() {
    a, b := counter(10), counter(10)
    fmt.Println(a(), a(), b())
}
::
11 12 11
::
两次创建分别留下一个 start，都从 10 起步。
第一个 a() 把自己的 start 改成 11，第二个继续改成 12。
b 从独立的 10 开始，第一次也是 11。
::
写 c := a 后依次调用 c() 和 a()，计数会共享吗？|重新从 10 开始|共享|无法赋值|1|复制函数值仍然指向相同的闭包环境。
::
写一个夜航里程表。每次传入新增里程，返回累计值，另一个表从零独立起算。

func meter() func(int) int {
    /* TODO */
}

var a, b = meter(), meter()
::
total := 0
    return func(delta int) int {
        total += delta
        return total
    }
::
a(3)=>3
a(5)=>8
b(2)=>2
a(0)=>8
::
先在 meter 中声明累计值，再返回 func(delta int) int { ... }。`;
lesson`失败也要带回线索|blog/go1.13-errors|用 error、%w 和 errors.Is 把失败从底层带回用户界面。
终端输入是字符串，strconv.Atoi 会尝试把十进制文本转换为 int。成功时 err 为 nil，失败时应该马上处理。不要在转换失败之后继续计算，否则无效输入可能被当成免费票。
error 是能够给出错误描述的接口。底层函数返回原因，外层用 fmt.Errorf 和 %w 附加订单等上下文，又允许调用方用 errors.Is 沿错误链识别原始错误。需要提取具体类型的数据时用 errors.As。用字符串判断失败原因很脆弱，改一句文案就可能破坏逻辑。
普通坏输入通过 return 处理。panic 会沿调用栈中断正常执行，适合无法继续的内部错误。预期中的坏票不值得让整个港口停工。
::
errors strconv
func parse(s string) (int, error) {
    n, err := strconv.Atoi(s)
    if err != nil {
        return 0, fmt.Errorf("票号: %w", err)
    }
    return n, nil
}

func main() {
    _, err := parse("A3")
    fmt.Println(errors.Is(err, strconv.ErrSyntax))
    fmt.Println(parse("07"))
}
::
true
7 <nil>
::
A3 无法整体解释为十进制整数，Atoi 带回包含 ErrSyntax 的错误。
%w 增加票号这层说明。Is 仍能找到内部原因。
07 按十进制得到 7，成功时第二个位置是 nil。
::
把 %w 换成 %v 后，外层文字还在，Is 还能沿这层找到原因吗？|总能|偶尔能|不能|2|%v 只渲染文字；用 %w 才保留可解包的关系。
::
夜航计费。读入公里整数字符串，正数每公里 3 元另加 8 元，限定 1 至 1000。格式错误返回 errInput，越界返回 errRange。
errors strconv
var errInput = errors.New("格式错误")
var errRange = errors.New("里程越界")

func fare(s string) (int, error) {
    /* TODO */
}
::
n, err := strconv.Atoi(s)
    if err != nil {
        return 0, errInput
    }
    if n < 1 || n > 1000 {
        return 0, errRange
    }
    return 8 + n*3, nil
::
fare("3")=>17 <nil>
fare("0")=>0 里程越界
fare("x")=>0 格式错误
fare("1001")=>0 里程越界
fare("1000")=>3008 <nil>
::
先解析，再校验，最后才计费。所有失败分支金额返回 0。`;

stage("管理成批的数据", "看懂内存共享、中文文本与排序，生成一张可信的榜单。", "海岛人气榜");
lesson`数组和切片的窗口|tour/moretypes/8|用下标圈出一段数据，分清复制和共享。
一周七天的潮位适合 [7]int，长度是数组类型的一部分。把数组赋给另一变量会复制整组元素。[]int 则是切片，记录底层数组的位置、当前长度和可延伸容量。把切片传给函数只复制这些描述信息。
a[1:3] 取下标 1 和 2，左闭右开，长度正好是 3-1。首个下标是 0；读取 a[len(a)] 会越界并 panic。共享窗口适合原地校正，若要保留历史快照，应先复制。嵌套切片还要考虑内层共享。
::

func main() {
    a := [4]int{2, 4, 6, 8}
    backup := a
    tide := a[1:3]
    tide[0]++
    fmt.Println(a, backup)
    fmt.Println(len(tide), cap(tide))
}
::
[2 5 6 8] [2 4 6 8]
2 3
::
backup 得到四个独立的整数。tide 的起点是 a[1]。
窗口的第零格就是原数组的第二格，加一会同时可见。
长度只算 4、6 的位置，容量从起点一直数到 8。
::
a[2:2] 的长度是多少？|0|1|2|0|上下界相等，没有任何元素落入窗口。
::
返回最近两次潮位，不足两次则全部返回。空记录也不能崩溃。

func recent(xs []int) []int {
    /* TODO */
}
::
if len(xs) <= 2 {
        return xs
    }
    return xs[len(xs)-2:]
::
recent(nil)=>[]
recent([]int{4})=>[4]
recent([]int{2,8,1})=>[8 1]
::
省略冒号右侧会一直取到末尾。先排除 len(xs)-2 为负的情况。`;
lesson`扩容时谁改了我的货单|blog/slices-intro|学会 make、append、copy 和 range，避免旧数据被覆盖。
make([]int, 0, 4) 预留四个位置，但长度为零，不能直接写 xs[0]。先用 append 增加元素并接住返回值。容量充足时它会复用底层数组，容量不足时则会分配新数组并复制已有元素，具体扩到多少不应依赖。
range 在遍历切片时给出下标和元素值的副本。想改变原元素要写 xs[i]。想留下独立副本可以用 make 创建足够长的目标，再用 copy；copy 只复制两边长度中较小的数量。下面比较一份共享切片和一份副本。
::

func main() {
    a := []int{2, 4, 6}
    b := a[:1]
    c := make([]int, len(a))
    copy(c, a)
    b = append(b, 9)
    fmt.Println(a, b, c)
}
::
[2 9 6] [2 9] [2 4 6]
::
b 长 1 容量 3，仍可沿原数组向右延伸。
c 已经复制了三个整数，后面的修改不会穿过来。
追加 9 写进 b 的第二格，也就是 a 原来存 4 的位置。
::
想让 b 的下次追加一定换数组，如何限制它？|b = a[:1]|b = a[:1:1]|b = a[:]|1|第三个下标限制容量。这里长度和容量都是 1，追加一个就放不下了。
::
过滤损坏的航标读数，仅保留正数并保持顺序，不改变原始切片。

var raw = []int{-1, 4, 0, 2}

func clean(xs []int) []int {
    /* TODO */
}
::
out := make([]int, 0, len(xs))
    for _, x := range xs {
        if x > 0 {
            out = append(out, x)
        }
    }
    return out
::
clean(raw)=>[4 2]
raw=>[-1 4 0 2]
clean(nil)=>[]
clean([]int{3,3})=>[3 3]
::
用 for _, x := range xs 跳过下标。只向新切片追加。`;
lesson`中文站牌占几格|blog/strings|在字节、码点与可见字符之间选择合适的计数方式。
string 是不可变的字节序列，可以存放任意字节。Go 源文件里的中文通常用 UTF-8 编码。len(s) 数字节，s[i] 取一个 byte。按字节硬切，可能切进汉字中间，得到无效文本。
range 按 UTF-8 解码，交出起始字节下标和 rune，也就是一个 Unicode 码点。用 []rune(s) 方便按码点切，但要额外内存。组合重音和家庭表情可能包含多个码点，码点数并不等于屏幕列宽。只需计数时可以用 utf8.RuneCountInString。
::
unicode/utf8
func main() {
    s := "A海B"
    fmt.Println(len(s), utf8.RuneCountInString(s))
    for i, r := range s {
        fmt.Printf("%d %c\n", i, r)
    }
}
::
5 3
0 A
1 海
4 B
::
A 占一个字节，海占三个，B 再占一个。
海从字节 1 开始，所以 B 的起点跳到 4。
%c 把数字码点按字符打印。改用 %U 可以观察码点编号。
::
用 s[:2] 截取「A海B」能得到「A海」吗？|能|必定越界|不能，会截断汉字|2|2 是字节边界，海在第 1 到 3 字节。要取前两个码点先转 []rune。
::
港口短名最多显示两个码点，超出时在两个码点后追加一个 …。输入是合法 UTF-8。

func short(s string) string {
    /* TODO */
}
::
r := []rune(s)
    if len(r) <= 2 {
        return s
    }
    return string(r[:2]) + "…"
::
short("小海星")=>小海…
short("Go")=>Go
short("A岛7")=>A岛…
short("船")=>船
::
切完的 []rune 要用 string(...) 转回文本。`;
lesson`一本自动计数的名册|tour/moretypes/22|用 map 统计、去重，分辨缺失和合法零值。
按船名查班次数量时，切片要逐个寻找，map[string]int 可以直接按键查找。键需要可比较，切片不能直接当键。用 make 或字面量初始化后再写；nil map 可以读，写入会 panic。
读不到键会返回值类型的零值，这让 counts[name]++ 从第一次出现起就能工作。若「已登记但没有班次」与「未登记」不同，用 n, ok := counts[name] 同时拿到存在标记。delete 可以安全删除不存在的键。
::
strings
func main() {
    counts := map[string]int{"C": 0}
    for _, id := range strings.Fields("A B   A") {
        counts[id]++
    }
    fmt.Println(counts["A"])
    n, ok := counts["C"]
    fmt.Println(n, ok)
    n, ok = counts["D"]
    fmt.Println(n, ok)
}
::
2
0 true
0 false
::
Fields 按连续空白切分，产生 A、B、A 三个词。
A 从缺失到 1 再到 2。C 有明确记录，读到 0 和 true。
D 从未写入。单看数值也为 0，第二个结果才说明缺失。
::
var seen map[string]bool 后直接 seen["A"] = true 会怎样？|自动初始化|运行时 panic|编译报错|1|nil map 未准备好接收写入。先 make(map[string]bool)。
::
统计不同访客数。空白分隔、忽略英文字母大小写，多次刷票只算一次。
strings
func guests(line string) int {
    /* TODO */
}
::
seen := map[string]bool{}
    for _, s := range strings.Fields(line) {
        seen[strings.ToLower(s)] = true
    }
    return len(seen)
::
guests("Go GO 岛 岛")=>2
guests("  a   B c ")=>3
guests("")=>0
::
键用 strings.ToLower(s)，最后用 len 统计键数。`;
lesson`让排行榜每次都一样|@slices#SortFunc|给排序写出明确的平局规则，让导出的榜单可以复核。
map 遍历顺序没有保证，即使数据不变，两次导出也可能不同。先收集所有名字，再给名字排序。slices.Sort 原地按自然顺序排列，slices.SortFunc 接受一个比较函数，可以读取外层的票数表。
比较函数返回负数表示前者排在后者之前，零表示并列，正数表示排后。cmp.Compare(a,b) 给出升序结果，交换参数得到降序，还能避免直接相减导致的溢出。分数一样就按名字升序，才有唯一的结果；字符串默认按字节比较，并不按拼音。
::
slices cmp
func main() {
    votes := map[string]int{"B": 4, "C": 6, "A": 4}
    var names []string
    for k := range votes {
        names = append(names, k)
    }
    slices.SortFunc(names, func(a, b string) int {
        if votes[a] != votes[b] {
            return cmp.Compare(votes[b], votes[a])
        }
        return cmp.Compare(a, b)
    })
    fmt.Println(names)
}
::
[C A B]
::
收集名字时可能是任意顺序，不能直接打印。
比较 C 和 A 时，比较的是 4 和 6。结果为负，C 先出。
A 和 B 同为 4 票，第二条规则把 A 放在前面。
::
对来自 map 的名字仅按分数做稳定排序，平分时能保证每次相同吗？|不能|能|只要分数非负就能|0|稳定排序只保留原有顺序，而原有顺序本身就不确定。
::
制作海岛人气榜。输入为空白分隔且区分大小写的岛名，返回投票最多的岛；平局取字节序较小者，无票返回 -。
strings
func winner(line string) string {
    /* TODO */
}
::
votes := map[string]int{}
    for _, name := range strings.Fields(line) {
        votes[name]++
    }
    best, n := "-", 0
    for name, v := range votes {
        if v > n || (v == n && name < best) {
            best, n = name, v
        }
    }
    return best
::
winner("B A B C")=>B
winner("Z A A Z")=>A
winner("")=>-
winner("c b a")=>a
::
只取冠军无需排序。用两个变量记住当前冠军和票数，写出替换冠军的两个条件。`;

stage("为业务建模", "把散落的数据和动作组织成可替换、可复用的组件。", "租船柜台");
lesson`给一艘船建档|tour/moretypes/2|把属于同一事物的数据放在一起，让字段名说明单位和含义。
两张平行的名字表和容量表很容易在排序后错位。用 struct 定义一条完整记录，再用 []Boat 保存多条。type 引入新类型，字面量中的字段名让调用者看懂数字，不写的字段使用零值。
结构体赋值复制字段。如果字段本身是切片或 map，复制后的字段可能继续共享底层数据。首字母大写的字段可以被别的包访问，后面用 encoding/json 时这条规则也适用。range 取出的结构体是副本，修改时要定位原切片里的元素。
::

type Boat struct {
    Name  string
    Seats int
}

func main() {
    fleet := []Boat{{Name: "蓝鲸", Seats: 6}, {Name: "飞鱼"}}
    copyBoat := fleet[0]
    copyBoat.Seats--
    fmt.Println(fleet[0].Seats, copyBoat.Seats, fleet[1].Seats)
}
::
6 5 0
::
第一条记录填了两个字段，第二条的容量使用零值。
整数随结构体复制，减一只作用于 copyBoat。
原始记录仍为 6，副本为 5，飞鱼为 0。
::
for _, b := range fleet 里执行 b.Seats++ 会更新原记录吗？|会|只更新第一条|不会|2|这里的 b 是值副本。用 for i := range fleet 再修改 fleet[i]。
::
给乘客找第一艘空位足够的船，输入人数为正，找不到返回「候补」。

type Boat struct {
    Name string
    Free int
}

func match(fleet []Boat, n int) string {
    /* TODO */
}

var boats = []Boat{{"A", 2}, {"B", 5}, {"C", 4}}
::
for _, b := range fleet {
        if b.Free >= n {
            return b.Name
        }
    }
    return "候补"
::
match(boats,2)=>A
match(boats,4)=>B
match(boats,6)=>候补
match(nil,1)=>候补
::
遍历时第一次满足就 return；所有船都不行才候补。`;
lesson`把修改带回柜台|tour/moretypes/1|通过指针明确谁能改动原记录，同时处理不存在的对象。
调用 reserve(b) 时复制的是 b 的值。若需要多个动作修改同一记录，可以传 &b，也就是指向 b 的地址。参数类型 *Boat 表示它指向 Boat，用 *p 取得所指的值。对结构体指针，p.Free 是 (*p).Free 的简写。
复制指针不会复制整条船，因此两个指针可能观察到同一次修改。零值 nil 表示没有目标，解引用前要确认契约。把检查写在修改之前，失败时就不会留下半次扣减。指针只解决找到谁的问题，多个协程同时写还需要同步。
::

type Boat struct{ Free int }

func take(p *Boat) bool {
    if p == nil || p.Free == 0 {
        return false
    }
    p.Free--
    return true
}

func main() {
    b := Boat{Free: 1}
    ok := take(&b)
    fmt.Println(ok, b.Free)
    fmt.Println(take(&b), take(nil))
}
::
true 0
false false
::
&b 把同一条记录交给 take。第一次把 1 改成 0。
再次看到 0 立即返回 false。
对于 nil，左侧已为真，右侧访问字段的操作不会执行。
::
p = nil 会把调用者的 Boat 清空吗？|不会，只改了本地指针|会清空|会释放所有引用|0|指针参数也按值传递。要改目标需通过指针访问目标。
::
实现充值，拒绝空钱包、非正金额和超过 100 的余额。初始余额在 0 到 100，失败后保持原值。

type Wallet struct{ Balance int }

var w = Wallet{90}

func add(p *Wallet, n int) bool {
    /* TODO */
}
::
if p == nil || n <= 0 || n > 100-p.Balance {
        return false
    }
    p.Balance += n
    return true
::
add(&w,10)=>true
add(&w,1)=>false
add(nil,1)=>false
add(&w,-1)=>false
w.Balance=>100
::
比较 n 和剩余空间，避免先加再判断造成整数溢出。`;
lesson`把动作交给类型|tour/methods/4|用方法保护业务规则，分清值接收者、指针接收者和嵌入。
func (b *Boat) Book(n int) bool 在函数名前写了接收者。读作「这艘船订 n 个位置」。把容量检查和扣减放进同一个动作，调用者就不需要反复记忆那些约束。小型只读值可以用值接收者，会改变自身状态的用指针接收者。
对可取地址的变量 b，调用 b.Book 时会按需自动取地址。结构体里直接嵌入另一个类型，会提升它的方法，让外层也能调用。嵌入仍是组合，内部方法看到的是内部接收者。名字冲突时写出完整字段路径。
::

type Counter struct{ N int }

func (c *Counter) Click() { c.N++ }

type Gate struct {
    Counter
    Name string
}

func main() {
    g := Gate{Name: "西门"}
    g.Click()
    g.Counter.Click()
    fmt.Println(g.Name, g.N)
}
::
西门 2
::
Gate 的零值 Counter 已经可用，N 从 0 起步。
第一次通过提升的方法访问，编译器会为可寻址的字段取地址。
第二次明确写出同一个字段，两次都改变同一个计数器。
::
把 Click 改成值接收者，最终的 g.N 是多少？|2|0|1|1|每次都改变临时副本，g 里的整数不变。
::
写出租船柜台的 Book 方法。只有正数且余位足够才扣减，失败后余位不变。

type Boat struct{ Free int }

var b = Boat{5}

func (b *Boat) Book(n int) bool {
    /* TODO */
}
::
if n <= 0 || n > b.Free {
        return false
    }
    b.Free -= n
    return true
::
b.Book(3)=>true
b.Book(0)=>false
b.Book(3)=>false
b.Free=>2
b.Book(2)=>true
b.Free=>0
::
b 是指针接收者，用 b.Free 直接读写。`;
lesson`柜台只需要一份能力|tour/methods/10|让不同实现满足同一个小接口，隔开变化和稳定的部分。
柜台只想问「这一趟多少钱」。在使用方定义一个只有 Price 方法的接口，普通船与快艇各自给出价格，柜台无需知道船的具体字段。只要方法签名匹配，就隐式实现接口，不用写 implements。
接口值可以看作动态类型和值的组合。只有两者都空时接口才等于 nil；装入一个有类型的空指针仍然有动态类型。如果方法只定义在指针上，传接口时通常要传 &b，编译器不会像直接调方法那样替你把值变成指针。
需要识别某个扩展能力时用 x, ok := v.(SomeInterface)，失败时看 ok；对许多类型分别处理时用 type switch。先考虑是否可以把差异收回到方法里。
::

type Pricer interface{ Price() int }
type Ferry int

func (f Ferry) Price() int { return int(f) }

type Pass struct{}

func (Pass) Price() int        { return 0 }
func cost(p Pricer, n int) int { return p.Price() * n }

func main() {
    fmt.Println(cost(Ferry(6), 3), cost(Pass{}, 3))
}
::
18 0
::
Ferry 是以 int 为底层类型的新类型，方法返回它的数值。
Pass 没有字段，也能提供同样的方法签名。
cost 面对的都是 Pricer，运行时分别选出实现，算出 18 和 0。
::
只有 (*Boat).Price 时，哪种类型满足 Pricer？|只有 Boat|两者都满足|只有 *Boat|2|接口匹配看方法集。指针接收者的方法不属于 Boat 值的方法集。
::
给会员卡补齐 Price 方法，每张票减 3 元，最低为 0。下方结算函数只能看见 Pricer。

type Pricer interface{ Price() int }
type Member int

func total(p Pricer) int { return p.Price() * 2 }

/* TODO */
::
func (m Member) Price() int {
    if m < 3 {
        return 0
    }
    return int(m) - 3
}
::
total(Member(8))=>10
total(Member(2))=>0
total(Member(3))=>0
::
定义值接收者方法，返回类型要严格为 int。`;
lesson`一份算法，多种货物|doc/tutorial/generics|用类型参数复用算法，也知道什么时候只需接口。
两个去重函数唯一差异是一个收船名，另一个收订单号。这时可以用 [T comparable] 给元素类型起一个临时名字 T，要求它能使用相等比较，因而能当 map 的键。调用者传入 []int 时通常能推断 T 为 int。
any 对可接受类型不设额外限制，所以不能随意比较或相加。需要支持特定运算时，可以写 interface{ ~int | ~int64 }，波浪号把底层类型相同的自定义类型也纳入。若只依赖对象的某个动作，普通接口通常更清楚。
::

func contains[T comparable](xs []T, target T) bool {
    for _, x := range xs {
        if x == target {
            return true
        }
    }
    return false
}

func main() {
    fmt.Println(contains([]int{1, 3}, 3))
    fmt.Println(contains([]string{"A"}, "B"))
}
::
true
false
::
第一次推断 T 为 int，比较 1 和 3，再比较 3 和 3。
第二次推断 T 为 string，同一个循环改为比较文本。
两个调用都返回 bool，不需要在运行时猜元素类型。
::
把约束换成 any，函数体里的 x == target 会怎样？|编译失败|全部为真|自动转文本|0|any 也允许切片等不可比较的类型，函数体必须对约束允许的类型成立。
::
实现按首次出现顺序去重的函数，同一份代码要能处理整数票号和字符串船名。

func unique[T comparable](xs []T) []T {
    /* TODO */
}
::
seen := make(map[T]bool)
    var out []T
    for _, x := range xs {
        if !seen[x] {
            out = append(out, x)
            seen[x] = true
        }
    }
    return out
::
unique([]int{3,1,3,2})=>[3 1 2]
unique([]string{"船","船","港"})=>[船 港]
unique([]int{})=>[]
::
按原切片顺序遍历，map[T]bool 只负责记忆，不能从 map 遍历生成结果。`;

stage("让数据进出程序", "把终端、文件和网络看成流，把外部格式变成可靠的业务输入。", "账单清洗器");
lesson`一条能换水源的管道|@io#Reader|用 io.Reader 和 io.Writer 把来源、处理过程和目的地拆开。
如果统计函数只接受文件路径，写测试就得真的造文件。让它接受 io.Reader，就能把 strings.NewReader、文件、网络响应体当成同一种来源。io.Writer 是另一端，能接收字节；bytes.Buffer 是方便检查结果的内存目的地。
Read(p) 返回读到的字节数和错误，一次读取不能保证装满整个 p。即使 err 非空也应该先处理 n > 0 的数据。io.EOF 表示到达末尾，io.Copy 会代你循环，把正常结束转成 nil，并返回复制的字节数。外部数据要限制大小，别无条件全部读进内存。
::
io strings bytes
func main() {
    src := strings.NewReader("Go海")
    var dst bytes.Buffer
    n, err := io.Copy(&dst, src)
    fmt.Println(n, err, dst.String())
}
::
5 <nil> Go海
::
Reader 先提供文本的 UTF-8 字节。Buffer 的零值是空的。
Copy 把字节不断写入 &dst。Go 两个字节，海三个字节。
水源用尽后 Copy 正常返回，String 让我们检查缓冲区的内容。
::
Read 返回 n=3 和 io.EOF 时应该先做什么？|直接退出|处理 p[:3]|处理整个 p|1|最后一批有效数据和结束信号可以在同一次返回。
::
写一个仅取前 n 个字节的试听功能。输入是 ASCII，n 非负，来源可能比 n 短。把结果写入 out，返回复制数量和错误。
io strings bytes
var out bytes.Buffer

func preview(s string, n int64) (int64, error) {
    out.Reset()
    /* TODO */
}
::
return io.Copy(&out, io.LimitReader(strings.NewReader(s), n))
::
preview("radio",3)=>3 <nil>
out.String()=>rad
preview("hi",5)=>2 <nil>
out.String()=>hi
preview("x",0)=>0 <nil>
::
io.LimitReader(r,n) 会包装一个提前结束的 Reader。`;
lesson`文件打开后，谁来关门|@os#Open|掌握 defer 的顺序、文件生命周期和逐行扫描。
小型配置文件可用 os.ReadFile(path) 直接得到 []byte 和错误。处理可能很大的日志，先 f, err := os.Open(path)，检查成功后立即 defer f.Close()。defer 会在当前函数返回时按登记的逆序执行，参数在登记时就求值。大量文件放进循环时，把每个文件的处理抽成小函数，避免积攒句柄。
bufio.Scanner 默认逐行读取，Text 不带换行。Scan 返回 false 可能是文件结束，也可能是读失败或单行太长，要检查 Err。已知大行可在扫描前用 Buffer 设置上限。写文件时，检查写入、缓冲区 Flush 和 Close 错误，避免把磁盘写满当成成功。
::
bufio strings
func report() {
    defer fmt.Println("关门")
    s := bufio.NewScanner(strings.NewReader("鱼\n\n虾\n"))
    for s.Scan() {
        if s.Text() != "" {
            fmt.Println(s.Text())
        }
    }
    fmt.Println(s.Err())
}

func main() { report() }
::
鱼
虾
<nil>
关门
::
登记关门动作后先继续执行。字符串在这里模拟一个已打开的文件。
Scanner 依次交出鱼、空行和虾。条件略过空行。
正常结束，Err 为 nil。report 返回之前才打印关门。
::
在 main 的循环里连续 defer 关闭一万个文件，何时开始执行这些关闭？|每次迭代末尾|下一次打开前|main 返回时|2|defer 跟随函数调用的生命周期。把单个文件的处理拆到独立函数中。
::
数出日志中有效行的数量。略过纯空白行和去除首尾空格后以 # 开头的注释。返回计数和扫描错误。
bufio strings
func records(data string) (int, error) {
    /* TODO */
}
::
s := bufio.NewScanner(strings.NewReader(data))
    n := 0
    for s.Scan() {
        t := strings.TrimSpace(s.Text())
        if t != "" && !strings.HasPrefix(t, "#") {
            n++
        }
    }
    return n, s.Err()
::
records(" A\n # 注释\n\nB")=>2 <nil>
records("  \n#1")=>0 <nil>
records("x#y")=>1 <nil>
::
搭好 Scan 循环，用 strings.TrimSpace 和 strings.HasPrefix 组合条件。`;
lesson`逗号不是一道可靠的墙|@encoding/csv|正确处理引号、逗号、表头和坏行，决定何时拒绝一份文件。
「月湾, 西店」本身就含逗号，简单 Split 会把一列误认成两列。CSV 还允许引号内换行，必须用 csv.Reader 按逻辑记录读取。默认用首行确定列数，可以显式设置 FieldsPerRecord。Read 读到 io.EOF 才算正常结束。
先判断解析错误，再访问字段下标，最后校验业务含义。格式正确的一行也可能带负金额。批量导入时提前决定遇错是整批作废还是跳过并报告；财务合计宁可明确失败也别悄悄漏行。导出用 csv.Writer，写完 Flush 并检查 Error。
::
encoding/csv strings
func main() {
    r := csv.NewReader(strings.NewReader("\"海,岛\",8\n船,3\n"))
    rows, err := r.ReadAll()
    if err != nil {
        fmt.Println(err)
        return
    }
    fmt.Println(len(rows), len(rows[0]))
    fmt.Println(rows[0][0])
}
::
2 2
海,岛
::
样例很小，ReadAll 可以一次接收全部记录。大文件换成逐条 Read。
第一行引号包围的逗号属于字段内容，解析后仍只有两列。
字段外围引号被去掉，真正的数据是三个码点。
::
第二行少一列时如何避免下标越界？|先检查读取错误和列数|直接读取第二列|忽略 err|0|解析器可能同时返回部分记录和错误。先确定字段结构才安全。
::
清点两列的无表头货单，第二列为 0 到 999 的整数。小文件，遇到任何坏行返回 0 和 false，空文件有效。
encoding/csv strings strconv
func cargo(data string) (int, bool) {
    /* TODO */
}
::
r := csv.NewReader(strings.NewReader(data))
    r.FieldsPerRecord = 2
    rows, err := r.ReadAll()
    if err != nil {
        return 0, false
    }
    sum := 0
    for _, row := range rows {
        n, err := strconv.Atoi(row[1])
        if err != nil || n < 0 || n > 999 {
            return 0, false
        }
        sum += n
    }
    return sum, true
::
cargo("\"a,b\",4\nc,2")=>6 true
cargo("a,1\nb")=>0 false
cargo("x,-1")=>0 false
cargo("x,?")=>0 false
cargo("")=>0 true
::
在 ReadAll 前设置 r.FieldsPerRecord = 2。strconv.Atoi 负责把字段变成 int。`;
lesson`把航班封进 JSON|@encoding/json|从线上的字段约定设计结构体，处理缺失、未知字段和多余输入。
json.Marshal 把值编码成 []byte，json.Unmarshal 需要可写的指针来接收数据。结构体字段要导出；字段后面反引号里的 json 标签规定对外名字。omitempty 会省略某些空值，若零也是业务数据，就要慎用。示例使用等价的双引号转义标签。
面对请求体可用 json.NewDecoder(r) 流式读取。默认忽略未知字段，需要严格契约时启用 DisallowUnknownFields。一次 Decode 只取一个值，再解一次并期待 io.EOF 才能拒绝尾随对象。缺失的数字和显式 0 可以用 *int 区分，JSON null 和缺失在新对象的指针上都会是 nil。
::
encoding/json
type Flight struct {
    ID   int    "json:\"id\""
    Note string "json:\"note,omitempty\""
}

func main() {
    var f Flight
    err := json.Unmarshal([]byte("{\"id\":7,\"extra\":1}"), &f)
    if err != nil {
        fmt.Println(err)
        return
    }
    data, err := json.Marshal(f)
    fmt.Println(string(data), err)
}
::
{"id":7} <nil>
::
id 写进 ID。默认策略让 extra 被忽略。
Note 保持空字符串，重新编码时 omitempty 省去了它。
Marshal 返回字节，转换成字符串后看到实际的 JSON。
::
只执行一次 Decode，后面又跟一个合法对象会怎样？|必然报错|第一个可能成功|两个自动合并|1|Decoder 可以连续读多个值。只允许一个对象时要验证末尾。
::
严格读取预约人数。只能有一个对象，拒绝未知字段、缺失和 null，允许 0 到 6。
encoding/json strings io
type Request struct {
    N *int "json:\"n\""
}

func count(s string) (int, bool) {
    /* TODO */
}
::
d := json.NewDecoder(strings.NewReader(s))
    d.DisallowUnknownFields()
    var r Request
    if d.Decode(&r) != nil || d.Decode(new(any)) != io.EOF {
        return 0, false
    }
    if r.N == nil || *r.N < 0 || *r.N > 6 {
        return 0, false
    }
    return *r.N, true
::
count("{\"n\":0}")=>0 true
count("{}")=>0 false
count("{\"n\":2,\"x\":1}")=>0 false
count("{\"n\":2} {}")=>0 false
count("{\"n\":6}")=>6 true
count("{\"n\":null}")=>0 false
::
用 d.Decode(new(any)) 检查第二次读取。解引用前先测试指针非空。`;
lesson`让别人也会用你的命令|@flag#FlagSet|把选项、位置参数、标准输出、错误输出分开，便于脚本组合。
终端执行 harbor -n 2 east 时，os.Args[0] 是程序名，其余是用户传入的词。flag.NewFlagSet 允许测试传入自选的切片。Int 注册一个选项并返回指针，Parse 才把实际数字写进去。默认解析遇到第一个位置参数就停，所以把选项写在前面。
给其他程序消费的数据写到 os.Stdout，提示与诊断写到 os.Stderr。用零退出码表示成功，非零表示失败。os.Exit 不运行待执行的 defer，建议 main 里只做 os.Exit(run(...))，让 run 返回之前完成清理。测试时替换参数和输出流，无需真的退出。
::
flag
func main() {
    f := flag.NewFlagSet("harbor", flag.ContinueOnError)
    n := f.Int("n", 1, "份数")
    if err := f.Parse([]string{"-n", "2", "east"}); err != nil {
        return
    }
    fmt.Println(*n, f.Args())
}
::
2 [east]
::
注册 n，默认指向数值 1。
Parse 消费 -n 和 2，把 2 写到指针所指的位置。
剩下 east 属于位置参数。若 east 写在最前，后面的选项也会留在 Args 中。
::
机器读取 stdout 的 JSON，调试日志应该发到哪里？|stdout 开头|JSON 后面|stderr|2|将诊断和数据分流，管道下游就能直接解析结果。
::
解析导出选项 -top，默认 3，范围 1 到 20，恰好需要一个文件名。解析失败或条件不符返回 0 和 false。
flag io
func options(args []string) (int, bool) {
    f := flag.NewFlagSet("export", flag.ContinueOnError)
    f.SetOutput(io.Discard)
    /* TODO */
}
::
n := f.Int("top", 3, "导出条数")
    if f.Parse(args) != nil || f.NArg() != 1 || *n < 1 || *n > 20 {
        return 0, false
    }
    return *n, true
::
options([]string{"a.csv"})=>3 true
options([]string{"-top=8","a.csv"})=>8 true
options([]string{"-top","0","a"})=>0 false
options([]string{"-bad"})=>0 false
options(nil)=>0 false
::
f.NArg() 返回未被选项消费的位置参数数量。短路检查 Parse 的错误。`;

stage("组装可测试的服务", "拆包、编写自动测试，建立和验证 HTTP 接口。", "失物招领站");
lesson`从单文件长成一个模块|doc/modules/layout|按依赖方向拆包，分清 go.mod、go.sum 和 internal。
在第一个模块里新建 internal/price/price.go，第一行写 package price，再写 func Total(n int) int { return n * 8 }。main.go 导入 "example.com/harbor/internal/price"，用 price.Total(3) 验证。包路径由 go.mod 中的模块路径加相对目录组成，不取决于电脑上的绝对路径。
让 main 负责接线，业务包只接收需要的参数。internal 的导入受父目录树限制，适合暂不承诺对外稳定的实现。两个包不能循环导入；下层要回调上层时，可以在下层声明小接口，让上层提供实现。下面先在同一个文件里观察依赖如何反转。
要引入外部包，先查 pkg.go.dev 的文档和版本，用 go get 包路径@版本，运行 go mod tidy 清理依赖。go.mod 声明要求，go.sum 储存下载内容的校验信息。两者都应随源码交付，不能只复制 main.go。
::

type Rate interface{ Unit() int }

func bill(r Rate, n int) int { return r.Unit() * n }

type Local struct{}

func (Local) Unit() int { return 8 }

func main() { fmt.Println(bill(Local{}, 3)) }
::
24
::
把 Rate 和 bill 看作业务包，Local 是入口提供的外部配置。
业务只向接口询价，不需要 import 入口所在的包。
拆出去时把 bill 改成 Bill 供其他包使用，main 里调用 price.Bill。
::
业务包和 main 互相 import，Go 能按文件顺序解决吗？|不能，包依赖禁止成环|会自动排序|文件名改小写即可|0|抽离数据，或在消费方定义接口，保持依赖方向单一。
::
给失物招领站注入一个可替换的仓库。找到物品就返回名称，否则返回「未登记」，不要直接依赖 map。

type Store interface{ Find(int) (string, bool) }
type Memory map[int]string

func (m Memory) Find(id int) (string, bool) { v, ok := m[id]; return v, ok }

var db = Memory{1: "伞", 2: "帽"}

func lookup(s Store, id int) string {
    /* TODO */
}
::
name, ok := s.Find(id)
    if !ok {
        return "未登记"
    }
    return name
::
lookup(db,2)=>帽
lookup(db,7)=>未登记
lookup(Memory{7:"票"},7)=>票
::
只通过 s.Find 查询，检查第二个结果。`;
lesson`让坏版本自己暴露|doc/tutorial/add-a-test|设计表驱动测试，读懂 got、want 和失败用例。
在 internal/price/price_test.go 写 package price 和 import "testing"，再写 func TestTotal(t *testing.T) { if got := Total(3); got != 24 { t.Fatalf("got %d, want 24", got) } }。运行 go test ./...。把 24 改成 25 看一次红灯，再改回去。测试文件不会随正常构建进入程序。
表驱动测试把多组输入和期望列成切片，每一行都跑同一段断言。用 t.Run(tc.name, func(t *testing.T){ ... }) 给场景命名，go test -run TestTotal -v ./... 可以只看指定测试。t.Errorf 记录失败后继续，t.Fatal 结束当前测试。先写会失败的边界例子，再修正实现。
下方用普通 main 演示断言逻辑，故意保留一个错误。尝试修复条件，然后预期没有任何失败输出。测试时不能用被测函数自己生成期望，否则两边会一起犯错。
::

func free(age int) bool { return age < 6 }
func main() {
    cases := []struct {
        age  int
        want bool
    }{{5, true}, {6, true}, {7, false}}
    for _, c := range cases {
        if got := free(c.age); got != c.want {
            fmt.Println(c.age, got, c.want)
        }
    }
}
::
6 false true
::
规则是六岁也免票。五岁返回 true，与期望相同。
六岁返回 false，与表中 true 冲突。打印输入、实际、期望。
七岁正确。把 < 改为 <= 后三行都不会再报告。
::
想发现 <= 被误写为 <，最重要的输入是什么？|远大于阈值|恰好等于阈值|随机一个负数|1|两个表达式只在等号处有差异，相邻两侧可以再确认规则方向。
::
充当测试设计师。构造且仅构造 3 个年龄用例，按升序覆盖免票上限 6 和两侧相邻值。期望按「不超过六岁免票」独立填写。

type Case struct {
    Age  int
    Want bool
}

func cases() []Case {
    /* TODO */
}
::
return []Case{{5, true}, {6, true}, {7, false}}
::
cases()=>[{5 true} {6 true} {7 false}]
::
用 []Case{{年龄, 期望}, ...}。下一步把它搬进本地的 _test.go。`;
lesson`一次请求怎样找到处理器|blog/routing-enhancements|从方法和路径读懂 HTTP，用标准库路由并在内存中发请求。
浏览器访问 /items/7 会送来方法、路径、头和可选请求体。ServeMux 负责把请求交给处理器。Go 1.22 起可以写 GET /items/{id}，用 r.PathValue("id") 取得变量；GET 模式也匹配 HEAD。路径存在而方法不支持通常返回 405，路径根本没注册返回 404。
http.ResponseWriter 负责回复，先设置 Header，再写状态码，最后写正文。直接写正文会隐式发送 200，之后想改成 404 就晚了。httptest.NewRecorder 记下状态和内容，可以验证真实路由而不用在网页里监听端口。
本地启动时把 mux 交给 http.Server 的 Handler，设置 Addr 为 127.0.0.1:8080，调用 ListenAndServe 并检查错误。每个请求都可能与另一个请求同时执行，先从只读数据起步。
::
net/http net/http/httptest
func main() {
    mux := http.NewServeMux()
    mux.HandleFunc("GET /items/{id}", func(w http.ResponseWriter, r *http.Request) {
        fmt.Fprint(w, r.PathValue("id"))
    })
    for _, method := range []string{"GET", "POST"} {
        w := httptest.NewRecorder()
        mux.ServeHTTP(w, httptest.NewRequest(method, "/items/7", nil))
        fmt.Println(w.Code)
    }
}
::
200
405
::
GET 与模式匹配，id 是字符串 7。Fprint 写入响应而非终端。
Recorder 记录隐式成功码 200。
POST 路径相同但方法不匹配，路由器直接回复 405。
::
先调用 fmt.Fprint(w,"missing") 再 WriteHeader(404)，客户端收到什么？|404|500|200|2|第一次写正文时响应头已经提交。先写状态再写正文。
::
实现招领查询。只有路径参数 id 为 7 时返回状态 200 和正文「雨伞」，其他编号只回 404。不要自行重新切路径。
net/http net/http/httptest
func item(w http.ResponseWriter, r *http.Request) {
    /* TODO */
}

func visit(path string) string {
    m := http.NewServeMux()
    m.HandleFunc("GET /items/{id}", item)
    w := httptest.NewRecorder()
    m.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
    return fmt.Sprintf("%d:%s", w.Code, w.Body.String())
}
::
if r.PathValue("id") != "7" {
        w.WriteHeader(404)
        return
    }
    fmt.Fprint(w, "雨伞")
::
visit("/items/7")=>200:雨伞
visit("/items/9")=>404:
visit("/items/07")=>404:
::
比较字符串。失败分支写完状态立刻 return，避免继续写入成功正文。`;
lesson`接收一份表单，也要会拒绝|@net/http#MaxBytesReader|用明确的状态码区分请求错误、资源冲突和内部故障。
POST 常用于创建资源。先检查请求格式与大小，再解码，最后校验业务条件。http.MaxBytesReader(w, r.Body, limit) 可以限制实际读取的字节，不能只相信 Content-Length。若要严格限制整份内容，需读到末尾并区分 *http.MaxBytesError。不要把解析器或内部存储的详细错误直接回给用户。
成功创建常回 201；格式错误回 400；资源已存在可回 409；过大回 413；不支持的媒体类型回 415。写 JSON 时先设置 Content-Type，固定返回字段，客户端才能稳定解析。下面的缩小模型只演示大小边界和状态，真正的创建接口还应验证 JSON 和业务字段。
::
net/http net/http/httptest io strings
func check(s string) int {
    w := httptest.NewRecorder()
    r := httptest.NewRequest("POST", "/", strings.NewReader(s))
    _, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 4))
    if err != nil {
        return 413
    }
    return 201
}

func main() { fmt.Println(check("abcd"), check("海岛")) }
::
201 413
::
上限是 4 字节。ReadAll 在限制之后，能够读到是否超限的证据。
四个 ASCII 字母正好放得下。
两个汉字在这里有六字节，超过限制。真实服务还要区分其他 I/O 错误。
::
客户端上传过大和名称冲突，分别用哪两个状态？|413、409|400、200|500、404|0|分别告诉调用者缩小请求和更换名称，有助于决定下一步动作。
::
实现登记接口的输入层。正文最多 32 字节，过大回 413，读取或 JSON 错误及空白 name 回 400，有有效名称回 201。本题允许额外字段。
encoding/json strings net/http net/http/httptest io errors
func register(w http.ResponseWriter, r *http.Request) {
    /* TODO */
}
func send(body string) int {
    w := httptest.NewRecorder()
    register(w, httptest.NewRequest("POST", "/", strings.NewReader(body)))
    return w.Code
}
::
b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 32))
    var big *http.MaxBytesError
    if errors.As(err, &big) {
        w.WriteHeader(413)
        return
    }
    var obj struct{ Name string }
    if err != nil || json.Unmarshal(b, &obj) != nil || strings.TrimSpace(obj.Name) == "" {
        w.WriteHeader(400)
        return
    }
    w.WriteHeader(201)
::
send("{\"name\":\"帽\"}")=>201
send("{\"name\":\" \"}")=>400
send("oops")=>400
send(strings.Repeat("x",33))=>413
::
使用 errors.As(err, &big) 判断大小错误，其中 big 的类型是 *http.MaxBytesError。`;
lesson`作为客户端去取数据|@net/http#Client.Do|写出能区分传输失败和业务失败、能回收响应体的调用方。
http.Client 可以复用连接，通常创建一次并在多个请求之间共享。设置 Timeout 限制整个请求耗时；通过 http.NewRequestWithContext 给单次操作传入取消信号。client.Do 返回的 err 描述请求执行问题，远端正常回复 404 时 err 通常仍为 nil。
拿到成功的响应对象后先 defer resp.Body.Close()，再检查 StatusCode。小响应读到末尾有助于连接复用；未知大小的响应用 io.LimitReader 限制读取，并多读一个字节来检测超限。拼接参数用 url.Values 编码，不能让名字里的 & 变成另一个参数。
下面用自己构造的响应做测试，无需真实网络。线上遇到失败先判断请求是否可安全重复，创建订单等有副作用的请求不能盲目重试。
::
net/http io strings
func label(r *http.Response) string {
    defer r.Body.Close()
    if r.StatusCode != 200 {
        return "未找到"
    }
    b, err := io.ReadAll(io.LimitReader(r.Body, 9))
    if err != nil || len(b) > 8 {
        return "不可用"
    }
    return string(b)
}

func main() {
    for _, n := range []int{200, 404} {
        r := &http.Response{StatusCode: n, Body: io.NopCloser(strings.NewReader("灯塔"))}
        fmt.Println(label(r))
    }
}
::
灯塔
未找到
::
NopCloser 给字符串来源加上 Close 方法，模拟一个响应体。
第一次状态 200，灯塔占六字节，成功取回。
第二次提前返回，defer 仍能关闭 Body。
::
Do 返回 err == nil 就说明业务成功吗？|是|还得检查状态码和响应|说明服务器没回话|1|HTTP 错误响应也是一次成功完成的传输。
::
为招领搜索生成查询参数。键固定为 q 和 page，空格、&、中文都要安全编码，按键名排序，返回不带问号的查询串。
net/url strconv
func query(q string, page int) string {
    /* TODO */
}
::
v := url.Values{}
    v.Set("q", q)
    v.Set("page", strconv.Itoa(page))
    return v.Encode()
::
query("a b&c",2)=>page=2&q=a+b%26c
query("船",1)=>page=1&q=%E8%88%B9
query("",3)=>page=3&q=
::
用 url.Values{}、Set 和 Encode，整数用 strconv.Itoa 转换。`;

stage("协调并发任务", "掌握 goroutine 的启动、通信、取消和退出，把资源消耗限制在可控范围。", "并发分拣线");
lesson`跑得快也要等人到齐|@sync#WaitGroup|理解并发和并行的差别，让主流程等待一组任务。
并发是一段时间里组织多件事，并行是同一时刻真的有多件事在执行。go f(x) 会先在当前 goroutine 求出函数和参数，再安排新的 goroutine 执行。谁先完成没有保证。main 一旦返回，进程就结束，后台任务不会自动留住它。
sync.WaitGroup 像待签收的清单。先 Add 登记任务，再启动，每个任务用 defer Done 注销，最后 Wait。把 Add 放进新任务，可能让 Wait 先看到 0。Sleep 只能猜时间，无法证明完成。下面每个任务写不同的切片元素，没有并发 append，主流程等全部完成才读取。
::
sync
func main() {
    out := make([]int, 3)
    var wg sync.WaitGroup
    for i := range out {
        wg.Add(1)
        go func(i int) {
            defer wg.Done()
            out[i] = i * i
        }(i)
    }
    wg.Wait()
    fmt.Println(out)
}
::
[0 1 4]
::
主流程给三个任务分配各自的位置，并在启动前登记。
调度器可以先完成任何一项。参数 i 明确绑定到各自的槽位。
Wait 返回后再读取三个位置，所以显示顺序与完成先后无关。
::
把 Add(1) 放进 goroutine 的第一行可靠吗？|可靠|只有单核可靠|不可靠，Wait 可能先返回|2|主流程和新任务之间没有这样的先后保证，先登记再启动。
::
小批量包裹的重量全部翻倍。每项交给一个 goroutine，结果按原顺序返回。输入很小，下一课再讨论大批量。
sync
func double(xs []int) []int {
    out := make([]int, len(xs))
    var wg sync.WaitGroup
    /* TODO */
    return out
}
::
for i, v := range xs {
        wg.Add(1)
        go func(i, v int) {
            defer wg.Done()
            out[i] = 2 * v
        }(i, v)
    }
    wg.Wait()
::
double([]int{7,1,3})=>[14 2 6]
double(nil)=>[]
double([]int{0,-1})=>[0 -2]
::
每项独占 out[i]。在返回前 Wait，局部运行时再用 go run -race main.go 复核。`;
lesson`一条有终点的传送带|tour/concurrency/4|用 channel 交接数据，弄清发送、阻塞、关闭的责任。
无缓冲通道需要发送方和接收方都就绪才能交接。缓冲通道能暂存有限个值，装满后继续发送仍会阻塞。一个 goroutine 如果先往自己的无缓冲通道发送，再准备自己接收，就会永远卡在第一步。
chan<- int 只许发送，<-chan int 只许接收。发送方确认不会再写时可以 close，接收方用 range 读完已发送的值后退出。关闭并非释放内存的必要步骤，它表达的是流的结束。重复关闭、向已关闭通道写入会 panic。读取已关闭且排空的通道会立即得到零值和 false。
::

func supply(out chan<- int) {
    defer close(out)
    for i := 1; i <= 3; i++ {
        out <- i
    }
}

func main() {
    ch := make(chan int)
    go supply(ch)
    total := 0
    for n := range ch {
        total += n
    }
    fmt.Println(total)
    n, ok := <-ch
    fmt.Println(n, ok)
}
::
6
0 false
::
供应者和消费者分开运行，第一次发送等待有人接。
交接 1、2、3 后供应者关闭通道，range 正常退出。
又接收一次立即得到 0 和 false。只读数值会把结束误当成货物 0。
::
在单个 goroutine 中对无缓冲通道先发送再接收会如何？|发送阻塞|自动缓存一条|丢弃该值|0|发送需要同时出现一个接收者，后面的接收永远走不到。
::
把正重量送到下游，依原顺序交付，完成后要让消费方的 range 能退出。

func filter(xs []int, out chan<- int) {
    /* TODO */
}

func receive(xs []int) []int {
    ch := make(chan int)
    go filter(xs, ch)
    var out []int
    for v := range ch {
        out = append(out, v)
    }
    return out
}
::
defer close(out)
    for _, n := range xs {
        if n > 0 {
            out <- n
        }
    }
::
receive([]int{-3,1,2,0})=>[1 2]
receive(nil)=>[]
receive([]int{5,5})=>[5 5]
::
函数是唯一发送者。用 defer close(out) 覆盖空输入的路径。`;
lesson`收到撤单，怎样停下来|blog/context|让等待中的 goroutine 也能看见上游取消，避免无人接收的挂起。
select 可以同时等待多次通道操作。若多个分支都能执行，会从可执行者中伪随机选一个，书写顺序不决定优先级。没有就绪操作时会阻塞，有 default 就直接执行它；在无限循环里乱用 default 会空转。
context.Context 沿调用链传递截止时间和取消信号，通常放在第一个参数。context.WithTimeout(parent, time.Second) 创建限时子任务，及时 defer cancel() 释放资源。取消只是通知，不能强制终止任意代码。耗时循环、阻塞接收和发送都要安排退出路径。
下面把数据通道设成 nil，禁用数据分支，以便稳定观察撤单。实际工作中要把同一 ctx 继续交给 HTTP 或数据库操作，才能让内部等待也停下来。
::
context
func wait(ctx context.Context, ch <-chan int) string {
    select {
    case <-ctx.Done():
        return ctx.Err().Error()
    case n := <-ch:
        return fmt.Sprint(n)
    }
}

func main() {
    ctx, cancel := context.WithCancel(context.Background())
    cancel()
    fmt.Println(wait(ctx, nil))
}
::
context canceled
::
创建子上下文。cancel 关闭它的 Done 通道。
nil 通道不能接收，在 select 中这一项不会就绪。
取消分支立即执行，Err 给出停止原因。
::
数据和取消同时就绪时，哪个一定先执行？|第一行|没有保证|取消分支|1|可执行分支之间没有固定优先级。需要更强的业务保证要单独定义提交边界。
::
实现可撤回的交接。在发送完成时返回 true，等待期间被取消返回 false。测试中的成功通道有容量，取消用例没有接收者。
context
func deliver(ctx context.Context, ch chan<- int, n int) bool {
    /* TODO */
}

var ready = make(chan int, 1)

func stopped() bool {
    ctx, cancel := context.WithCancel(context.Background())
    cancel()
    return deliver(ctx, nil, 1)
}
::
select {
    case ch <- n:
        return true
    case <-ctx.Done():
        return false
    }
::
deliver(context.Background(),ready,8)=>true
<-ready=>8
stopped()=>false
::
让发送本身成为 case，不要先发送再检查取消。`;
lesson`保护共享的最后一张票|doc/articles/race_detector|识别检查与扣减之间的竞态，选择互斥锁的保护范围。
剩一张票时，两位售票员都可能先读到 1，再各自宣布成功。即便单独读写各自加锁，分开执行的「检查」和「扣减」仍可能出现逻辑错误。把必须一起成立的动作放在同一临界区，读写共享字段都遵循同一把锁。
sync.Mutex 零值即可使用，首次使用后不能复制，通常把锁与数据放进同一结构体，用指针接收者。持锁期间避免等待网络、通道或耗时文件读写。用 go test -race ./... 检测实际执行路径上的数据竞争；通过一次检测不能证明所有路径安全。
::
sync
type Stock struct {
    mu   sync.Mutex
    left int
}

func (s *Stock) Take() bool {
    s.mu.Lock()
    defer s.mu.Unlock()
    if s.left == 0 {
        return false
    }
    s.left--
    return true
}

func main() {
    s := &Stock{left: 1}
    done := make(chan bool, 2)
    for i := 0; i < 2; i++ {
        go func() { done <- s.Take() }()
    }
    a, b := <-done, <-done
    fmt.Println(a != b)
}
::
true
::
两位售票员同时申请同一把锁，只有一位先进入。
先进入的人减掉最后一张，返回时解锁。下一位只能看到 0。
成功者身份不确定，但一定一真一假，比较结果稳定。
::
先锁住读余额，解锁后再加锁扣款，问题在哪里？|锁本身不可用|不会有任何问题|两次之间余额可能已变|2|没有数据竞争也可能卖超，检查和修改需要成为同一个不可分割的动作。
::
并发签到去重，同一个名字只允许第一次成功。保护已初始化的 map，确保同名签到只能赢一次。
sync
type Desk struct {
    mu   sync.Mutex
    seen map[string]bool
}

func (d *Desk) Admit(name string) bool {
    /* TODO */
}
func run(names ...string) int {
    d := &Desk{seen: map[string]bool{}}
    results := make(chan bool, len(names))
    for _, s := range names {
        go func(v string) { results <- d.Admit(v) }(s)
    }
    n := 0
    for range names {
        if <-results {
            n++
        }
    }
    return n
}
::
d.mu.Lock()
    defer d.mu.Unlock()
    if d.seen[name] {
        return false
    }
    d.seen[name] = true
    return true
::
run("A","A","B","A")=>2
run("X","X")=>1
run()=>0
::
Lock 和 defer Unlock 夹住整个查重与登记过程，再用 -race 验证。`;
lesson`给分拣线限定人数|blog/pipelines|用固定 worker 池承接大量任务，让完成、背压和退出都有负责人。
给十万个文件各开一个 goroutine 即使能启动，也可能耗尽文件句柄。先开固定数量的工人，从同一个 jobs 取任务。无缓冲通道在所有工人忙时让派单者等待，这种向上游传递的等待就是背压。缓冲只能吸收短暂波动，不能提升持续处理能力。
先启动工人，再派单。唯一派单者关闭 jobs，所有工人读完后退出。如果还用一个结果通道，由另一个协调者等待所有工人退出后关闭结果，消费方必须同时读取，不能先等工人结束再读满着的结果队列。下例用独占下标避免第二个通道。
::
sync
func main() {
    xs := []int{4, 1, 3, 2}
    jobs := make(chan int)
    var wg sync.WaitGroup
    for k := 0; k < 2; k++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for i := range jobs {
                xs[i] *= 10
            }
        }()
    }
    for i := range xs {
        jobs <- i
    }
    close(jobs)
    wg.Wait()
    fmt.Println(xs)
}
::
[40 10 30 20]
::
先开两名工人，jobs 只交接位置，不复制任务列表。
每个下标只发一次，慢工人不会阻止快工人领取下一单。
派完关闭入口，工人退出并注销。Wait 后才打印原顺序结果。
::
让每个 worker 都在退出时 close 同一个结果通道会怎样？|可能重复关闭而 panic|自动去重|保证按序输出|0|多个发送者应由统一协调者确认全部发送完成后再关闭。
::
给分拣线补上派单和收尾。使用至多 k 个工人，计算每件的包装费 2*n+1，保持顺序，k 小于 1 时返回空。
sync
func pack(xs []int, k int) []int {
    if k < 1 {
        return nil
    }
    out := make([]int, len(xs))
    jobs := make(chan int)
    var wg sync.WaitGroup
    /* TODO */
    return out
}
::
for i := 0; i < min(k, len(xs)); i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for j := range jobs {
                out[j] = 2*xs[j] + 1
            }
        }()
    }
    for i := range xs {
        jobs <- i
    }
    close(jobs)
    wg.Wait()
::
pack([]int{4,2,1},2)=>[9 5 3]
pack([]int{1},5)=>[3]
pack(nil,2)=>[]
pack([]int{2},0)=>[]
::
min 是内建函数。只发送下标，先 close(jobs) 再 Wait。输出正确之外，自己核查启动数量。`;

stage("让项目经得起交付", "处理持久化、事务、图像、性能与优雅退出，准备交给真实用户。", "发布演习");
lesson`断电后还能读的文件|@os#Rename|区分写成功和替换成功，给中途失败留下一份旧数据。
用 os.WriteFile 覆盖已有文件时，文件可能先被截断。中途失败就只剩半份 JSON。更稳妥的办法是在目标同目录用 os.CreateTemp 创建临时文件，写完检查错误，按需 Sync，确认 Close 成功，再 Rename 替换。失败时用 defer 清理临时文件。把临时文件放同目录是为了避免跨文件系统移动。
替换的原子性与掉电持久性不同。不同操作系统的 Rename 保证不同，严格持久性还要考虑目录同步与存储设备。并发更新同一目标还需要串行协调，不能靠改名解决丢失更新。路径来自外界时优先使用内部生成的标识，不把任意名字拼到存储根目录。
::
os path/filepath
func save(dir string) error {
    f, err := os.CreateTemp(dir, "draft-*")
    if err != nil {
        return err
    }
    defer os.Remove(f.Name())
    _, writeErr := f.WriteString("ok")
    closeErr := f.Close()
    if writeErr != nil {
        return writeErr
    }
    if closeErr != nil {
        return closeErr
    }
    return os.Rename(f.Name(), filepath.Join(dir, "state"))
}

func main() {
    dir, err := os.MkdirTemp("", "demo")
    if err != nil {
        fmt.Println(err)
        return
    }
    defer os.RemoveAll(dir)
    fmt.Println(save(dir))
    b, err := os.ReadFile(filepath.Join(dir, "state"))
    fmt.Println(string(b), err)
}
::
<nil>
ok <nil>
::
创建隔离的演示目录和一份临时文件，登记退出清理。
写入和关闭均成功才给文件正式名字。旧临时路径已不存在。
重新从正式路径读取内容。示例检查可见性，未模拟掉电。
::
两名写者都根据旧库存 8 生成库存 7，再先后替换文件，最终会怎样？|自动变成 6|可能丢一次扣减|系统必定报冲突|1|改名不能保护从读取到计算再到写入的整段操作。
::
为归档目录验证内部编号。只接受 1 到 8 个 ASCII 小写字母或数字，再拼上 .json。非法输入统一返回 -。

func archive(id string) string {
    /* TODO */
}
::
if len(id) < 1 || len(id) > 8 {
        return "-"
    }
    for _, r := range id {
        if !(r >= 'a' && r <= 'z' || r >= '0' && r <= '9') {
            return "-"
        }
    }
    return id + ".json"
::
archive("sea17")=>sea17.json
archive("../a")=>-
archive("")=>-
archive("海")=>-
archive("123456789")=>-
archive("a/b")=>-
::
按允许集合逐个检查。这里不接收目录，路径清洗无法代替编号校验。`;
lesson`同一笔业务一起成功|doc/database/execute-transactions|理解连接池、参数化查询和事务边界，读懂数据库版本的兑换流程。
database/sql 提供统一接口，真正连接还需要对应数据库的驱动。sql.Open 返回可复用的 *sql.DB 连接池句柄，通常用 PingContext 验证连接。查询单行时用 QueryRowContext(...).Scan(&n)，区分 sql.ErrNoRows 和系统错误。多行查询要关闭 rows 并检查 rows.Err()。
将扣票与增加积分放进同一事务。用 db.BeginTx(ctx,nil) 开始，成功后 defer tx.Rollback() 兜底。所有中间语句都通过 tx 执行，不能混用 db。用占位符传值，具体语法随驱动而异。检查受影响行数恰好为一，再执行下一条语句；只有 Commit 返回 nil 才能报告成功。
下面用内存副本模拟「中途失败不提交」，便于看清事务边界。真实数据库还涉及并发隔离：把余额充足写进 UPDATE 的 WHERE 条件，不能仅靠一次早期读取。项目中换驱动时，需用真实测试库验证约束、并发更新和回滚。
::

type Account struct{ Tickets, Points int }

func redeem(a *Account, fail bool) bool {
    draft := *a
    if draft.Tickets < 1 {
        return false
    }
    draft.Tickets--
    if fail {
        return false
    }
    draft.Points += 10
    *a = draft
    return true
}

func main() {
    a := Account{2, 0}
    ok := redeem(&a, true)
    fmt.Println(ok, a)
    ok = redeem(&a, false)
    fmt.Println(ok, a)
}
::
false {2 0}
true {1 10}
::
第一次在扣票后失败，只改变了 draft，原记录未动。
第二次两步都完成，最后才把草稿写回。
这里用的是只有整数的值副本，不具备数据库的隔离或持久化保证。
::
事务中途改用 db.ExecContext 写积分，回滚 tx 能保证撤销该写入吗？|能|只在本机能|不能|2|db 可能使用池中另一连接，这次调用不属于原事务。
::
审查一次条件扣款。根据 database/sql 的 Result 判断是否恰好影响一行，遇到驱动错误也拒绝。调用者随后才可继续事务。
database/sql database/sql/driver errors
func applied(r sql.Result, err error) bool {
    /* TODO */
}
::
if err != nil || r == nil {
        return false
    }
    n, e := r.RowsAffected()
    return e == nil && n == 1
::
applied(driver.RowsAffected(1),nil)=>true
applied(driver.RowsAffected(0),nil)=>false
applied(driver.RowsAffected(2),nil)=>false
applied(nil,errors.New("db"))=>false
applied(driver.ResultNoRows,nil)=>false
::
RowsAffected() 返回 (int64,error)。执行成功和行数可用是两层不同的结果。`;
lesson`处理第一张真实图片|@image#DecodeConfig|理解像素坐标、解码开销和编解码器，写一个图像检查工具。
文件大小不代表展开后的像素数量。一张 4000×3000 的图片仅按每像素 4 字节就需要约 48 MB。处理外部图片要同时限制压缩字节和像素尺寸。image.DecodeConfig 可先读取头部尺寸，验证通过再解码；Reader 已经向前移动，需要重新打开或用原始字节重新建 Reader。头部有效不保证完整图像有效。
image.Image 通过 Bounds 和 At 抽象不同的像素布局。矩形最小坐标包含在内，最大坐标不包含，左上角也可能不是零。用 Dx、Dy 取宽高。格式包在初始化时注册解码器；仅需注册而不直接调用时可用空白导入。例子构造一张透明图片，再把它编码回内存。
::
image image/color image/png bytes
func main() {
    img := image.NewRGBA(image.Rect(2, 3, 6, 5))
    img.Set(2, 3, color.White)
    var buf bytes.Buffer
    if err := png.Encode(&buf, img); err != nil {
        fmt.Println(err)
        return
    }
    cfg, kind, err := image.DecodeConfig(&buf)
    fmt.Println(kind, cfg.Width, cfg.Height, err)
}
::
png 4 2 <nil>
::
X 取 2、3、4、5 四列，Y 只取 3 和 4 两行。
Set 把左上角涂白，png.Encode 向 Buffer 写入完整的 PNG。
DecodeConfig 读取格式与宽高，不用遍历所有像素。
::
DecodeConfig 用完同一个 Reader 后直接再 Decode，问题在哪里？|读位置已经变化|文件必定变大|色彩一定失真|0|第二次读取需要重新从文件头开始。
::
估算一块像素缓冲区。宽高各限 1 到 8192，按每像素 4 字节返回字节数；越界返回 0。先校验再乘。

func budget(w, h int) int {
    /* TODO */
}
::
if w < 1 || h < 1 || w > 8192 || h > 8192 {
        return 0
    }
    return w * h * 4
::
budget(4000,3000)=>48000000
budget(8192,8192)=>268435456
budget(0,7)=>0
budget(9000,1)=>0
::
这个数只计像素数组。真实进程还要留出解码缓冲和其他任务的空间。`;
lesson`让工具替你找反例|doc/tutorial/fuzz|区分模糊测试、基准测试和性能剖析，先证明变化值得做。
固定测试检查已知案例，模糊测试则从种子继续变异。适合验证「任何输入都不 panic」「编码再解码能还原」等性质。在 _test.go 写 func FuzzEcho(f *testing.F) { f.Add("海"); f.Fuzz(func(t *testing.T, s string){ if string([]byte(s)) != s { t.Fatal("变了") } }) }，在对应包运行 go test -fuzz=FuzzEcho -fuzztime=10s。找到的失败输入可以保留为回归样本。
要知道优化是否有用，写 func BenchmarkTotal(b *testing.B) { for i:=0; i<b.N; i++ { sink = Total(3) } }，在包级声明 var sink int，执行 go test -bench=. -benchmem -count=5。对照 ns/op、B/op、allocs/op，在同一环境用真实规模输入多次比较。一个简单函数可能被内联，不能把微基准当作服务吞吐量。
若瓶颈不明，在单个包运行 go test -bench=. -cpuprofile=cpu.out，再用 go tool pprof -top cpu.out 查热点。先测再改。下面探索一个看似正确的字符串性质。
::
strings
func main() {
    for _, s := range []string{"Go", " A ", "", "海"} {
        t := strings.TrimSpace(s)
        fmt.Println(t == s, strings.TrimSpace(t) == t)
    }
}
::
true true
false true
true true
true true
::
第一列猜测清洗不会改变输入。带空格的例子立即推翻它。
第二列检查重复清洗是否仍和第一次相同，四个样例都成立。
把第二种断言放进 Fuzz 的回调继续找反例。没发现反例也不是数学证明。
::
想知道每次操作分配了多少次，应该先看什么？|HTTP 状态|基准的 allocs/op|测试覆盖率|1|使用 -benchmem 观察每次分配次数及字节数，覆盖率描述另一件事。
::
写一个查询参数往返性质检查。先用 QueryEscape 编码，再用 QueryUnescape 解码，返回解码成功且完全还原的判断。
net/url
func roundTrip(s string) bool {
    /* TODO */
}
::
v, err := url.QueryUnescape(url.QueryEscape(s))
    return err == nil && v == s
::
roundTrip("a+b & c")=>true
roundTrip("海?船")=>true
roundTrip("")=>true
roundTrip("%2F")=>true
::
把它搬进 Fuzz 回调，特意加入空格、加号和百分号种子。这里针对 URL 查询参数。`;
lesson`交给下一班值守的人|@net/http#Server.Shutdown|约定启动、记录、停机与复现故障的方式，完成一次发布演习。
交付包里至少说明所需 Go 版本、配置来源、启动命令、测试命令、数据目录和恢复办法。先 go fmt ./...，再 go vet ./...、go test ./...、go test -race ./...，最后 go build。用空目录和已有数据各启动一次，确认权限不足、端口冲突时能读懂报错。
服务用 http.Server 显式设置 ReadHeaderTimeout、ReadTimeout、WriteTimeout 和 IdleTimeout。用 signal.NotifyContext 接收退出通知，停止接新请求，调用带独立超时的 Shutdown 等待在途 HTTP 请求。ListenAndServe 返回 http.ErrServerClosed 是正常关闭路径。不要用已经取消的根上下文给 Shutdown 计时。
HTTP 停止不代表后台任务已经结束。还要定义停止派单、排空或取消、等待工作者、关文件的次序。用 log/slog 写结构化日志，把任务号、阶段、耗时和错误保留下来，避免记录敏感正文。下面模拟一个独立的收尾期限。
::
context time log/slog io
func main() {
    root, stop := context.WithCancel(context.Background())
    stop()
    grace, cancel := context.WithTimeout(context.Background(), 5*time.Second)
    defer cancel()
    logger := slog.New(slog.NewTextHandler(io.Discard, nil))
    logger.Info("drain", "pending", 2)
    fmt.Println(root.Err(), grace.Err())
}
::
context canceled <nil>
::
root 已取消，用它派生的子上下文也会立即取消。
grace 从独立的 Background 出发，仍有时间等待收尾。
演示把日志丢到 Discard 保持结果稳定，真实服务应把诊断写到 stderr。
::
Shutdown 正常返回，自己启动的后台 worker 一定完成了吗？|肯定完成|都会被强制终止|需要应用自行协调|2|Shutdown 管理 HTTP 连接，不替你管理独立的任务队列和后台 goroutine。
::
把监听结果翻译成进程退出码。正常返回和可被 errors.Is 识别的 http.ErrServerClosed 返回 0，其余错误返回 1。
net/http errors
func exitCode(err error) int {
    /* TODO */
}
::
if err == nil || errors.Is(err, http.ErrServerClosed) {
        return 0
    }
    return 1
::
exitCode(nil)=>0
exitCode(http.ErrServerClosed)=>0
exitCode(fmt.Errorf("listen: %w",http.ErrServerClosed))=>0
exitCode(errors.New("port busy"))=>1
::
错误可能带上下文，直接 == 无法识别被包装的哨兵值。`;
