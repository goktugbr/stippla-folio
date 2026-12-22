//! Stippla: the main window appears once, filled, in the theme colour, with a
//! sharp small and big icon. Frontend side: js/stippla/acilis.js.
//!
//! The window is shown cloaked (DWM): Windows treats it as shown, so WebView2
//! paints, but nothing is on screen yet. The frontend uncloaks it after its
//! first frames; a timer does it when that message never comes.
use tauri::utils::config::Color;

/// bg token of the design: dark #1C1C1E, light #FFFFFF.
pub fn zemin_rengi(koyu: bool) -> Color {
    if koyu {
        Color(0x1c, 0x1c, 0x1e, 0xff)
    } else {
        Color(0xff, 0xff, 0xff, 0xff)
    }
}

/// Does Windows use the dark app theme now? The saved choice in the app follows
/// from the frontend (`stippla_zemin`) before the window is shown.
#[cfg(windows)]
pub fn sistem_koyu() -> bool {
    use windows_sys::Win32::System::Registry::{RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_DWORD};
    let genis = |s: &str| s.encode_utf16().chain(std::iter::once(0)).collect::<Vec<u16>>();
    let anahtar = genis("Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize");
    let ad = genis("AppsUseLightTheme");
    let mut deger: u32 = 1;
    let mut boyut = std::mem::size_of::<u32>() as u32;
    let sonuc = unsafe {
        RegGetValueW(
            HKEY_CURRENT_USER,
            anahtar.as_ptr(),
            ad.as_ptr(),
            RRF_RT_REG_DWORD,
            std::ptr::null_mut(),
            (&mut deger as *mut u32).cast(),
            &mut boyut,
        )
    };
    sonuc == 0 && deger == 0
}
#[cfg(not(windows))]
pub fn sistem_koyu() -> bool {
    false
}

/// Cloak (or uncloak) a window: shown for Windows, invisible for the user.
#[cfg(windows)]
pub fn gizle<R: tauri::Runtime>(pencere: &tauri::Window<R>, gizli: bool) {
    use windows_sys::Win32::Graphics::Dwm::{DwmSetWindowAttribute, DWMWA_CLOAK};
    if let Ok(hwnd) = pencere.hwnd() {
        let deger: i32 = gizli.into();
        unsafe {
            DwmSetWindowAttribute(hwnd.0, DWMWA_CLOAK as u32, (&deger as *const i32).cast(), 4);
        }
    }
}

#[cfg(not(windows))]
pub fn gizle<R: tauri::Runtime>(_pencere: &tauri::Window<R>, _gizli: bool) {}

/// Safety net when the frontend never reports its first frame. Longer than the
/// limit in acilis.js (4 s): on a slow start the window must not open empty.
#[cfg(all(desktop, windows))]
const YEDEK_MS: u64 = 5000;

/// `window.show()`, without an empty first frame.
#[cfg(desktop)]
pub fn goster(pencere: &tauri::WebviewWindow) -> tauri::Result<()> {
    #[cfg(windows)]
    {
        let kopya = pencere.as_ref().window();
        gizle(&kopya, true);
        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_millis(YEDEK_MS));
            gizle(&kopya, false);
        });
    }
    let sonuc = pencere.show();
    #[cfg(windows)]
    {
        if sonuc.is_err() {
            gizle(&pencere.as_ref().window(), false);
        }
        if pencere.is_maximized().unwrap_or(false) {
            yeri_bildir(pencere);
        }
    }
    sonuc
}

/// Report the place of a maximised window once more. The window-state plugin
/// learns it only from move events, and stippla_yerlesim moves the window before
/// that plugin listens; without this it would save the old monitor on close.
#[cfg(windows)]
fn yeri_bildir(pencere: &tauri::WebviewWindow) {
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        SendMessageW, SWP_NOACTIVATE, SWP_NOSIZE, SWP_NOZORDER, WINDOWPOS, WM_WINDOWPOSCHANGED,
    };
    let (Ok(hwnd), Ok(yer)) = (pencere.hwnd(), pencere.outer_position()) else { return };
    let bilgi = WINDOWPOS {
        hwnd: hwnd.0,
        hwndInsertAfter: std::ptr::null_mut(),
        x: yer.x,
        y: yer.y,
        cx: 0,
        cy: 0,
        flags: SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE,
    };
    unsafe {
        SendMessageW(hwnd.0, WM_WINDOWPOSCHANGED, 0, (&bilgi as *const WINDOWPOS) as isize);
    }
}

/// The first frames are painted: make the window visible.
#[tauri::command]
pub fn stippla_ilk_kare(window: tauri::WebviewWindow) {
    #[cfg(windows)]
    {
        // Let the compositor take in the painted page before it is on screen.
        unsafe {
            windows_sys::Win32::Graphics::Dwm::DwmFlush();
            windows_sys::Win32::Graphics::Dwm::DwmFlush();
        }
        gizle(&window.as_ref().window(), false);
    }
    #[cfg(not(windows))]
    let _ = window;
}

/// Window background behind the page, for the theme in use.
#[tauri::command]
pub fn stippla_zemin(window: tauri::WebviewWindow, koyu: bool) {
    #[cfg(desktop)]
    let _ = window.set_background_color(Some(zemin_rengi(koyu)));
    #[cfg(mobile)]
    let _ = (window, koyu);
}

/// Small and big window icon (WM_SETICON) from the icon in the exe, each in the
/// size this monitor needs. `set_icon` of the runtime only sets the small one.
#[cfg(windows)]
pub fn simgeler(pencere: &tauri::WebviewWindow) {
    use windows_sys::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows_sys::Win32::UI::HiDpi::{GetDpiForWindow, GetSystemMetricsForDpi};
    use windows_sys::Win32::UI::WindowsAndMessaging::{
        LoadImageW, SendMessageW, ICON_BIG, ICON_SMALL, IMAGE_ICON, SM_CXICON, SM_CXSMICON,
        WM_SETICON,
    };
    /// Resource id that tauri-build gives the exe icon.
    const EXE_SIMGESI: usize = 32512;
    let Ok(hwnd) = pencere.hwnd() else { return };
    unsafe {
        let dpi = GetDpiForWindow(hwnd.0).max(96);
        for (tur, olcu) in [(ICON_SMALL, SM_CXSMICON), (ICON_BIG, SM_CXICON)] {
            let boy = GetSystemMetricsForDpi(olcu, dpi);
            let simge = LoadImageW(
                GetModuleHandleW(std::ptr::null()),
                EXE_SIMGESI as *const u16,
                IMAGE_ICON,
                boy,
                boy,
                0,
            );
            if !simge.is_null() {
                SendMessageW(hwnd.0, WM_SETICON, tur as usize, simge as isize);
            }
        }
    }
}
