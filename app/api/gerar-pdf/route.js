import { PDFDocument, StandardFonts } from "pdf-lib";

export async function POST(req) {
  try {
    const data = await req.json();

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let y = 800;

    function draw(text, size = 11, isBold = false) {
      page.drawText(String(text || ""), {
        x: 50,
        y,
        size,
        font: isBold ? bold : font,
      });
      y -= size + 6;
    }

    /* ========= LOGO ========= */
    try {
      const logoRes = await fetch(new URL("/logo.png", req.url));
      if (logoRes.ok) {
        const logoBytes = await logoRes.arrayBuffer();
        const logoImg = await pdfDoc.embedPng(logoBytes);
        const scaled = logoImg.scale(0.22);

        page.drawImage(logoImg, {
          x: 50,
          y: 820 - scaled.height,
          width: scaled.width,
          height: scaled.height,
        });

        y = 780 - scaled.height;
      }
    } catch {}

    /* ========= TITULO ========= */
    y -= 10;
    draw("RELATORIO CONTROLE PISCINA", 16, true);
    y -= 10;

    /* ========= DADOS GERAIS ========= */
    draw(`Condominio: ${data.condominio || "-"}`);
    draw(`Responsavel: ${data.responsavel || "-"}`);
    draw(`Data: ${data.data || "-"}`);
    y -= 10;

    /* ========= PARAMETROS ========= */
    draw("Parametros da piscina", 13, true);
    draw(`Cloro (ppm): ${data.cloro || "-"}`);
    draw(`pH: ${data.ph || "-"}`);
    draw(`Alcalinidade (ppm): ${data.alcalinidade || "-"}`);
    draw(`Temperatura: ${data.temperatura || "-"}`);
    y -= 10;

    /* ========= PRODUTOS ========= */
    draw("Produtos utilizados", 13, true);

    const produtos = data.produtos || {};
    Object.entries(produtos).forEach(([nome, item]) => {
      const marcado = item?.feito ? "[X]" : "[ ]";
      draw(`${marcado} ${nome}`);
      if (item?.feito && item?.dosagem) {
        draw(`   Dosagem: ${item.dosagem}`);
      }
    });

    y -= 10;

    /* ========= OBSERVACOES ========= */
    draw("Observacoes", 13, true);
    draw(data.observacoes || "-");

    const pdfBytes = await pdfDoc.save();

    return new Response(pdfBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=relatorio-piscina.pdf",
      },
    });
  } catch (err) {
    console.error("Erro PDF:", err);
    return new Response("Erro ao gerar PDF", { status: 500 });
  }
}