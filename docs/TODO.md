# TODO

## Updater Plugin

- [ ] Generate signing keypair (`tauri signer generate`)
- [ ] Add `pubkey` to `plugins.updater` config in `tauri.conf.json`
- [ ] Add update endpoint URL to `plugins.updater.endpoints`
- [ ] Uncomment `tauri_plugin_updater` registration in `src-tauri/src/lib.rs`
- [ ] Re-add `"updater:default"` to `src-tauri/capabilities/default.json`
- [ ] Store private key as `TAURI_SIGNING_PRIVATE_KEY` secret in GitHub Actions
