<div align="center">

# NAS 文件管理器

**v2.0.3 · iStoreOS / OpenWrt LuCI 独立插件**

[下载独立 APK](https://github.com/chen1204-st/luci-app-filemanager-nas/releases/download/v2.0.3/luci-app-filemanager-nas-2.0.3-r0.apk)　·　[版本说明](https://github.com/chen1204-st/luci-app-filemanager-nas/releases/tag/v2.0.3)

[安装与更新](#install)　·　[界面实拍](#gallery)　·　[常用操作](#usage)　·　[兼容与维护](#compatibility)

</div>

在 **系统 → NAS 文件管理器** 中浏览目录、移动文件和编辑配置。独立版内置中文，沿用 LuCI 登录，无需额外服务或端口。

[![独立版文件列表与目录导航](screenshots/v2/browse.jpg)](screenshots/v2/browse.jpg)

> [!IMPORTANT]
> **v2.0.3 · 独立 APK**　实测 iStoreOS 25.12.6 x86_64。仅依赖 LuCI 基础包，不需要官方文件管理器或中文包。权限涵盖整个文件系统，请仅向可信管理员开放。

<a id="install"></a>
<a id="uninstall"></a>
## SSH 一键安装、卸载与更新

先保存正在编辑的文件，用 root 登录路由器的交互式 SSH 终端。复制这一行，输入数字后按回车。

```sh
curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/refs/heads/main/install.sh | sh
```

| 输入 | 操作 |
| :---: | --- |
| **1** | 安装独立版，首次安装时沿用已有官方插件的目录和界面设置 |
| **2** | 卸载独立版，保留个人文件和独立设置 |
| **3** | 将独立版更新到脚本指定版本 |
| **0** | 退出 |

已安装独立版的用户选 **3**。更新完成后刷新 LuCI，进入 **系统 → NAS 文件管理器**。在 **设置 → 当前目录** 中填写已有目录的完整路径并保存。

<details>
<summary>从 1.x 迁移</summary>

2.x 采用独立菜单，脚本不会自动删除官方包或改写它的界面。首次安装时，如存在 `/etc/config/filemanager` 且尚无独立配置，会将它复制到 `/etc/config/filemanager_nas`。请在移除原版前确认新入口和设置正常。

</details>

<details>
<summary>校验脚本后打开菜单</summary>

```sh
(f=$(mktemp) || exit 1; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/refs/heads/main/install.sh -o "$f" && echo "a93aaefca02229bd76713ac04440a1cc6395e090ae9e1939b3f0117b612c539c  $f" | sha256sum -c - && sh "$f")
```

</details>

<a id="gallery"></a>
## 界面实拍

以下截图来自 iStoreOS 上的 v2.0.2 独立版，点击可查看原图。滚动长列表时，工具栏和底部状态栏保持可见。

| 图标视图与右键菜单 | 文本编辑与行号 |
| :---: | :---: |
| [![图标视图中展开文件右键菜单](screenshots/v2/grid.jpg)](screenshots/v2/grid.jpg) | [![在文本编辑器中查看 LuCI 菜单定义](screenshots/v2/editor.jpg)](screenshots/v2/editor.jpg) |
| **十六进制编辑与搜索** | **中文使用指南** |
| [![按偏移量查看字节和解码文本](screenshots/v2/hex.jpg)](screenshots/v2/hex.jpg) | [![帮助页的六项中文操作指南](screenshots/v2/guide.jpg)](screenshots/v2/guide.jpg) |

### 手机浏览与目录切换

窄屏下可横向滑动长路径，打开目录抽屉即可切换位置。

<p align="center">
  <a href="screenshots/v2/mobile.jpg"><img src="screenshots/v2/mobile.jpg" alt="手机端文件列表" width="32%"></a>
  <a href="screenshots/v2/drawer.jpg"><img src="screenshots/v2/drawer.jpg" alt="手机端目录抽屉" width="32%"></a>
</p>

<a id="usage"></a>
## 常用操作

| 操作 | 使用方法 |
| --- | --- |
| 返回上次访问的目录 | 点工具栏的后退、前进，或按 <kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd>。点向上箭头进入父目录。 |
| 选择文件 | 勾选名称左侧的方框，选中行会高亮。部分选中时表头显示半选，点击表头勾选框可全选或取消全选。 |
| 查找文件 | 搜索框只筛选当前目录。手机上可展开目录抽屉，快速切换位置。 |
| 移动文件 | 勾选项目后按 <kbd>Ctrl</kbd> + <kbd>X</kbd>，进入目标目录后按 <kbd>Ctrl</kbd> + <kbd>V</kbd>。同名项会跳过。 |
| 复制路径 | 右键选择「复制路径」，或勾选后按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd>。 |
| 上传文件 | 点击「上传文件」或拖入文件。重名文件会跳过，暂不支持拖入整个文件夹。 |
| 编辑配置 | 点击文件名打开编辑器。返回列表时，未保存的修改会触发提醒。 |

> [!WARNING]
> 删除前请核对底部确认条中的文件名。批量删除可展开明细，确认后直接删除，没有回收站。

<a id="compatibility"></a>
## 兼容与维护

适用于带 apk-tools 和 LuCI 的系统。已验证 iStoreOS 25.12.6 x86_64 上的安装、同版本更新、卸载、重装、中文显示、文本保存和十六进制切换。在 Argon 主题下从 2.0.0 依次更新至 2.0.1 和 2.0.2，验证了桌面和手机宽度下的列表滚动。其他架构尚未实测。脚本使用 curl、mktemp、sha256sum 和 apk。上传、移动需要支持 `mv -nT` 的系统和 LuCI 文件权限。

<details>
<summary>离线安装及校验</summary>

下载 [install.sh](install.sh) 和 [APK](https://github.com/chen1204-st/luci-app-filemanager-nas/releases/download/v2.0.3/luci-app-filemanager-nas-2.0.3-r0.apk) 到同一目录。核对以下 SHA-256 后再执行安装命令。APK 为自建未签名包，脚本会校验文件并仅对当次本地安装使用 `--allow-untrusted`，不修改系统信任配置。

```text
a93aaefca02229bd76713ac04440a1cc6395e090ae9e1939b3f0117b612c539c  install.sh
26bfe5aaad1ab7a77107d20138c71fda9cabff7df1f503064d4d3874eb1f0d10  luci-app-filemanager-nas-2.0.3-r0.apk
```

```sh
FMNAS_APK="$PWD/luci-app-filemanager-nas-2.0.3-r0.apk" sh install.sh install
```

卸载时使用 `sh install.sh uninstall`，仅查看状态可用 `sh install.sh check`。离线执行需要已安装 luci-base。

</details>

<details>
<summary>从源码构建</summary>

需要 Node.js、Python 3.10+ 和小米官方 MiSans 4.009 Regular.woff2 与随附许可。使用一个不存在的输出目录。字体仅随应用分发，请按其许可使用。

```sh
node pack.cjs payload /path/to/Regular.woff2 /path/to/MiSans-license.pdf
python3 apk.py payload luci-app-filemanager-nas-2.0.3-r0.apk
```

构建会合并独立菜单、权限、前端、中文 PO、辅助模块和许可文件。更改版本后需要同步调整 apk.py、install.sh 中的版本与摘要。

</details>

本项目基于 [OpenWrt LuCI 文件管理器](upstream/README.md) 开发。上游源码及许可文件保留在 [upstream](upstream/) 目录。界面使用小米 MiSans 字体。
