#!/bin/bash
set -euxo pipefail

# Runs after 40-vendor-system-files: the initramfs bundles the armada splash,
# which is not yet installed when the kernel step runs.
KVER="$(ls /usr/lib/modules)"
IMG="/usr/lib/modules/${KVER}/initramfs.img"

# fedora-bootc ships /root -> var/roothome, absent in the build container;
# dracut-install aborts resolving /root without the target.
mkdir -p /var/roothome

# These GPU and ADSP files are not advertised through MODULE_FIRMWARE.
# Include them explicitly for drivers that probe before switching root.
# TB321FU image: no Retroid Pocket Duo firmware (18 MB), see the size check below.
early_firmware=(
    /usr/lib/firmware/qcom/gen71700_sqe.fw
    /usr/lib/firmware/qcom/gen71700_gmu.bin
)

# The omitted modules load the ADSP driver early and add 40 MB of laptop firmware.
dracut \
    --force \
    --no-hostonly \
    --reproducible \
    --compress "zstd -19 -q -T0" \
    --kver "${KVER}" \
    --add ostree \
    --add armada-splash \
    --add armada-ostree-fallback \
    --omit "qcom-adsp devicetree-firmware" \
    --install "${early_firmware[*]}" \
    "${IMG}" "${KVER}"

# dracut drops modules silently: fail the build rather than ship without.
# Exact match: a substring test lets armada-splash-launcher pass for the binary.
required=(
    usr/lib/systemd/system/armada-splash-initrd.service \
    usr/lib/systemd/system/dracut-pre-mount.service.d/armada-splash.conf \
    usr/libexec/armada/armada-splash \
    usr/libexec/armada/armada-splash-launcher \
    usr/libexec/armada/device-env \
    usr/share/armada/splash/splash.asp \
    usr/libexec/armada/armada-ostree-fallback \
    usr/lib/systemd/system/ostree-prepare-root.service.d/armada-fallback.conf \
    usr/lib/ostree/ostree-prepare-root
)
required+=( "${early_firmware[@]#/}" )

if ! lsinitrd "${IMG}" | awk '
    BEGIN {
        count = ARGC - 1
        for (i = 1; i <= count; i++) {
            paths[i] = ARGV[i]
            required[ARGV[i]] = 1
        }
        ARGC = 1
    }
    $NF in required { found[$NF] = 1 }
    END {
        for (i = 1; i <= count; i++) {
            if (!(paths[i] in found)) {
                print "ERROR: " paths[i] " missing from initramfs" > "/dev/stderr"
                missing = 1
            }
        }
        exit missing
    }
' "${required[@]}"; then
    dracut --list-modules --kver "${KVER}" | grep -i armada || true
    exit 1
fi

# The TB321FU boots from a 256 MiB FAT that holds two versions (grub-sync). When
# a version does not fit the update is silently not booted: fail here instead.
boot_size=$(( $(stat -c %s "/usr/lib/modules/${KVER}/vmlinuz") + $(stat -c %s "${IMG}") ))
echo "kernel + initramfs: ${boot_size} bytes"
if [ "${boot_size}" -gt 124000000 ]; then
    echo "ERROR: kernel + initramfs over 124 MB, two versions do not fit the TB321FU boot FAT" >&2
    exit 1
fi

echo "initramfs generated for ${KVER} with armada-splash"
