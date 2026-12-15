export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      result: "error",
      message: "Method not allowed",
    });
  }

  try {
    const {
      FormType,
      Nama,
      Email,
      WhatsApp,
      Materi,
      Profesi,
      LandingPage,
      Source,
      Medium,
      Campaign,
    } = req.body || {};

    // Kompatibilitas: permintaan lama dianggap sebagai submit lead.
    const formType = FormType || "LeadMagnetSubmit";

    if (!["LeadMagnetSubmit", "LeadMagnetDownload"].includes(formType)) {
      return res.status(400).json({
        result: "error",
        message: "Jenis permintaan tidak valid",
      });
    }

    if (!WhatsApp?.trim() || !Materi?.trim()) {
      return res.status(400).json({
        result: "error",
        message: "WhatsApp dan materi wajib diisi",
      });
    }

    if (formType === "LeadMagnetSubmit" && !Nama?.trim()) {
      return res.status(400).json({
        result: "error",
        message: "Nama wajib diisi",
      });
    }

    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      throw new Error("Google Apps Script URL belum dikonfigurasi");
    }

    const formData = new URLSearchParams({
      FormType: formType,
      Tanggal: new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      }),
      Nama: (Nama || "").trim(),
      Email: (Email || "").trim(),
      WhatsApp: WhatsApp.trim(),
      Profesi: (Profesi || "").trim(),
      Materi: Materi.trim(),
      Sumber: "Website Maklon Massusi",
      LandingPage: (LandingPage || "").trim(),
      Source: (Source || "unknown").trim(),
      Medium: (Medium || "").trim(),
      Campaign: (Campaign || "").trim(),
    });

    const response = await fetch(scriptUrl, {
      method: "POST",
      body: formData,
      redirect: "follow",
    });

    const result = await response.json();

    if (result.result !== "success") {
      throw new Error(result.error || "Gagal menyimpan data");
    }

    return res.status(200).json({
      result: "success",
      ...(result.idLead ? { idLead: result.idLead } : {}),
      ...(result.totalDownload !== undefined
        ? { totalDownload: result.totalDownload }
        : {}),
    });
  } catch (error) {
    console.error("Lead Magnet Error:", error);

    return res.status(500).json({
      result: "error",
      message: "Gagal memproses permintaan",
    });
  }
}
