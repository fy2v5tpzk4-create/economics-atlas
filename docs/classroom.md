# Economics Atlas · 经济图表与课堂讲评 / Classroom

## 从哪里开始

在完整游戏菜单打开「经济图表与课堂讲评」。时钟保持原有状态，如需停住本局，请先暂停。源码构建后进入 `dist`，使用独立学生包则进入解压目录。打开 `student.html`。文件预览器若禁止脚本，可在该文件所在目录用 Python 3 执行 `python -m http.server 8000 --bind 127.0.0.1`，访问 <http://127.0.0.1:8000/student.html>。无需连接互联网。

1. 选择「曲线移动」，点需求或供给选定可拖动的曲线，另一条自动固定。拖动实线左右平移，观察虚线和 E₀、E₁。下方坐标依次为数量和价格。可用滑块微调。选上限或下限，拖动紫线，读出 Qd、Qs 和可成交量。试试让限价恰好等于新均衡价。用「导出图表 SVG」保存当前图。
2. 选择「沿曲线移动」，沿选定曲线拖动紫点 B。观察给定曲线上的价格与数量组合。该点不一定是市场均衡。切换曲线或练习会重置图形。两种练习均有可核对的目标。
3. 进入「政策对照」，比较同一起点下的两项政策和维持现状。分别记下价格、数量和各方得失。指出哪种判断还需要真实证据。导出的 CSV 含原值、相对维持现状的差值和笔记。记录只留在当前页面，刷新、关闭或换人前请导出并重新加载。操作不会提交政策或写入正式存档。
4. 在「课堂题单」打印，或打开 worksheet-zh / worksheet-en 文件。推荐 A4 纵向、100%、关闭浏览器页眉页脚，每题一页。三道原创练习参考 Cambridge IGCSE Economics 0455 风格，使用虚构数据。与考试机构无隶属或背书关系。

## 怎样解释数据

- 图表取打开面板时本局有成交的面包市场价格和销量，分别折算为指数 100。独立工具和无成交时使用政府接手情景第 30 天。参照值见图底部。曲线斜率与参照点均衡假设用于教学，未从一笔成交中估计弹性。图表不改变市场机制。
- 设需求和供给的水平位移为 d、u，每次仅移动其中一条。Qd = max(0, 200 + d − P)，Qs = max(0, P + u)。均衡 P* = 100 + (d − u)/2，Q* = 100 + (d + u)/2。仅在上限低于 P* 或下限高于 P* 时采用法定价，其他情况用 P*。按短边成交，假设无规避、政府收储或其他配给摩擦。
- 政策表独立重放种子 123 的接手情景，取第 30 天快照。两项税率方案分别使用政府顾问的完整建议，各与维持现状比较。原试算机制让副本都用种子 2026，保留 AI，关闭新增随机冲击。第 44 天生效，表中为第 45 天单日数据。消费税按比例征收，题单第三题单独讨论从量税。
- 市场均价按全部面包成交量加权，不含消费税。样本家庭单价按本户含税购买额除以购买量。家庭支出为全品类含税消费，不含利息。面包厂利润取首家工厂，财政余额取税收减支出。单个主体不能代表所有人。现实推断还需独立观察价格、销量、产品质量、家庭收入和同期其他变化。

## Quick start

Open **Classroom** in the game, or open `student.html` in the built `dist` directory or the student packet. If file scripts are restricted, use the local command above from the folder containing that file. Pause the game first if you want the clock to stop. Drag the selected curve horizontally with the other locked, or move B along a fixed curve. Switching exercises resets the plot. Drag the purple price control or use the sliders. Export SVG to keep the graph. Coordinates are (quantity, price).

The chart indexes a simulated bread transaction to 100 on both axes and assumes straight lines. It uses the current market at panel entry when available and the day-30 replay otherwise. The policy table always uses independent copies of that replay. Existing advisor projections run days 31–45 with shared test seed 2026. Rates take effect on day 44. Compare day-45 values against hold, record your interpretation and export CSV before reloading. These simulated differences cannot establish real-world effects. Check observed prices, sales, quality, income and other changes.

Print the English or Chinese worksheet on A4 portrait at 100% without browser headers. All three exercises are original, with fictional data and no endorsement by Cambridge. The policy table uses an ad valorem tax. The separate indirect-tax question uses a specific tax.
