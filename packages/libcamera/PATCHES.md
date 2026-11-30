# Patches

Patches applied on top of BASE.env. Each entry's `source` is an upstream URL pinned
to a commit, or `armada` if it's original; a URL source with no `notes` is verbatim.
`notes` mean the file was modified.

- `patches/0001-libipa-camera_sensor_helper-add-the-lenovo-tb321fu-sensors.patch`
  source: armada
  upstream: local
  notes: Gain models follow GUF296's TB321FU sensor drivers (linear, 1024 = 1x) and the upstream ov13b10 driver (linear, 0x80 = 1x).

- `patches/0002-ipa-simple-lengthen-the-frame-in-low-light.patch`
  source: armada
  upstream: local
  notes: The simple pipeline never touched VBLANK, so the OV13B10 1080p mode stayed at 60 fps (16.6 ms exposure at most) and indoors the AGC sat at full gain. In low light the soft IPA now lengthens the frame down to 30 fps before raising the gain.

- `patches/0003-pipeline-simple-complete-soft-isp-requests-cancelled-on-stop.patch`
  source: armada
  upstream: local
  notes: SoftwareIsp::stop() returns queued output buffers as cancelled after the IPA has stopped; conversionOutputDone() left their requests waiting for metadata that never comes, so PipelineHandler::stop() asserted (queuedRequests_.empty()) and WirePlumber aborted when an app stopped a camera mid-frame. Cancelled buffers no longer wait for metadata, as in imageBufferReady(). Still unfixed upstream after v0.8.0.

- `patches/0004-ipa-simple-add-the-lenovo-tb321fu-sensor-tuning-files.patch`
  source: armada
  upstream: local
  notes: Black level and colour correction matrices for the five TB321FU camera modules (TXD ov13b10/sc820cs, LCE gc13a0/s5k4h7/sc202cs), read from the tablet's Android tuning files (demuxblklevel14_bps group 1, cc14_ipe group 4, indoor lux band). The soft ISP 0.7.1 reads only BlackLevel and Ccm from them. s5k4h7 has no kernel driver yet.
