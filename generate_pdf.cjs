const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");

const htmlFile = path.resolve(__dirname, "apresentacao_slides.html");
const pdfFile = path.resolve(__dirname, "Apresentacao_Executiva_Dashboard_Lactalis.pdf");
const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

console.log("Gerando PDF a partir de:", htmlFile);
console.log("Destino do PDF:", pdfFile);

const args = [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--run-all-compositor-stages-before-draw",
  "--virtual-time-budget=4000",
  `--print-to-pdf=${pdfFile}`,
  htmlFile
];

execFile(chromePath, args, (error, stdout, stderr) => {
  if (error) {
    console.error("Erro ao gerar PDF:", error);
    process.exit(1);
  }
  if (fs.existsSync(pdfFile)) {
    const stats = fs.statSync(pdfFile);
    console.log(`✅ PDF gerado com sucesso! Tamanho: ${(stats.size / 1024).toFixed(1)} KB`);
  } else {
    console.error("Arquivo PDF não foi encontrado após execução.");
    process.exit(1);
  }
});
