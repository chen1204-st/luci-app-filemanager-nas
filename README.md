# LuCI 文件管理器 NAS 版

为 iStoreOS 的 [LuCI 文件管理器](https://github.com/openwrt/luci/tree/master/applications/luci-app-filemanager) 提供中文 NAS 风格界面。沿用 LuCI 登录、权限和文件操作接口，不增加常驻进程或监听端口。

**兼容范围**　已验证 iStoreOS 25.12.6 x86_64，原版 `luci-app-filemanager` 为 `26.351.65177~4574ce5`。按前端文件 SHA-256 判断兼容性，其他构建即使版本号相近也可能无法应用。请勿跳过校验。

## SSH 一键安装

先保存正在编辑的文件。使用 root 通过 SSH 登录路由器，复制完整的一行。需要 curl、sha256sum 和可访问 GitHub 的网络。

```sh
(f=$(mktemp) || exit 1; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh -o "$f" && echo "2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499  $f" | sha256sum -c - && sh "$f" install)
```

刷新 LuCI 后进入 **系统 → 文件管理器**。在设置页填写已有目录的完整路径即可设置默认目录。安装脚本沿用本机配置。

若缺少官方插件，安装脚本通过 APK 软件源安装它，并尝试补齐简体中文语言包。若源中只有不兼容版本，会保留已安装的官方插件并停止切换。中国大陆网络若无法访问 GitHub，可从本仓库下载 `install.sh` 到本地，核对下方摘要后上传到路由器，在文件所在目录执行 `sh install.sh install`。

## SSH 一键卸载

```sh
(f=$(mktemp) || exit 1; trap 'rm -f "$f"' EXIT; curl -fsSL https://raw.githubusercontent.com/chen1204-st/luci-app-filemanager-nas/main/install.sh -o "$f" && echo "2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499  $f" | sha256sum -c - && sh "$f" uninstall)
```

卸载仅恢复官方菜单并移除本版 NAS 模块，保留原插件、中文包、个人文件和设置。也可以用已保存的同版本脚本执行 `sh install.sh uninstall`。卸载不需要联网获取软件包。

## 主要功能

- 列表和网格、目录搜索、面包屑、前进后退与手机目录抽屉。
- 右键复制路径、剪切和粘贴，移动与上传遇到重名文件会跳过。拖放仅支持文件。依赖 LuCI 文件操作权限及支持 `mv -nT` 的系统。
- 文本和十六进制编辑器，支持行号、光标位置、返回列表和离开编辑页时的未保存提醒。
- 删除前显示底部确认条，批量操作可以展开明细。**确认后直接删除，没有回收站。**
- 使用本机可用的 MiSans 或系统字体。本仓库不分发字体文件。

## 校验与维护

安装脚本 v1.0.0 的 SHA-256 为 `2094008249a04637dfbc7a63e82882cf6ae7f908b4dcce598bdeb4196f6f7499`。仅检查兼容性可执行 `sh install.sh check`。脚本不会替换官方前端，生成的模块名为 `filemanager-nas9.js`。插件更新可能恢复官方菜单，更新后请重新检查兼容性。

使用 Node.js 运行 `node pack.cjs` 重建自包含脚本。构建过程将 JS、CSS 和 `view.sed` 合入 `installer.in`。原插件保留在路由器上，不随仓库发布。修改源码后需在隔离环境重新验证并更新生成模块及脚本的校验值。

已在路由器上用原文件副本验证重复安装、重复卸载及恢复前后的文件一致性。未在全新固件上测试自动安装依赖，也未验证其他插件版本。
