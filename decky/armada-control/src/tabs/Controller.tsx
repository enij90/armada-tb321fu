import { toaster } from "@decky/api";
import { useRef, useState } from "react";
import { PanelSection } from "@decky/ui";
import type { Dispatch, SetStateAction } from "react";
import { getControllerConfig, restartGameMode, setGyroEnabled as applyGyroEnabled, setGyroOrientation as applyGyroOrientation, setControllerType as applyControllerType, setScreenFlip as applyScreenFlip } from "../backend";
import { ArmadaConfirmModal } from "../components/ArmadaModalRoot";
import { showArmadaModal } from "../components/modalFocusView";
import { openCalibration } from "../components/Calibration";
import { ButtonRow, ReadOnlyRow, SectionDescription, SelectEdit, ToggleRow } from "../components/widgets";
import { getCurrentLocale, t, translateLabel } from "../i18n";
import { createConfigMutation, markConfigFieldChange } from "../lib/configMutation";
import type { Config, ControllerConfig, GyroOrientation } from "../types";

const saveGyro = createConfigMutation("gyro", async (gyro) => ({ ...gyro, enabled: await applyGyroEnabled(gyro.enabled) }), { optimistic: false, read: getControllerConfig });
const saveGyroOrientation = createConfigMutation("gyro", async (gyro) => ({ ...gyro, orientation: await applyGyroOrientation(gyro.orientation) }), { optimistic: false, read: getControllerConfig });
const saveControllerType = createConfigMutation("controllerType", applyControllerType, { read: getControllerConfig });

export function Controller({ config, setConfig }: {
  config: Config & ControllerConfig;
  setConfig: Dispatch<SetStateAction<Config | null>>;
}) {
  const [gyroSaving, setGyroSaving] = useState(false);
  const gyroPending = useRef(false);
  const updateGyro = async (value: ControllerConfig["gyro"], save: typeof saveGyro) => {
    if (gyroPending.current) return;
    gyroPending.current = true;
    setGyroSaving(true);
    try {
      await save(config, setConfig, value, (error) => {
        toaster.toast({ title: t("settings.gyroError"), body: String(error) });
      });
    } finally {
      gyroPending.current = false;
      setGyroSaving(false);
    }
  };
  const setGyroEnabled = (enabled: boolean) => updateGyro({ ...config.gyro, enabled }, saveGyro);
  const setGyroOrientation = (orientation: GyroOrientation) => updateGyro({ ...config.gyro, orientation }, saveGyroOrientation);
  const setControllerType = (value: string) => saveControllerType(config, setConfig, value);
  const [screenFlipSaving, setScreenFlipSaving] = useState(false);
  // Flipping also reverses the gyro, so both fields come back from the backend.
  const setScreenFlip = async (flipped: boolean) => {
    if (screenFlipSaving || gyroPending.current || flipped === config.screenFlip?.flipped) return;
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
  const calibratedAt = config.calibratedAt ? new Date(config.calibratedAt) : null;
  const calibratedDate = calibratedAt && Number.isFinite(calibratedAt.getTime())
    ? new Intl.DateTimeFormat(getCurrentLocale(), { dateStyle: "medium" }).format(calibratedAt)
    : config.hasCalibration === false ? t("common.never") : t("common.unknown");
  const startCalibration = () => openCalibration((state) => {
    markConfigFieldChange(setConfig, "calibratedAt");
    markConfigFieldChange(setConfig, "hasCalibration");
    setConfig((current) => current ? { ...current, calibratedAt: state.calibratedAt ?? null, hasCalibration: state.hasCalibration ?? state.saved ?? !!state.calibratedAt } : current);
  });

  return (
    <>
      <PanelSection title={t("controller.emulationTitle")}>
        <SectionDescription>{t("controller.emulationDescription")}</SectionDescription>
        <SelectEdit
          label={t("settings.emulation")}
          value={config.controllerType || "deck-uhid"}
          options={(config.controllerTypes || []).map((option) => ({ ...option, label: translateLabel(option.label) }))}
          onChange={setControllerType}
        />
        <ButtonRow layout="below" onClick={startCalibration}>{t("calibration.start")}</ButtonRow>
        <ReadOnlyRow bottomSeparator="none" label={t("controller.lastCalibrated")} description={calibratedDate} />
      </PanelSection>
      {config.gyro.supported ? <PanelSection title={t("controller.gyroTitle")}>
        <ToggleRow bottomSeparator={config.gyro.enabled ? "standard" : "none"} label={t("settings.enableGyro")} value={config.gyro.enabled} disabled={gyroSaving} onChange={setGyroEnabled} />
        {config.gyro.enabled ? <SelectEdit bottomSeparator="none"
          label={t("settings.gyroOrientation")}
          value={config.gyro.orientation}
          options={[
            { data: "default", label: t("settings.gyroOrientationDefault") },
            { data: "pitch-roll", label: t("settings.gyroOrientationPitchRoll") },
            { data: "pitch-yaw", label: t("settings.gyroOrientationPitchYaw") },
            { data: "roll-yaw", label: t("settings.gyroOrientationRollYaw") },
            ...(config.gyro.orientation === "custom" ? [{ data: "custom", label: t("settings.gyroOrientationCustom") }] : []),
          ]}
          disabled={gyroSaving}
          onChange={setGyroOrientation}
        /> : null}
      </PanelSection> : null}
      {config.screenFlip?.supported ? <PanelSection title={t("settings.screenFlip")}>
        <ToggleRow
          bottomSeparator="none"
          label={t("settings.screenFlip")}
          description={t("settings.screenFlipDescription")}
          value={config.screenFlip.flipped}
          disabled={screenFlipSaving || gyroSaving}
          onChange={setScreenFlip}
        />
      </PanelSection> : null}
    </>
  );
}
