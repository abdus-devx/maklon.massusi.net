export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      result: "error",
      message: "Method not allowed",
    });
  }

  try {
    const { Nama, Email, WhatsApp, Materi, Profesi } = req.body || {};

    if (!Nama?.trim() || !WhatsApp?.trim() || !Materi?.trim()) {
      return res.status(400).json({
        result: "error",
        message: "Data wajib belum lengkap",
      });
    }

    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      throw new Error("Google Apps Script URL belum dikonfigurasi");
    }

    const formData = new URLSearchParams({
      FormType: "LeadMagnet",
      Tanggal: new Date().toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      }),
      Nama: Nama.trim(),
      Email: (Email || "").trim(),
      WhatsApp: WhatsApp.trim(),
      Profesi: (Profesi || "").trim(),
      Materi: Materi.trim(),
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
    });
  } catch (error) {
    console.error("Lead Magnet Error:", error);

    return res.status(500).json({
      result: "error",
      message: "Gagal memproses permintaan",
    });
  }
}
