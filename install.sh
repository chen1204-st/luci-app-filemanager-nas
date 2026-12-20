#!/bin/sh
# NAS File Manager for LuCI 2.0.3
set -eu
name=luci-app-filemanager-nas
version=2.0.3-r0
asset="$name-$version.apk"
url="https://github.com/chen1204-st/luci-app-filemanager-nas/releases/download/v2.0.3/$asset"
sha=26bfe5aaad1ab7a77107d20138c71fda9cabff7df1f503064d4d3874eb1f0d10
cfg=/etc/config/filemanager_nas
fail() { echo "错误 $*" >&2; exit 1; }
installed() { apk info -e "$name" >/dev/null 2>&1; }
refresh() {
    if [ -x /etc/init.d/rpcd ]; then
        /etc/init.d/rpcd reload || echo "请手动刷新 rpcd 权限并重新登录 LuCI" >&2
    fi
}
cleanup() {
    if [ -n "${work:-}" ]; then rm -f "$work/$asset"; rmdir "$work" || :; fi
}
main() {
    op=${1:-menu}
    if [ "$op" = menu ]; then
        if ! ( : </dev/tty ) 2>/dev/null; then fail "请使用交互式 SSH 终端，或指定 install、uninstall、update、check"; fi
        printf '\n%s\n\n' 'NAS 文件管理器 · 2.0.3'
        printf '%s\n' '  1  安装独立插件' '  2  卸载独立插件（保留设置）' '  3  更新独立插件' '  0  退出'
        while :; do
            printf '\n请选择 [1/2/3/0] '
            IFS= read -r choice </dev/tty || return 0
            case "$choice" in
                1) op=install; break ;;
                2) op=uninstall; break ;;
                3) op=update; break ;;
                0) return 0 ;;
                *) echo "请输入 1、2、3 或 0" ;;
            esac
        done
    fi
    [ "$(id -u)" = 0 ] || fail "请使用 root"
    command -v apk >/dev/null || fail "此版本需使用 APK 的 OpenWrt 或 iStoreOS"
    case "$op" in
        check) installed && apk info -v "$name" || fail "未安装独立插件"; return 0 ;;
        uninstall)
            if installed; then apk del "$name"; refresh; fi
            echo "独立插件已卸载，设置和用户文件保留。"
            return 0 ;;
        update) installed || fail "尚未安装，请先选择 1" ;;
        install) ;;
        *) fail "用法 sh install.sh [install|uninstall|update|check]" ;;
    esac
    apk info -e luci-base >/dev/null 2>&1 || fail "请先安装 LuCI"
    umask 077
    work=$(mktemp -d /tmp/fmnas.XXXXXX) || fail "无法创建临时目录"
    trap cleanup EXIT
    trap 'exit 1' INT HUP TERM
    if [ -n "${FMNAS_APK:-}" ]; then
        cp "$FMNAS_APK" "$work/$asset"
    else
        curl --proto '=https' --proto-redir '=https' --connect-timeout 15 --max-time 180 -fsSL "$url" -o "$work/$asset"
    fi
    echo "$sha  $work/$asset" | sha256sum -c - || fail "APK 校验失败，未安装"
    apk add --allow-untrusted "$work/$asset"
    installed || fail "安装结果检查失败"
    if [ ! -e "$cfg" ] && [ ! -L "$cfg" ] && [ -f /etc/config/filemanager ] && [ ! -L /etc/config/filemanager ]; then
        cp -p /etc/config/filemanager "$cfg"
    fi
    refresh
    echo "完成。刷新 LuCI 后打开 系统 → NAS 文件管理器。"
}
main "$@"

