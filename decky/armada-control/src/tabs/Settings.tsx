import { toaster } from "@decky/api";
import { PanelSection } from "@decky/ui";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  getBottomScreenActive,
  getConfig,
  restartGameMode,
  setBottomScreenBrightness as applyBottomScreenBrightness,
  setBottomScreenBrightnessSync as applyBottomScreenBrightnessSync,
  setBottomScreenEnabled as applyBottomScreenEnabled,
  setChargingSpeed as applyChargingSpeed,
  setDesktopMode as applyDesktopMode,
  setMtpEnabled as applyMtpEnabled,
  setScreenFlip as applyScreenFlip,
  setSshEnabled as applySshEnabled,
  setSwipeGesturesEnabled as applySwipeGesturesEnabled,
} from "../backend";
import { ArmadaConfirmModal } from "../components/ArmadaModalRoot";
import { ConfigSection } from "../components/ConfigSection";
import { showArmadaModal } from "../components/modalFocusView";
import type { ConfigSectionState } from "../hooks/useConfigSection";
import { hasExperimentalConfig } from "../lib/configSections";
import { NotchSliderEdit, SectionDescription, SelectEdit, SliderEdit, ToggleRow } from "../components/widgets";
import { useDebouncedApply } from "../hooks/useDebouncedApply";
import { t, translateLabel } from "../i18n";
import { createConfigMutation, markConfigFieldChange } from "../lib/configMutation";
import type { AboutConfig, ChargingSpeed, Config } from "../types";

const CHARGING_SPEEDS: readonly ChargingSpeed[] = ["bypass", "slow", "fast"];

const saveMtpEnabled = createConfigMutation("mtpEnabled", applyMtpEnabled, { read: getConfig });
const saveBottomScreenEnabled = createConfigMutation("bottomScreenEnabled", applyBottomScreenEnabled, { read: getConfig });
const saveBottomScreenBrightnessSync = createConfigMutation("bottomScreenBrightnessSync", applyBottomScreenBrightnessSync, { read: getConfig });
const saveDesktopMode = createConfigMutation("desktopMode", applyDesktopMode, { read: getConfig });
const saveSshEnabled = createConfigMutation("sshEnabled", applySshEnabled, { read: getConfig });
const saveSwipeGesturesEnabled = createConfigMutation("swipeGesturesEnabled", applySwipeGesturesEnabled, { read: getConfig, optimistic: false });

export function SshSetting({ config, setConfig }: {
  config: Config & Pick<AboutConfig, "sshEnabled">;
  setConfig: Dispatch<SetStateAction<Config | null>>;
}) {
  return <ToggleRow label={t("settings.enableSsh")} value={config.sshEnabled} onChange={(enabled) => saveSshEnabled(config, setConfig, enabled)} />;
}

export function Settings({ config, setConfig, state, ssh }: {
  config: Config;
  state: ConfigSectionState;
  ssh: ReactNode;
  setConfig: Dispatch<SetStateAction<Config | null>>;
}) {
  const [swipeGesturesSaving, setSwipeGesturesSaving] = useState(false);
  const [screenFlipSaving, setScreenFlipSaving] = useState(false);
  const updateChargingSpeed = useDebouncedApply(
    async () => (await getConfig()).chargingSpeed?.speed ?? "fast",
    (speed) => setConfig((current) => current ? { ...current, chargingSpeed: { supported: true, speed } } : current),
    applyChargingSpeed,
    t("settings.chargingSpeedError"),
    400,
  );
  const setChargingSpeed = (index: number) => {
    const speed = CHARGING_SPEEDS[index];
    if (!speed || speed === config.chargingSpeed?.speed) return;
    markConfigFieldChange(setConfig, "chargingSpeed");
    updateChargingSpeed(speed);
  };
  // Flipping also reverses the gyro, so both fields come back from the backend.
  const setScreenFlip = async (flipped: boolean) => {
    if (screenFlipSaving || flipped === config.screenFlip?.flipped) return;
    setScreenFlipSaving(true);
    try {
      const applied = await applyScreenFlip(flipped);
      markConfigFieldChange(setConfig, "screenFlip");
      markConfigFieldChange(setConfig, "gyro");
      setConfig((current) => (current
        ? { ...current, screenFlip: { supported: true, flipped: applied.flipped }, gyro: applied.gyro }
        : current));
      showArmadaModal(
        <ArmadaConfirmModal
          title={t("compatibility.restartGameMode")}
          description={t("compatibility.restartGameModeDescription")}
          confirmText={t("compatibility.restartGameMode")}
          cancelText={t("common.later")}
          closeBeforeConfirm
          onConfirm={() => { void restartGameMode(); }}
        />,
      );
    } catch (error) {
      toaster.toast({ title: t("settings.screenFlipError"), body: String(error) });
    } finally {
      setScreenFlipSaving(false);
    }
  };
  const updateBottomScreenBrightness = useDebouncedApply(
    async () => (await getConfig()).bottomScreenBrightness,
    (value) => setConfig((current) => current ? { ...current, bottomScreenBrightness: value } : current),
    applyBottomScreenBrightness,
    t("settings.bottomScreenBrightnessError"),
    150,
  );
  const setBottomScreenBrightness = (value: number) => {
    markConfigFieldChange(setConfig, "bottomScreenBrightness");
    updateBottomScreenBrightness(value);
  };

  useEffect(() => {
    if (!config.bottomScreenBrightnessSupported) return;
    let cancelled = false;
    const refresh = async () => {
      try {
        const active = await getBottomScreenActive();
        if (!cancelled) {
          markConfigFieldChange(setConfig, "bottomScreenActive");
          setConfig((current) => current && current.bottomScreenActive !== active
            ? { ...current, bottomScreenActive: active } : current);
        }
      } catch (error) {
        if (!cancelled) setConfig((current) => current && current.bottomScreenActive
          ? { ...current, bottomScreenActive: false } : current);
      }
    };
    void refresh();
    const timer = window.setInterval(refresh, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [config.bottomScreenBrightnessSupported, setConfig]);

  const setMtpEnabled = (enabled: boolean) => saveMtpEnabled(config, setConfig, enabled);
  const setSwipeGesturesEnabled = async (enabled: boolean) => {
    if (swipeGesturesSaving) return;
    setSwipeGesturesSaving(true);
    try {
      await saveSwipeGesturesEnabled(config, setConfig, enabled, (error) => {
        toaster.toast({ title: t("settings.swipeGesturesError"), body: String(error) });
      });
    } finally {
      setSwipeGesturesSaving(false);
    }
  };
  const setBottomScreenEnabled = (enabled: boolean) => saveBottomScreenEnabled(config, setConfig, enabled, (error) => {
    toaster.toast({ title: t("settings.bottomScreenError"), body: String(error) });
  });
  const setBottomScreenBrightnessSync = (enabled: boolean) => saveBottomScreenBrightnessSync(config, setConfig, enabled, (error) => {
    toaster.toast({ title: t("settings.syncBrightnessError"), body: String(error) });
  });
  const setDesktopMode = (value: string) => saveDesktopMode(config, setConfig, value, (error) => {
    toaster.toast({ title: t("settings.desktopModeError"), body: String(error) });
  });


  return (
    <>
      <PanelSection title={t("settings.general")}>
        {ssh}
        <ConfigSection config={config} state={state} loaded={hasExperimentalConfig} compact>
          {current => <>
            <ToggleRow
              label={t("settings.usbFileTransfer")}
              description={current.mtpEnabled ? t("settings.enabledUntilShutdown") : t("settings.usbDescription")}
              value={current.mtpEnabled}
              onChange={setMtpEnabled}
            />
            <ToggleRow
              label={t("settings.swipeGestures")}
              description={t("settings.swipeGesturesDescription")}
              value={current.swipeGesturesEnabled}
              disabled={swipeGesturesSaving}
              onChange={setSwipeGesturesEnabled}
              bottomSeparator={current.screenFlip?.supported || current.chargingSpeed?.supported ? "standard" : "none"}
            />
            {current.screenFlip?.supported ? (
              <ToggleRow
                label={t("settings.screenFlip")}
                description={t("settings.screenFlipDescription")}
                value={current.screenFlip.flipped}
                disabled={screenFlipSaving}
                onChange={setScreenFlip}
                bottomSeparator={current.chargingSpeed?.supported ? "standard" : "none"}
              />
            ) : null}
            {current.chargingSpeed?.supported ? (
              <NotchSliderEdit
                label={t("settings.chargingSpeed")}
                description={t("settings.chargingSpeedDescription")}
                value={CHARGING_SPEEDS.indexOf(current.chargingSpeed.speed)}
                labels={[t("settings.chargingSpeedBypass"), t("settings.chargingSpeedSlow"), t("settings.chargingSpeedFast")]}
                onChange={setChargingSpeed}
                bottomSeparator="none"
              />
            ) : null}
          </>}
        </ConfigSection>
      </PanelSection>
      {(config.desktopModes?.length || 0) > 1 ? (
        <PanelSection title={t("settings.desktopMode")}>
          <SectionDescription>{t("settings.desktopDescription")}</SectionDescription>
          <SelectEdit
            bottomSeparator="none"
            value={config.desktopMode || "desktop"}
            options={(config.desktopModes || []).map((option) => ({ ...option, label: translateLabel(option.label) }))}
            onChange={setDesktopMode}
          />
        </PanelSection>
      ) : null}
      {config.bottomScreenSupported ? (
        <PanelSection title={t("settings.dualScreenTitle")}>
          <SectionDescription>{t("settings.dualScreenDescription")}</SectionDescription>
          <ToggleRow
            bottomSeparator={config.bottomScreenBrightnessSupported && config.bottomScreenActive ? "standard" : "none"}
            label={t("settings.bottomScreen")}
            description={t("settings.bottomScreenDescription")}
            value={!!config.bottomScreenEnabled}
            onChange={setBottomScreenEnabled}
          />
          {config.bottomScreenBrightnessSupported && config.bottomScreenActive ? (
            <ToggleRow
              bottomSeparator={config.bottomScreenBrightnessSync ? "none" : "standard"}
              label={t("settings.syncBrightness")}
              description={t("settings.syncBrightnessDescription")}
              value={!!config.bottomScreenBrightnessSync}
              onChange={setBottomScreenBrightnessSync}
            />
          ) : null}
          {config.bottomScreenBrightnessSupported && config.bottomScreenActive && !config.bottomScreenBrightnessSync ? (
            <SliderEdit
              label={t("settings.bottomScreenBrightness")}
              value={config.bottomScreenBrightness ?? 0}
              bottomSeparator="none"
              min={0}
              max={100}
              step={1}
              onChange={setBottomScreenBrightness}
            />
          ) : null}
        </PanelSection>
      ) : null}
    </>
  );
}
