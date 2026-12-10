#!/bin/bash
# Lenovo TB321FU: decide a charger power-on in the initramfs, before the splash
# lights the panel (charger-boot keeps the answer in /run for the real root).

check() {
    return 255
}

depends() {
    echo systemd bash
    return 0
}

install() {
    inst_multiple /usr/libexec/tb321fu/charger-boot dd mount grep mkdir mv cat
    mkdir -p "$initdir/$systemdsystemunitdir/armada-splash-initrd.service.d"
    printf '[Service]\nExecCondition=/usr/libexec/tb321fu/charger-boot --splash\n' \
        > "$initdir/$systemdsystemunitdir/armada-splash-initrd.service.d/tb321fu-charger.conf"
}
