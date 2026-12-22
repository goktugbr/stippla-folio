//! Pure rules for placing the main window; only `std`, so the tests also run
//! on their own: `rustc --edition 2021 --test src/stippla_yerlesim/kurallar.rs`

/// Rectangle in physical screen pixels.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Alan {
    pub x: i32,
    pub y: i32,
    pub en: i32,
    pub boy: i32,
}

impl Alan {
    pub fn new(x: i32, y: i32, en: i32, boy: i32) -> Self {
        Self { x, y, en, boy }
    }
    fn ortak(&self, b: &Alan) -> i64 {
        let kenar = |a0: i32, a: i32, b0: i32, b: i32| {
            ((a0 as i64 + a as i64).min(b0 as i64 + b as i64) - (a0 as i64).max(b0 as i64)).max(0)
        };
        kenar(self.x, self.en, b.x, b.en) * kenar(self.y, self.boy, b.y, b.boy)
    }
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Ekran {
    pub tam: Alan,
    pub calisma: Alan,
    pub olcek: f64,
    pub birincil: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Karar {
    /// The window-state plugin (and its on-screen check) already did it right.
    Kalsin,
    /// Put the window in the middle of this monitor.
    Tasi(usize),
    /// Saved maximised on this monitor: make sure it opens there.
    Buyuk(usize),
}

/// Space left round a window that is put on another monitor.
const KENAR: i32 = 16;

/// The monitor that shows most of the window; `None` when that monitor is gone.
pub fn ekrani(pencere: &Alan, ekranlar: &[Ekran]) -> Option<usize> {
    (0..ekranlar.len())
        .map(|i| (pencere.ortak(&ekranlar[i].tam), i))
        .filter(|(pay, _)| *pay > 0)
        .max_by_key(|(pay, i)| (*pay, std::cmp::Reverse(*i)))
        .map(|(_, i)| i)
}

fn en_soldaki_ikincil(ekranlar: &[Ekran]) -> Option<usize> {
    (0..ekranlar.len())
        .filter(|&i| !ekranlar[i].birincil && ekranlar[i].calisma.en > 0 && ekranlar[i].calisma.boy > 0)
        .min_by_key(|&i| (ekranlar[i].tam.x, ekranlar[i].tam.y))
}

/// `kayit`: saved rectangle and whether it was maximised. `tasindi`: the
/// one-time move away from the primary monitor is done; from then on the saved
/// place counts, also when that is the primary monitor.
pub fn karar(kayit: Option<(Alan, bool)>, ekranlar: &[Ekran], tasindi: bool) -> Karar {
    let hedef = en_soldaki_ikincil(ekranlar);
    let yer = kayit.and_then(|(alan, _)| ekrani(&alan, ekranlar));
    match (yer, hedef) {
        (None, Some(h)) => Karar::Tasi(h),
        (Some(i), Some(h)) if !tasindi && ekranlar[i].birincil => Karar::Tasi(h),
        (Some(i), _) if kayit.is_some_and(|(_, buyuk)| buyuk) => Karar::Buyuk(i),
        _ => Karar::Kalsin,
    }
}

/// Same apparent size on the new monitor, in the middle, never larger than it.
pub fn yeni_alan(en: i32, boy: i32, eski_olcek: f64, hedef: &Ekran) -> Alan {
    let c = hedef.calisma;
    let oran = if eski_olcek > 0.0 { hedef.olcek / eski_olcek } else { 1.0 };
    let sigdir = |n: i32, sinir: i32| ((n as f64 * oran).round() as i32).min(sinir - 2 * KENAR).max(1);
    let (en, boy) = (sigdir(en, c.en), sigdir(boy, c.boy));
    Alan::new(c.x + (c.en - en) / 2, c.y + (c.boy - boy) / 2, en, boy)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ekran(x: i32, en: i32, boy: i32, olcek: f64, birincil: bool) -> Ekran {
        Ekran { tam: Alan::new(x, 0, en, boy), calisma: Alan::new(x, 0, en, boy - 48), olcek, birincil }
    }
    /// Primary in the middle, one monitor right of it, a portrait one left.
    fn masa() -> Vec<Ekran> {
        vec![ekran(0, 2560, 1600, 1.5, true), ekran(2560, 1920, 1080, 1.0, false), ekran(-1080, 1080, 1920, 1.0, false)]
    }
    const BIRINCILDE: Alan = Alan { x: 342, y: 342, en: 1800, boy: 1200 };
    const SAGDA: Alan = Alan { x: 2700, y: 50, en: 1200, boy: 800 };

    #[test]
    fn birincildeki_kayit_bir_kez_sola_tasinir() {
        assert_eq!(karar(Some((BIRINCILDE, false)), &masa(), false), Karar::Tasi(2));
        assert_eq!(karar(Some((BIRINCILDE, true)), &masa(), false), Karar::Tasi(2));
        assert_eq!(karar(Some((BIRINCILDE, false)), &masa(), true), Karar::Kalsin);
    }
    #[test]
    fn ikincildeki_kayit_oldugu_yerde_kalir() {
        assert_eq!(karar(Some((SAGDA, false)), &masa(), false), Karar::Kalsin);
        assert_eq!(karar(Some((SAGDA, false)), &masa(), true), Karar::Kalsin);
    }
    #[test]
    fn kayit_yoksa_ya_da_ekrani_yoksa_ikincile_gider() {
        assert_eq!(karar(None, &masa(), false), Karar::Tasi(2));
        assert_eq!(karar(None, &masa(), true), Karar::Tasi(2));
        let solsuz = &masa()[..2];
        assert_eq!(karar(Some((Alan::new(-1000, 100, 900, 800), false)), solsuz, true), Karar::Tasi(1));
    }
    #[test]
    fn tek_ekranda_bir_sey_yapilmaz() {
        let tek = &masa()[..1];
        assert_eq!(karar(None, tek, false), Karar::Kalsin);
        assert_eq!(karar(Some((BIRINCILDE, false)), tek, false), Karar::Kalsin);
        assert_eq!(karar(Some((SAGDA, false)), tek, true), Karar::Kalsin);
        assert_eq!(karar(None, &[], true), Karar::Kalsin);
    }
    #[test]
    fn buyutulmus_pencere_kendi_ekraninda_acilir() {
        // A maximised window sticks out a few pixels on every side.
        let buyuk = Alan::new(2552, -8, 1200, 800);
        assert_eq!(karar(Some((buyuk, true)), &masa(), true), Karar::Buyuk(1));
        assert_eq!(karar(Some((BIRINCILDE, true)), &masa(), true), Karar::Buyuk(0));
    }
    #[test]
    fn boyut_olcege_uyar_ve_ekrana_sigar() {
        let m = masa();
        assert_eq!(yeni_alan(1800, 1200, 1.5, &m[1]), Alan::new(2920, 116, 1200, 800));
        assert_eq!(yeni_alan(1800, 1200, 1.5, &m[2]), Alan::new(-1064, 536, 1048, 800));
    }
}
