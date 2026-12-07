#!/bin/bash
# Install the Lenovo TB321FU firmware (ADSP/CDSP, GPU zap, VPU, touch, speaker
# amp, Wi-Fi board data) and the sensor core configuration (usr/share/qcom).
# It is proprietary, so it lives in a separate repo; a tarball dropped next to
# this script is used instead for offline builds.
set -euxo pipefail

source /ctx/build_files/tb321fu-firmware.env
tarball=/tmp/firmware-lenovo-tb321fu.tar.gz
local_tarball="/ctx/build_files/firmware-lenovo-tb321fu-${TB321FU_FW_VERSION}.tar.gz"

if [[ -f ${local_tarball} ]]; then
    cp "${local_tarball}" "${tarball}"
else
    curl --retry 12 --retry-delay 10 -fsSL -o "${tarball}" "${TB321FU_FW_URL}"
fi
echo "${TB321FU_FW_SHA256}  ${tarball}" | sha256sum -c -
tar -xzf "${tarball}" -C / --no-same-owner usr/lib/firmware usr/share/qcom
rm -f "${tarball}"

# USB Ethernet firmware for r8152 (docks and dongles: RTL8153/8156/8157/8159).
# 70-cleanup.sh deletes firmware/rtl_nic; the kernel looks in firmware/updates
# first and the cleanup leaves it alone.
mkdir -p /usr/lib/firmware/updates/rtl_nic
cp -L /usr/lib/firmware/rtl_nic/rtl815[3-9]*.fw* /usr/lib/firmware/updates/rtl_nic/
ls /usr/lib/firmware/updates/rtl_nic/rtl8153b-2.fw*
