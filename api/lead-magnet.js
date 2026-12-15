export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      result: "error",
      message: "Method not allowed",
    });
  }

  try {
    const {
      FormType = "LeadMagnetSubmit",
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

    const normalizedWhatsApp = String(WhatsApp || "").replace(/\D+/g, "");

    if (!normalizedWhatsApp || !Materi?.trim()) {
      return res.status(400).json({
        result: "error",
        message: "Data wajib belum lengkap",
      });
    }

    if (FormType === "LeadMagnetSubmit" && !Nama?.trim()) {
      return res.status(400).json({
        result: "error",
        message: "Nama wajib diisi",
      });
    }

    if (!["LeadMagnetSubmit", "LeadMagnetDownload"].includes(FormType)) {
      return res.status(400).json({
        result: "error",
        message: "FormType tidak valid",
      });
    }

    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      throw new Error("Google Apps Script URL belum dikonfigurasi");
    }

    const formData = new URLSearchParams({
      FormType,
      Tanggal: new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      }),
      Nama: (Nama || "").trim(),
      Email: (Email || "").trim(),
      WhatsApp: normalizedWhatsApp,
      Profesi: (Profesi || "").trim(),
      Materi: Materi.trim(),
      LandingPage: (LandingPage || "").trim(),
      Source: (Source || "unknown").trim(),
      Medium: (Medium || "").trim(),
      Campaign: (Campaign || "").trim(),
      Sumber: "Website Maklon Massusi",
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
      idLead: result.idLead || null,
      totalDownload: result.totalDownload ?? null,
    });
  } catch (error) {
    console.error("Lead Magnet Error:", error);

    return res.status(500).json({
      result: "error",
      message: "Gagal memproses permintaan",
    });
  }
}
