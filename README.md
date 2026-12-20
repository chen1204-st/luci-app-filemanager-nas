<div align="center">

# LuCI 文件管理器 · NAS 版

**在 iStoreOS 里浏览目录、移动文件、编辑配置。**

沿用 LuCI 的登录和文件权限，无需额外服务或端口。

[一键安装](#install)　·　[一键卸载](#uninstall)　·　[界面实拍](#gallery)　·　[常用操作](#usage)　·　[兼容与维护](#compatibility)

</div>

![iStoreOS 文件管理器列表视图，含常用目录、面包屑、搜索框和文件权限](screenshots/browse.jpg)

> [!IMPORTANT]
> **已验证环境**　iStoreOS 25.12.6 · x86_64 · `luci-app-filemanager 26.351.65177~4574ce5`  
> 脚本会核对官方前端的 SHA-256。文件不匹配时会停止，不会切换界面。

<a id="install"></a>
## SSH 一键安装

先保存正在编辑的文件。用 `root` 登录路由器的 SSH 终端，复制下面整行执行。简版命令直接运行仓库脚本。如需先校验脚本，请展开下方的校验版命令。

```sh
curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh | sh
```

安装成功后刷新 LuCI，打开 **系统 → 文件管理器**。要更改起始目录，在 **设置 → 当前目录** 填入已有目录的完整路径并保存。

<a id="uninstall"></a>
## SSH 一键卸载

执行后刷新 LuCI 即可恢复官方界面。**保留原插件、中文包、个人文件和设置。**

```sh
curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh | sh -s -- uninstall
```

<details>
<summary>校验版命令 · 先验证脚本 SHA-256，再执行安装或卸载</summary>

**安装**

```sh
(f=$(mktemp) || exit 1; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh -o "$f" && echo "2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499  $f" | sha256sum -c - && sh "$f" install)
```

**卸载**

```sh
(f=$(mktemp) || exit 1; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh -o "$f" && echo "2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499  $f" | sha256sum -c - && sh "$f" uninstall)
```

</details>

<a id="gallery"></a>
## 界面实拍

以下截图来自 iStoreOS 实机。点击图片可查看原图。

| 图标视图与右键菜单 | 文本编辑与行号 |
| :---: | :---: |
| [![图标视图中展开文件右键菜单](screenshots/grid.jpg)](screenshots/grid.jpg) | [![在文本编辑器中查看 LuCI 菜单定义](screenshots/editor.jpg)](screenshots/editor.jpg) |
| **十六进制编辑与搜索** | **中文使用指南** |
| [![按偏移量查看字节和解码文本](screenshots/hex.jpg)](screenshots/hex.jpg) | [![帮助页的六项中文操作指南](screenshots/guide.jpg)](screenshots/guide.jpg) |

<a id="usage"></a>
## 常用操作

| 操作 | 使用方法 |
| --- | --- |
| 返回上次访问的目录 | 点工具栏的后退、前进，或按 <kbd>Alt</kbd> + <kbd>←</kbd> / <kbd>→</kbd>。点向上箭头进入父目录。 |
| 查找文件 | 搜索框只筛选当前目录。手机上可展开目录抽屉，快速切换位置。 |
| 移动文件 | 勾选项目后按 <kbd>Ctrl</kbd> + <kbd>X</kbd>，进入目标目录后按 <kbd>Ctrl</kbd> + <kbd>V</kbd>。同名项会跳过。 |
| 复制路径 | 右键选择「复制路径」，或勾选后按 <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd>。 |
| 上传文件 | 点击「上传文件」或拖入文件。重名文件会跳过，暂不支持拖入整个文件夹。 |
| 编辑配置 | 点击文件名打开编辑器。返回列表时，未保存的修改会触发提醒。 |

> [!WARNING]
> 删除前请核对底部确认条中的文件名。批量删除可展开明细，确认后直接删除，没有回收站。

<a id="compatibility"></a>
## 兼容与维护

<details>
<summary><strong>安装依赖与版本检查</strong></summary>

在线命令需要 `curl`、`mktemp`、`sha256sum` 和可访问 GitHub 的网络。若缺少[官方文件管理器](https://github.com/openwrt/luci/tree/master/applications/luci-app-filemanager)，脚本会通过 APK 软件源安装，并尝试补齐简体中文包。若软件源仅提供不兼容版本，脚本会保留已安装的官方插件并停止切换。

上传和移动依赖原插件的 LuCI 权限，以及支持 `mv -nT` 的系统。界面优先使用本机可用的 MiSans，仓库不分发字体文件。

已用路由器上的原文件副本验证重复安装、重复卸载、菜单恢复和不兼容版本保护。未在全新固件上测试自动安装依赖。

</details>

<details>
<summary><strong>离线运行与校验值</strong></summary>

将 [install.sh](install.sh) 下载后传到路由器，在脚本所在目录运行 `sha256sum install.sh`。确认与下方 v1.0.0 校验值一致后，按需执行其中一条命令。缺少官方插件时仍需访问软件源。

```text
2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499
```

```sh
sh install.sh check      # 仅检查兼容性
sh install.sh install    # 安装 NAS 界面
sh install.sh uninstall  # 恢复官方界面
```

</details>

<details>
<summary><strong>源码构建与升级</strong></summary>

在仓库根目录执行 `node pack.cjs`，将 JS、CSS 和 `view.sed` 合入 `installer.in`，生成自包含的安装脚本。修改源码后需在隔离环境重新验证并更新模块和脚本的校验值。

脚本单独生成 `filemanager-nas9.js`，保留官方前端。更新固件或插件可能恢复官方菜单，升级后请先检查版本兼容性。

</details>
