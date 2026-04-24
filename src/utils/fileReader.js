// Text extraction from PDF using PDF.js (CDN loaded) or fallback
export async function extractTextFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    if (file.type === "application/pdf") {
      reader.onload = async (e) => {
        try {
          const typedArray = new Uint8Array(e.target.result);

          // Try PDF.js if available (loaded via CDN in index.html)
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
              "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
            const pdf = await window.pdfjsLib.getDocument({ data: typedArray }).promise;
            let fullText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const content = await page.getTextContent();
              fullText += content.items.map((item) => item.str).join(" ") + "\n";
            }
            resolve(fullText.trim());
          } else {
            // Fallback: read as text (works for text-encoded PDFs)
            const text = new TextDecoder("utf-8").decode(typedArray);
            const cleaned = text.replace(/[^\x20-\x7E\n]/g, " ").replace(/\s+/g, " ");
            resolve(cleaned.length > 100 ? cleaned : "PDF content could not be extracted. Try a .txt file.");
          }
        } catch (err) {
          reject(new Error("Failed to parse PDF. Try uploading a .txt version of your resume."));
        }
      };
      reader.readAsArrayBuffer(file);
    } else if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = () => reject(new Error("Failed to read text file."));
      reader.readAsText(file);
    } else {
      reject(new Error("Unsupported file type. Please upload a PDF or TXT file."));
    }
  });
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
