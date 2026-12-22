//! Stippla: the folder with the settings shared by all Stippla apps
//! (theme.json, language.json). Frontend side: js/stippla/studio-ayari.js.
use std::path::{Path, PathBuf};

/// The nearest folder above the exe that holds theme.json; otherwise the folder
/// that Stippla Studio registered. None: Folio runs on its own.
fn klasor_bul(
    exe: Option<&Path>,
    kayitli: Option<&str>,
    dosya_var: impl Fn(&Path) -> bool,
    klasor_var: impl Fn(&Path) -> bool,
) -> Option<PathBuf> {
    let ustten = exe.and_then(|e| e.ancestors().skip(1).find(|k| dosya_var(&k.join("theme.json"))));
    ustten.map(Path::to_path_buf).or_else(|| {
        let kok = PathBuf::from(kayitli?.trim());
        (kok.is_absolute() && klasor_var(&kok)).then_some(kok)
    })
}

/// `Root` under HKCU\Software\Stippla Studio, written by Stippla Studio.
#[cfg(target_os = "windows")]
fn kayitli_kok() -> Option<String> {
    use windows_sys::Win32::System::Registry::HKEY_CURRENT_USER;
    crate::standaard_app::lees_tekst(HKEY_CURRENT_USER, "Software\\Stippla Studio", Some("Root"))
}
#[cfg(not(target_os = "windows"))]
fn kayitli_kok() -> Option<String> {
    None
}

#[tauri::command(async)]
pub fn stippla_studio_klasoru() -> Option<String> {
    let exe = std::env::current_exe().ok();
    klasor_bul(exe.as_deref(), kayitli_kok().as_deref(), Path::is_file, Path::is_dir)
        .map(|k| k.to_string_lossy().into_owned())
}

#[cfg(all(test, target_os = "windows"))]
mod tests {
    use super::klasor_bul;
    use std::path::{Path, PathBuf};

    const EXE: &str = r"E:\Studio\Apps\Folio\open-pdf-studio.exe";

    /// `temalar`: the folders with a theme.json. Only F:\Kayitli exists as a folder.
    fn bul(temalar: &[&str], kayitli: Option<&str>) -> Option<PathBuf> {
        klasor_bul(
            Some(Path::new(EXE)),
            kayitli,
            |d| temalar.iter().any(|k| d == Path::new(k).join("theme.json")),
            |k| k == Path::new(r"F:\Kayitli"),
        )
    }

    #[test]
    fn en_yakin_theme_json_kazanir() {
        let kok = Some(PathBuf::from(r"E:\Studio"));
        assert_eq!(bul(&[r"E:\Studio"], None), kok);
        assert_eq!(bul(&[r"E:\Studio"], Some(r"F:\Kayitli")), kok);
        assert_eq!(bul(&[r"E:\", r"E:\Studio"], None), kok);
    }

    #[test]
    fn yoksa_kayitli_klasor_o_da_yoksa_hicbiri() {
        assert_eq!(bul(&[], Some(r"F:\Kayitli")), Some(PathBuf::from(r"F:\Kayitli")));
        for kayitli in [None, Some(""), Some(r"F:\Silinmis"), Some("Kayitli")] {
            assert_eq!(bul(&[], kayitli), None);
        }
    }
}
