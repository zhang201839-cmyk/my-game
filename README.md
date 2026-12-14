# 晴川小镇 · 独立版

一款中文像素生活模拟游戏。下载 `public/index.html`，用现代浏览器打开即可离线玩。手机建议横屏。

## 部署到 Vercel

[用 Vercel 创建独立仓库并部署](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fzhang201839-cmyk%2Fmy-game%2Ftree%2Fqingchuan-town&project-name=qingchuan-town&repository-name=qingchuan-town)

登录后选择 Git 账号，确认仓库名和项目名，点击 Create。该链接以独立分支为模板，后续更新推送到新仓库的生产分支即可。若已把本项目单独上传到 GitHub，也可在 Vercel 中用 Add New → Project 导入该仓库。

- 项目根目录用默认值 `./`，框架选 Other。无需安装依赖、环境变量或构建命令。
- `vercel.json` 把发布目录设为 `public`，访问域名根路径即可进入游戏。部署时直接使用预编译的 HTML，开发源码留在发布目录外。
- 如用命令行，在此目录运行 `npx vercel --prod`，按提示登录并选择项目。
- 切换域名后浏览器不会自动带上旧进度。先在原页面用齿轮菜单导出存档，再到新页面导入。

## 在小镇生活

- 点击地面走动，点击店铺、居民、菜园或河边互动。电脑支持 WASD、方向键和数字键 1–7。按 Esc 关掉面板。
- 第一天先收菜，到手账交订单、领取任务奖励。播种后每天浇水，下雨时自动浇水。没浇水的地块当天暂停生长。
- 镇公所提供零工。四块空地可用于开公司、开饭馆、开 KTV 或建出租房。选址建成后无法拆除。店铺每夜有托管收入，亲自经营另有收益。KTV 演出用 A、S、D 或屏幕按钮接音符。
- 自宅可扩建两次，也可更换屋顶颜色。认识居民、聊天送礼，好感达到 30 可约会。好感达到 90、扩建自宅并买到钻戒后即可求婚。
- 从「手账 → 地图」直接抵达小镇各处。行动会消耗游戏内时间，夜间点击月亮结束当天。
- 默认在浏览器本地自动存档。不同浏览器对本地文件的存储支持有差异，更换设备、移动 HTML 或清理浏览器数据前，请从齿轮菜单导出 JSON 存档备份。

## 开发

- `src/town.c` 实现日历、经济、种植、关系和任务等规则。Zig 0.13 的 C 编译器生成 WebAssembly。
- `src/art.py` 使用 Pillow 绘制原创地图和精灵图集。渲染和交互由 `src/game.js`、`src/page.html` 和 `src/style.css` 提供。
- 在本目录运行以下命令重新绘图并生成 `public/index.html`。已安装 Zig 的环境可以省略安装 ziglang 和设置 CC 的步骤。

```sh
python -m pip install Pillow ziglang==0.13.0
CC="python -m ziglang" python build.py --art
```

可使用任意支持 C11 的本机编译器检查模拟逻辑。

```sh
cc -std=c11 -Wall -Wextra test.c -o /tmp/q-test
/tmp/q-test
```
