import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import {
  defaultSettings,
  defaultAbout,
  defaultServices,
  defaultCertificates,
  defaultTestimonials,
  SiteSettings,
  AboutData,
  ServiceItem,
  CertificateItem,
  TestimonialItem,
} from "./default-data";

// Document paths in Firestore
const DOC_SETTINGS = "content/settings";
const DOC_ABOUT = "content/about";
const DOC_SERVICES = "content/services";
const DOC_CERTIFICATES = "content/certificates";
const DOC_TESTIMONIALS = "content/testimonials";

// Batas aman dokumen Firestore (batas keras Firestore adalah 1 MiB / 1.048.576 bytes)
const SAFE_FIRESTORE_DOC_BYTES = 900 * 1024; // 900 KB

/**
 * Validasi ukuran payload sebelum dikirim ke Firestore agar tidak mengalami error Resource Exhausted
 */
function assertFirestoreDocSize(payload: unknown, label: string) {
  const json = JSON.stringify(payload);
  const byteSize = new TextEncoder().encode(json).length;
  if (byteSize > SAFE_FIRESTORE_DOC_BYTES) {
    const sizeKb = Math.round(byteSize / 1024);
    throw new Error(
      `Ukuran data ${label} (${sizeKb} KB) melebihi batas aman database (900 KB). Kurangi jumlah foto atau unggah ulang gambar dengan ukuran lebih kecil.`
    );
  }
}

// Safe fetchers with automatic default fallback
export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!db) return defaultSettings;
  try {
    const snap = await getDoc(doc(db, DOC_SETTINGS));
    if (snap.exists()) {
      return { ...defaultSettings, ...(snap.data() as SiteSettings) };
    }
  } catch (err) {
    console.warn("Using default settings due to Firestore error:", err);
  }
  return defaultSettings;
}

export async function saveSiteSettings(settings: SiteSettings): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung. Periksa konfigurasi Firebase Anda.");
  assertFirestoreDocSize(settings, "Pengaturan");
  await setDoc(doc(db, DOC_SETTINGS), settings, { merge: true });
  return true;
}

export async function fetchAboutData(): Promise<AboutData> {
  if (!db) return defaultAbout;
  try {
    const snap = await getDoc(doc(db, DOC_ABOUT));
    if (snap.exists()) {
      return { ...defaultAbout, ...(snap.data() as AboutData) };
    }
  } catch (err) {
    console.warn("Using default about data due to Firestore error:", err);
  }
  return defaultAbout;
}

export async function saveAboutData(about: AboutData): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung. Periksa konfigurasi Firebase Anda.");
  assertFirestoreDocSize(about, "Tentang Kami");
  await setDoc(doc(db, DOC_ABOUT), about, { merge: true });
  return true;
}

export async function fetchServices(): Promise<ServiceItem[]> {
  if (!db) return defaultServices;
  try {
    const snap = await getDoc(doc(db, DOC_SERVICES));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.items) && data.items.length > 0) {
        return data.items as ServiceItem[];
      }
    }
  } catch (err) {
    console.warn("Using default services due to Firestore error:", err);
  }
  return defaultServices;
}

export async function saveServices(services: ServiceItem[]): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung. Periksa konfigurasi Firebase Anda.");
  assertFirestoreDocSize({ items: services }, "Layanan");
  await setDoc(doc(db, DOC_SERVICES), { items: services }, { merge: true });
  return true;
}

export async function fetchCertificates(): Promise<CertificateItem[]> {
  if (!db) return defaultCertificates;
  try {
    const snap = await getDoc(doc(db, DOC_CERTIFICATES));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.items) && data.items.length > 0) {
        return data.items as CertificateItem[];
      }
    }
  } catch (err) {
    console.warn("Using default certificates due to Firestore error:", err);
  }
  return defaultCertificates;
}

export async function saveCertificates(certs: CertificateItem[]): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung. Periksa konfigurasi Firebase Anda.");
  assertFirestoreDocSize({ items: certs }, "Sertifikasi & Legalitas");
  await setDoc(doc(db, DOC_CERTIFICATES), { items: certs }, { merge: true });
  return true;
}

export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  if (!db) return defaultTestimonials;
  try {
    const snap = await getDoc(doc(db, DOC_TESTIMONIALS));
    if (snap.exists()) {
      const data = snap.data();
      if (Array.isArray(data.items) && data.items.length > 0) {
        return data.items as TestimonialItem[];
      }
    }
  } catch (err) {
    console.warn("Using default testimonials due to Firestore error:", err);
  }
  return defaultTestimonials;
}

export async function saveTestimonials(items: TestimonialItem[]): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung. Periksa konfigurasi Firebase Anda.");
  assertFirestoreDocSize({ items }, "Testimoni");
  await setDoc(doc(db, DOC_TESTIMONIALS), { items }, { merge: true });
  return true;
}

// ============================================================================
// 📊 ANALYTICS READER (DASHBOARD ADMIN)
// ============================================================================
const DOC_ANALYTICS = "analytics/summary";

export interface AnalyticsSummary {
  totalVisits: number;
  waClicks: number;
  mapClicks: number;
  mobileVisits: number;
  desktopVisits: number;
  dailyVisits: Record<string, number>;
  serviceClicks: Record<string, number>;
  lastUpdatedAt?: string;
  permissionDenied?: boolean;
}

export const defaultAnalytics: AnalyticsSummary = {
  totalVisits: 0,
  waClicks: 0,
  mapClicks: 0,
  mobileVisits: 0,
  desktopVisits: 0,
  dailyVisits: {},
  serviceClicks: {},
  permissionDenied: false,
};

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  if (!db) return defaultAnalytics;
  try {
    const snap = await getDoc(doc(db, DOC_ANALYTICS));
    if (snap.exists()) {
      const data = snap.data();
      return {
        totalVisits: Number(data.totalVisits) || 0,
        waClicks: Number(data.waClicks) || 0,
        mapClicks: Number(data.mapClicks) || 0,
        mobileVisits: Number(data.mobileVisits) || 0,
        desktopVisits: Number(data.desktopVisits) || 0,
        dailyVisits: (data.dailyVisits as Record<string, number>) || {},
        serviceClicks: (data.serviceClicks as Record<string, number>) || {},
        lastUpdatedAt: data.lastUpdatedAt as string | undefined,
        permissionDenied: false,
      };
    }
  } catch (err: any) {
    const isPermError =
      err?.code === "permission-denied" ||
      String(err?.message || "").toLowerCase().includes("insufficient permissions");
    console.warn("Gagal memuat analitik dari Firestore:", err);
    if (isPermError) {
      return { ...defaultAnalytics, permissionDenied: true };
    }
  }
  return defaultAnalytics;
}

export async function resetAnalyticsSummary(): Promise<boolean> {
  if (!db) throw new Error("Firebase belum terhubung.");
  await setDoc(doc(db, DOC_ANALYTICS), {
    ...defaultAnalytics,
    lastUpdatedAt: new Date().toISOString(),
  });
  return true;
}

// Inisialisasi / Seed semua data default ke Firestore
export async function seedAllDefaultData(): Promise<{ success: boolean; message: string }> {
  if (!db) {
    return {
      success: false,
      message: "Firebase belum terhubung. Silakan masukkan konfigurasi Firebase terlebih dahulu.",
    };
  }

  try {
    await Promise.all([
      setDoc(doc(db, DOC_SETTINGS), defaultSettings),
      setDoc(doc(db, DOC_ABOUT), defaultAbout),
      setDoc(doc(db, DOC_SERVICES), { items: defaultServices }),
      setDoc(doc(db, DOC_CERTIFICATES), { items: defaultCertificates }),
      setDoc(doc(db, DOC_TESTIMONIALS), { items: defaultTestimonials }),
    ]);

    return {
      success: true,
      message: "Semua data awal default berhasil diunggah ke Firebase Firestore!",
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Gagal mengunggah data: ${err?.message || "Terjadi kesalahan"}`,
    };
  }
}
