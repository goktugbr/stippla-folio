//! Stippla: on which monitor the main window opens.
//!
//! The window-state plugin keeps size, place and maximised state
//! (venstertoestand.rs). This adds, before the window is shown:
//!
//! * once, a move from the primary monitor to the left-most other monitor
//!   (`.stippla-window.json` next to the state file remembers that it is done);
//! * the same monitor when nothing is saved or the saved monitor is gone
//!   (the plugin leaves that to Windows, which picks the primary one);
//! * a window saved maximised opens on that monitor. The plugin puts it at the
//!   place from before the last move, which can be on another monitor.
//!
//! `gizle_plugin` goes before the window-state plugin: restoring "maximised"
//! shows a hidden window for a moment, and cloaked nobody sees that.

mod kurallar;

use kurallar::{ekrani, karar, yeni_alan, Alan, Ekran, Karar};
use std::path::PathBuf;
use tauri::plugin::{Builder as PluginBuilder, TauriPlugin};
use tauri::{Manager, PhysicalPosition, PhysicalSize, Runtime, Window};
use tauri_plugin_window_state::AppHandleExt;

const ISARET: &str = ".stippla-window.json";

pub fn gizle_plugin<R: Runtime>() -> TauriPlugin<R> {
    PluginBuilder::new("stippla-gizle")
        .on_window_ready(|pencere| {
            if pencere.label() == "main" {
                crate::stippla_pencere::gizle(&pencere, true);
            }
        })
        .build()
}

/// `kayitli`: this instance has a saved state. A torn-off tab has none and only
/// gets the default monitor. Register after the window-state plugin.
pub fn yerlestir_plugin<R: Runtime>(kayitli: bool) -> TauriPlugin<R> {
    PluginBuilder::new("stippla-yerlesim")
        .on_window_ready(move |pencere| {
            if pencere.label() != "main" {
                return;
            }
            if let Err(e) = yerlestir(&pencere, kayitli) {
                log::warn!("[window-place] {e}");
            }
        })
        .build()
}

fn ekranlar<R: Runtime>(pencere: &Window<R>) -> tauri::Result<Vec<Ekran>> {
    let birincil = pencere.primary_monitor()?.map(|m| *m.position());
    Ok(pencere
        .available_monitors()?
        .iter()
        .map(|m| {
            let (k, b, c) = (m.position(), m.size(), m.work_area());
            Ekran {
                tam: Alan::new(k.x, k.y, b.width as i32, b.height as i32),
                calisma: Alan::new(c.position.x, c.position.y, c.size.width as i32, c.size.height as i32),
                olcek: m.scale_factor(),
                birincil: Some(*k) == birincil,
            }
        })
        .collect())
}

/// The state file of the plugin, before this session writes it.
fn kayit(yol: &PathBuf) -> Option<(Alan, bool)> {
    let veri: serde_json::Value = serde_json::from_slice(&std::fs::read(yol).ok()?).ok()?;
    let ana = veri.get("main")?;
    let sayi = |ad: &str| ana.get(ad)?.as_i64().map(|n| n as i32);
    let alan = Alan::new(sayi("x")?, sayi("y")?, sayi("width")?, sayi("height")?);
    (alan.en > 0 && alan.boy > 0).then(|| (alan, ana.get("maximized").and_then(|b| b.as_bool()).unwrap_or(false)))
}

fn yerlestir<R: Runtime>(pencere: &Window<R>, kayitli: bool) -> tauri::Result<()> {
    let ekranlar = ekranlar(pencere)?;
    let (mut eski, mut isaret) = (None, None);
    if kayitli {
        let app = pencere.app_handle();
        // A state file with an absolute path (OPDS_DATA_DIR) replaces the folder.
        let dosya = app.path().app_config_dir()?.join(app.filename());
        eski = kayit(&dosya);
        isaret = Some(dosya.with_file_name(ISARET));
    }
    let tasindi = isaret.as_ref().is_some_and(|y| y.exists());
    let sonuc = karar(eski, &ekranlar, tasindi);
    let buyuk = eski.is_some_and(|(_, b)| b);
    match sonuc {
        Karar::Kalsin => {}
        Karar::Tasi(i) => tasi(pencere, eski, &ekranlar, i, buyuk)?,
        Karar::Buyuk(i) => {
            let (k, b) = (pencere.outer_position()?, pencere.outer_size()?);
            let simdi = Alan::new(k.x, k.y, b.width as i32, b.height as i32);
            if ekrani(&simdi, &ekranlar) != Some(i) {
                tasi(pencere, eski, &ekranlar, i, true)?;
            }
        }
    }
    // With one monitor there is nothing to move to yet: keep it for later.
    if let Some(yol) = isaret.filter(|_| !tasindi && ekranlar.len() > 1) {
        if let Some(klasor) = yol.parent() {
            std::fs::create_dir_all(klasor)?;
        }
        std::fs::write(yol, b"{\"movedOffPrimary\":true}\n")?;
    }
    Ok(())
}

fn tasi<R: Runtime>(
    pencere: &Window<R>,
    eski: Option<(Alan, bool)>,
    ekranlar: &[Ekran],
    i: usize,
    buyuk: bool,
) -> tauri::Result<()> {
    let hedef = &ekranlar[i];
    let (en, boy, olcek) = match eski {
        // Unknown scale of a monitor that is gone: keep the pixels.
        Some((a, _)) => (a.en, a.boy, ekrani(&a, ekranlar).map_or(hedef.olcek, |e| ekranlar[e].olcek)),
        None => {
            let b = pencere.inner_size()?;
            (b.width as i32, b.height as i32, pencere.scale_factor()?)
        }
    };
    let yeni = yeni_alan(en, boy, olcek, hedef);
    // First the monitor, then the size: moving to another scale resizes too.
    pencere.set_position(PhysicalPosition::new(yeni.x, yeni.y))?;
    pencere.set_size(PhysicalSize::new(yeni.en as u32, yeni.boy as u32))?;
    pencere.set_position(PhysicalPosition::new(yeni.x, yeni.y))?;
    if buyuk {
        pencere.maximize()?;
    }
    Ok(())
}
