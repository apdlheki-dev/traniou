const API_URLS = [
  "https://translate.astian.org/translate",
  "https://libretranslate.de/translate"
];

// 🌍 ترجمة جاهزة
async function translateText() {
  let text = document.getElementById("inputText").value;
  let from = document.getElementById("fromLang").value;
  let to = document.getElementById("toLang").value;

  if (!text) return alert("اكتب نص أولاً");

  for (let url of API_URLS) {
    try {
      let res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: text,
          source: from,
          target: to,
          format: "text"
        })
      });

      let data = await res.json();

      if (data.translatedText) {
        document.getElementById("outputText").value = data.translatedText;
        return;
      }

    } catch (e) {
      console.log("Trying next server...");
    }
  }

  alert("فشل الاتصال بجميع السيرفرات");
}

// 💾 حفظ الترجمة
function saveTranslation() {
  let data = JSON.parse(localStorage.getItem("translations") || "[]");

  data.push({
    input: document.getElementById("inputText").value,
    output: document.getElementById("outputText").value,
    date: new Date().toLocaleString()
  });

  localStorage.setItem("translations", JSON.stringify(data));

  alert("تم الحفظ ✔");
}

// 📂 عرض المحفوظات
function showSaved() {
  let box = document.getElementById("savedBox");
  let data = JSON.parse(localStorage.getItem("translations") || "[]");

  box.innerHTML = "";

  if (data.length === 0) {
    box.innerHTML = "لا يوجد محفوظات";
    return;
  }

  data.forEach((item, i) => {
    box.innerHTML += `
      <div class="card">
        <b>#${i + 1}</b><br>
        ${item.input}<br><br>
        ➜<br><br>
        ${item.output}<br>
        <small>${item.date}</small>
      </div>
    `;
  });
}

// ⬇ تنزيل PDF
function downloadPDF() {
  const { jsPDF } = window.jspdf;

  let text = document.getElementById("outputText").value;

  if (!text) return alert("لا يوجد نص");

  let doc = new jsPDF();
  let lines = doc.splitTextToSize(text, 180);

  doc.text(lines, 10, 10);
  doc.save("translated.pdf");
}

// 📄 استخراج PDF
function extractPDF() {
  let file = document.getElementById("pdfFile").files[0];
  if (!file) return alert("اختر ملف PDF");

  let reader = new FileReader();

  reader.onload = function () {
    let typedarray = new Uint8Array(this.result);

    pdfjsLib.getDocument(typedarray).promise.then(pdf => {

      let pages = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        pages.push(
          pdf.getPage(i).then(page => {
            return page.getTextContent().then(text =>
              text.items.map(x => x.str).join(" ")
            );
          })
        );
      }

      Promise.all(pages).then(res => {
        document.getElementById("inputText").value = res.join(" ");
      });

    });
  };

  reader.readAsArrayBuffer(file);
}

// 🔄 تبديل لغات
function swapLang() {
  let from = document.getElementById("fromLang");
  let to = document.getElementById("toLang");

  let temp = from.value;
  from.value = to.value;
  to.value = temp;
}