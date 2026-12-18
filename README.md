# Armada on the Lenovo Legion Tab Gen 3 (TB321FU) — experimental

[![Discord: Armada LegionTab3](https://img.shields.io/badge/Discord-Armada%20LegionTab3-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/vdGuWa6sUK)

This is an **unofficial, experimental** port of [Armada](https://github.com/armada-os/armada)
to the **Lenovo Legion Tab Gen 3 / Legion Y700 (2025), model TB321FU** (Qualcomm Snapdragon 8 Gen 3, SM8650).
It is not supported by the Armada project: please report problems here, not upstream.

> [!WARNING]
> **This guide replaces Android with Armada.** Installing erases all data on the tablet
> and requires an unlocked bootloader. Back up everything first. (Keeping Android
> alongside Armada may be possible, but it is not covered here.)
> You can always go back to stock Android with Lenovo's official rescue tool (LMSA).

> [!TIP]
> **Have a Legion G9 controller?** Try my [custom firmware](https://github.com/enij90/legion-g9-firmware):
> the back buttons become buttons of their own in Steam, M opens the Quick Access menu
> and the 10 LEDs can follow the screen. Experimental, original 2025 G9 only; the stock
> firmware can be flashed back at any time.

## Hardware support

All of the tablet's hardware works: the display at up to 165 Hz with VRR (BOE and CSOT
panels), touch, the GPU at up to 903 MHz like on Android, hardware video decoding, speakers
and microphones, Wi-Fi, Bluetooth, charging, USB 3 on the long-side port, USB-C display
output with HDR and audio, vibration, the sensors (gyro included, also in Steam Input),
adaptive brightness, the three cameras and the Legion G9 controller.

### Legion G9 controller

- Steam sees it as a Steam Deck controller, with the tablet's gyro.
- The **Legion button** is Steam's button, shortcuts included. Holding it alone for a few
  seconds turns the controller off.
- The **light strips** are set from Armada Control.
  [My build of Colores](https://github.com/enij90/decky-colores/releases/latest) (Decky plugin)
  can make them follow the screen.
- The **back buttons** can only repeat other buttons with the stock firmware: hold **M**,
  press the back button, then the button it should send.
- **Custom firmware (experimental, original 2025 G9 only):** my
  [patched G9 firmware](https://github.com/enij90/legion-g9-firmware) makes the back buttons
  buttons of their own (L4, R4, L5, R5 in Steam; leave them unmapped on the controller),
  M opens the Quick Access menu, and each of the 10 LEDs can follow its own piece of the
  screen with Colores. The stock firmware can be flashed back at any time.

### Battery

- The charge limit is set in Steam (Settings → Power) or in KDE, and it is kept across
  restarts. Android's battery care limit (70–80%), which the battery firmware keeps, is cleared at boot.
- At 3% the tablet powers off instead of suspending, also while asleep: a flat battery could
  leave it unable to start, even on the charger, until a forced reset.
- **Charging Mode** in Armada Control → Settings: Fast, Slow (about 10 W) or Bypass, which
  runs the tablet from USB power without charging the battery. It is kept across restarts.
- **Charging while off:** plugging a charger into the switched-off tablet starts it, but
  it keeps the screen off and charges instead of going to Game Mode. A short press of Power
  shows the charge, holding Power for 1 second starts the tablet, and unplugging the
  charger turns it off again. It still goes through GRUB and the start of Armada's boot,
  so it is not the same as Android's charging screen.

## Recent changes

This update:

- **Legion G7** controller recognised next to the G9: with the patched G7 firmware (130.50)
  L4/R4 are back paddles in Steam, M opens Quick Access and Screenshot takes a Steam
  screenshot (tested by OolaaPleur). If you installed the G7 profile by hand, remove its
  files from `/etc/inputplumber`.
- **Volume keys follow the screen rotation** in Desktop Mode: the top or right key always
  raises the volume (by OolaaPleur, #18).
- **P3 colour profile** for the panel in Desktop Mode, set once at the first login: sRGB
  colours are no longer oversaturated and HDR/P3 content gets the full gamut.
- A USB-C device with its own power delivery (phone, Legion G7) on the short-side port keeps
  its data connection when a charger is plugged into the long side (#15).
- Screen rotation no longer stays dead after boot when the sensor core starts late (#21).
- Desktop Mode: the screen turns on at the first press of the power key after sleep (#17).
- An interrupted suspend no longer hangs the tablet.
- **Armada upstream updates up to December 18:**
  - USB-C and DisplayPort: fixes for unplugging, resume and DisplayPort-only connections;
  - gamescope: with a rotated game only the overlays are composited, HDR tone mapping no
    longer turns the frame black at some peak brightness values, HDR video for apps that
    support it (Plezy, now in Armada Store);
  - Armada Proton 11.0-20261203-7: Gunfire Reborn, Mafia III and XCOM start or no longer
    exit, 32-bit games no longer hang, faster loading in some games;
  - Turnip flush fix, newer LSFG-VK and Vela from Armada Store, any Steam compatibility tool
    installable from there;
  - Machlator 0.4.58 (macOS games, with Baldur's Gate 3 and Hades II) and its Steam Cloud sync;
  - Azahar RF in Armada Emulation, LDAC Bluetooth audio, desktop brightness independent
    from Game Mode.

Previous updates: December 10, charging while switched off, Charging Mode (Fast, Slow,
Bypass) and USB Ethernet docks; December 1, charge limit kept across restarts, cameras in apps and on
units with the WL2868C chip, camera colours from the Android tuning, GPU up to 903 MHz;
November 26, Flip Screen in Armada Control, the broken column on scaled
USB-C displays fixed, hardware video decoding through VA-API and WireGuard VPN support;
November 18, the long-side USB-C port at USB 3 speed, HDR, DSC and HBR3 on USB-C displays,
Mesa 26.3.0 and KDE Plasma 6.8.3. Older changes are listed in the
[releases](https://github.com/enij90/armada-tb321fu/releases).

## Known issues

- Some tablets have a different front camera module (Samsung S5K4H7), which has no driver
  yet: on those only the two rear cameras show up. If your tablet has it, let me know on
  Discord: I need someone with that module to test a driver.
- HDR through a dock with an HDMI 2.0 output: up to 1440p 60 Hz or 1080p 144 Hz. 1440p at
  120/144 Hz stays SDR, because 10-bit at those rates needs YCbCr 4:2:2, which the tablet's
  DisplayPort controller does not send. On some monitors HDR also does not turn on at
  1080p 60 Hz.
- Sometimes, after GRUB, the tablet restarts once or twice before booting. It then
  starts normally.

## Installation

You start from the tablet as it comes from the factory, running Lenovo's Android (ZUI).

What you will need:

- the tablet, charged and updated to the latest Android version through its system update.
  Armada is tested on **ZUI 17.5.10.319** (ROW, the global version), the latest at the time
  of writing; other versions, including the Chinese (CN) ones, are untested;
- a PC (Windows, Linux or macOS) with Android's
  [platform-tools](https://developer.android.com/tools/releases/platform-tools) (`adb`, `fastboot`)
  and a USB-C cable;
- a backup of anything you want to keep: the installation erases the tablet.

### 1. Unlock the bootloader

Lenovo tablets are unlocked with a signed unlock file for your serial number:

1. On Android: Settings → About → tap *Build number* 7 times, then in Developer options
   enable **OEM unlocking** and **USB debugging**.
2. Get the unlock file (`sn.img`) for your serial number, for example from
   [lenovobl.neko.ink](https://lenovobl.neko.ink).
3. Flash it and unlock (**this wipes Android**):
   ```bash
   adb reboot bootloader
   fastboot flash unlock sn.img
   fastboot oem unlock-go
   ```

The bootloader stays unlocked even if you later restore stock Android.

### 2. Download and check the images

From the [latest release](https://github.com/enij90/armada-tb321fu/releases) download
`boot.img`, `super.img`, all the `userdata.simg.part*` files and `SHA256SUMS`, into one folder.

Join the userdata parts into `userdata.simg`:

- Windows (Command Prompt, in the download folder):
  ```bat
  copy /b userdata.simg.part* userdata.simg
  ```
- Linux / macOS:
  ```bash
  cat userdata.simg.part* > userdata.simg
  ```

Then check the files against `SHA256SUMS`
(Linux: `sha256sum -c --ignore-missing SHA256SUMS`; Windows: `CertUtil -hashfile userdata.simg SHA256`
and compare by eye, same for `boot.img` and `super.img`).

### 3. Flash

Put the tablet in fastboot mode (`adb reboot bootloader`, or power off and hold
Volume down + Power), connect it to the PC and run:

```bash
fastboot flash boot_a boot.img
fastboot flash super super.img
fastboot -S 700M flash userdata userdata.simg
fastboot reboot
```

`userdata` is sent in about 17 chunks and takes around 5 minutes.

### 4. First boot

Lenovo logo → GRUB → "Preparing Armada" → Wi-Fi and Steam setup. The first boot takes a
little longer. Then you are in Steam's Game Mode.

- **Display panel:** the TB321FU comes with a BOE or a CSOT panel, and the default boot
  entry is for BOE. If the screen stays black after GRUB, restart and pick the entry
  ending in **(CSOT panel)** in the GRUB menu (3 seconds after the Lenovo logo). If Game
  Mode comes up and touch works, make it the default from a terminal in Desktop Mode (or
  over SSH) with `sudo tb321fu-panel csot`; `sudo tb321fu-panel boe` goes back. To know
  your panel beforehand, run `adb shell getprop ro.vendor.display.paneltype` on stock
  Android: `1` is BOE.
- Desktop user: `armada`, password `armada`. Change it (`passwd` in a terminal in desktop mode).
- SSH is off by default; you can turn it on in desktop mode → **Armada Tools**.
- System updates come through Steam (Settings → System, software updates). They download in
  the background and apply at the next restart. If a new version does not start, pick the
  GRUB entry marked "(previous)".

### Troubleshooting

- **The tablet stays on the fastboot screen and fastboot stops responding after flashing:**
  choose *START* with the volume keys and press Power, or hold Power for ~15 seconds.
  The partitions are already written.
- **A fastboot command fails halfway:** run `fastboot reboot bootloader`, wait for the tablet
  to come back, then repeat only the failed command.
- **The screen stays blank at boot:** at the GRUB menu, pick the **"no DisplayPort, test"**
  entry for your panel. On some units the DisplayPort controller holds the display back while
  it waits for the USB-C port.

### Going back to Android

Use Lenovo's official rescue tool, **LMSA** (Lenovo Rescue and Smart Assistant): Rescue →
it downloads and flashes the stock ROM. If the tablet does not boot at all, see
[this XDA unbrick guide](https://xdaforums.com/t/guide-unbrick-lenovo-y700-tablet.4509297/).

## Building

Every push to `main` is built and signed by GitHub Actions and published as
`ghcr.io/enij90/armada-tb321fu:latest`, which installed tablets update from.

Same as upstream Armada (`just build`). The proprietary firmware is not stored in this
repository: the build downloads it from
[firmware-lenovo-tb321fu](https://github.com/enij90/firmware-lenovo-tb321fu)
and checks its SHA-256 (`build_files/tb321fu-firmware.env`). For offline builds, drop
`firmware-lenovo-tb321fu-<version>.tar.gz` into `build_files/`.

Device-specific parts:

- kernel patches `packages/kernel/patches/08xx-*` and DTS `packages/kernel/dts/sm8650-lenovo-tb321fu.dts`;
- device profile `system_files/usr/lib/armada/devices/lenovo-legion-tab.conf`;
- `tb321fu-*` services, UCM and WirePlumber configuration under `system_files/`;
- gamescope patch `0030` (EDID pixel clock above 655.35 MHz, needed for 165 Hz);
- Steam Remote Play hardware decoding shim, `packages/steam-v4l2-shim` (loaded only by Steam's `streaming_client`);
- InputPlumber profile and patch for the Legion G9, `armada-rgb` backend for its light strips;
- sensors from the Qualcomm Sensor Core (libssc), `packages/tb321fu-sensors`: motion sensors
  for InputPlumber and the light sensor for Steam (kernel patch `0827`).

## Credits

- **[GUF296](https://github.com/GUF296)**: the first Linux port for this tablet (Kubuntu).
  His kernel and device tree are the starting point of this work. From his tree come:
  - the Novatek NT36523 touch driver;
  - the Parade PS5169 redriver;
  - AudioReach secondary-TDM speaker support;
  - the CSOT panel driver;
  - the UEFI/GRUB boot chain;
  - the AW86937 haptics driver;
  - the camera drivers;
  - most of the firmware.
- **[Armada](https://github.com/armada-os/armada)**: the OS this is based on (its original README: [README-armada.md](README-armada.md)).
- **[ROCKNIX](https://github.com/ROCKNIX/distribution)**: SM8650 platform work and inline-rotation support for the display controller.

## License

Same as Armada (GPL-2.0-or-later); kernel patches follow the Linux kernel license.
The firmware in the separate repository is proprietary (see its README).
