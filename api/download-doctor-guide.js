export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      result: "error",
      message: "Method not allowed",
    });
  }

  try {
    const pdfUrl =
      "https://maklon.massusi.net/assets/Panduan-Dokter-Herbal.pdf";

    const response = await fetch(pdfUrl);

    if (!response.ok) {
      throw new Error("File PDF tidak ditemukan");
    }

    const pdfBuffer = Buffer.from(await response.arrayBuffer());

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="Panduan-Memulai-Brand-Herbal-untuk-Dokter.pdf"',
    );
    res.setHeader("Content-Length", pdfBuffer.length);
    res.setHeader("Cache-Control", "private, no-store");

    return res.status(200).send(pdfBuffer);
  } catch (error) {
    console.error("Doctor PDF Download Error:", error);

    return res.status(500).json({
      result: "error",
      message: "Gagal mengunduh file PDF",
    });
  }
}
