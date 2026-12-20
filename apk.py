"""Build an unsigned APK v2 from a staged LuCI filesystem using Python 3.8+."""

import argparse
import gzip
import hashlib
import io
import tarfile
from pathlib import Path


NAME = "luci-app-filemanager-nas"
VERSION = "2.0.0-r0"
EPOCH = 1735689600


def member(name, data=None, checksum=False):
    info = tarfile.TarInfo(name)
    info.uid = info.gid = 0
    info.uname = info.gname = "root"
    info.mtime = EPOCH
    if data is None:
        info.type = tarfile.DIRTYPE
        info.mode = 0o755
    else:
        info.mode = 0o644
        info.size = len(data)
        if checksum:
            # Required by apk-tools for legacy v2 file entries.
            info.pax_headers["APK-TOOLS.checksum.SHA1"] = hashlib.sha1(data).hexdigest()
    return info


def compress(raw):
    buf = io.BytesIO()
    with gzip.GzipFile(filename="", mode="wb", fileobj=buf, mtime=0, compresslevel=9) as gz:
        gz.write(raw)
    return buf.getvalue()


def build(root):
    installed = 0
    payload = io.BytesIO()
    with tarfile.open(fileobj=payload, mode="w", format=tarfile.PAX_FORMAT) as tar:
        for path in sorted(root.rglob("*"), key=lambda p: p.relative_to(root).as_posix()):
            name = path.relative_to(root).as_posix()
            if path.is_symlink() or getattr(path, "is_junction", lambda: False)():
                raise ValueError(f"Unsupported link: {name}")
            if path.is_dir():
                tar.addfile(member(name))
            elif path.is_file():
                data = path.read_bytes()
                installed += (len(data) + 4095) // 4096 * 4096
                tar.addfile(member(name, data, checksum=True), io.BytesIO(data))
            else:
                raise ValueError(f"Unsupported entry: {name}")
    if not installed:
        raise ValueError("No payload files")
    data_stream = compress(payload.getvalue())
    pkginfo = f"""pkgname = {NAME}
pkgver = {VERSION}
pkgdesc = NAS file manager for LuCI
url = https://github.com/chen1204-st/luci-app-filemanager-nas
builddate = {EPOCH}
size = {installed}
arch = noarch
origin = {NAME}
license = Apache-2.0
depend = luci-base
datahash = {hashlib.sha256(data_stream).hexdigest()}
""".encode("utf-8")
    control = io.BytesIO()
    with tarfile.open(fileobj=control, mode="w", format=tarfile.USTAR_FORMAT) as tar:
        tar.addfile(member(".PKGINFO", pkginfo), io.BytesIO(pkginfo))
    # The digest in .PKGINFO covers the complete compressed data member only.
    control_size = 512 + ((len(pkginfo) + 511) // 512) * 512
    return compress(control.getvalue()[:control_size]) + data_stream


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("payload", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    root = args.payload.resolve(strict=True)
    if not root.is_dir() or root in args.output.resolve().parents or args.output.is_symlink():
        parser.error("Specify a payload directory and an output file outside it")
    package = build(root)
    args.output.write_bytes(package)
    print(hashlib.sha256(package).hexdigest(), args.output.name, sep="  ")


if __name__ == "__main__":
    main()
