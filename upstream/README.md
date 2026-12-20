# 上游来源与许可

本目录保留构建所需的原始文件，供核对和重新构建。未对上游源码或简体中文翻译作改写。

| 文件 | 固定来源 | 许可 |
| --- | --- | --- |
| `Makefile`、`htdocs/`、`root/`、`po/zh_Hans/filemanager.po` | [OpenWrt LuCI 的 luci-app-filemanager](https://github.com/openwrt/luci/tree/4574ce50db23612dffab7edd4ea2c3ac4bdc72c6/applications/luci-app-filemanager) | [Apache-2.0](LICENSE)，见 [Makefile](Makefile) 中的 `PKG_LICENSE` |
| [LICENSE](LICENSE)、[NOTICE](NOTICE) | [LuCI 仓库根目录](https://github.com/openwrt/luci/tree/4574ce50db23612dffab7edd4ea2c3ac4bdc72c6) | 原版许可和归属声明 |
| [LICENSE.hexedit-js](LICENSE.hexedit-js) | [dnlmlr/hexedit-js](https://github.com/dnlmlr/hexedit-js/blob/0d313b87254bb60b8359d1608e617198ad603b61/LICENSE) | MIT，Copyright (c) 2022 dnlmlr |

LuCI 的 [HexEditor.js](htdocs/luci-static/resources/view/system/filemanager/HexEditor.js) 文件头标注基于 hexedit-js，因此一并保留 MIT 许可。LuCI 固定提交为 `4574ce50db23612dffab7edd4ea2c3ac4bdc72c6`，对应版本标识 `26.351.65177~4574ce5`。hexedit-js 的提交仅用于固定许可文本来源。

NAS 版在上述 LuCI 模块上增加文件浏览、编辑和操作界面的定制。分发构建产物时请保留本目录的三份许可与归属文件，并在修改过的文件中标注改动。
