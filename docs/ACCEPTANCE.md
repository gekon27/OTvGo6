# Hardware acceptance — RC1
Target: Samsung QE65Q80AA / Tizen 6.0. Record firmware, TizenBrew version, module ref and displayed version. Never record passwords, tokens or account identifiers.
1. Add diagnostics module; check actual sample playback and audio. EME probe is not a licence test.
2. Add RC module; verify version label and original site. If blocked before injection, capture only non-sensitive error.
3. Sign in normally; verify remote and IME. If website rejects browser, record rejection; do not bypass access restrictions.
4. Start entitled live channel, verify audio/video for 10 minutes, switch two channels with official interface, check full screen. CH keys optional if no matching DOM control.
5. Suspend/resume, close and reopen app, test official logout, restart and reinstall previous module. Report each PASS/FAIL/NOT RUN.
6. If licence or unsupported browser prevents playback, stop release; official app on supported device is fallback. Stable release requires hardware evidence; synthetic tests alone are insufficient.
