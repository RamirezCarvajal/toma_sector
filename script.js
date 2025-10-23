async function generarPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  let y = 30;

  // --- Funciones auxiliares ---
  function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value || "" : "";
  }

  function check(id) {
    const el = document.getElementById(id);
    return el && el.checked ? "Sí" : "No";
  }

  function addText(text) {
    doc.text(text, 10, y);
    y += 7;
    if (y > 270) {
      doc.addPage();
      encabezado();
      y = 30;
    }
  }

  async function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function addImages(fileInputs, title) {
    const allFiles = [];

    // Permite pasar un array de IDs
    for (const input of fileInputs) {
      const el = document.getElementById(input);
      if (el && el.files.length > 0) {
        allFiles.push(...el.files);
      }
    }

    if (allFiles.length === 0) return;

    addText(title);

    for (const file of allFiles) {
      const imgData = await toBase64(file);
      doc.addImage(imgData, "JPEG", 20, y, 80, 60);
      y += 65;
      if (y > 260) {
        doc.addPage();
        encabezado();
        y = 30;
      }
    }
  }

  function encabezado() {
    doc.setFontSize(14);
    doc.text("Toma de Sector", 80, 15);
    doc.setFontSize(11);
  }

  // --- Contenido del PDF ---
  encabezado();

  // Nodo
  addText(`Nodo: ${getValue("nombreNodo")}`);
  addText(`Herraje: ${check("herrajeNodo")} | Candado: ${check("candadoNodo")} | Guaya: ${check("guayaNodo")} | Tierra: ${check("tierraNodo")}`);
  addText(`Obs: ${getValue("obsNodo")}`);
  await addImages(["fotoTelemetria"], "Foto Telemetría");
  await addImages(["fotoKou1", "fotoKou2", "fotoKou3"], "Foto KOU");
  await addImages(["fotoQoe"], "Foto QoE");
  await addImages(["fotoNodo"], "Foto Nodo");

  // Fuente
  doc.addPage(); y = 30; encabezado();
  addText("Fuente");
  addText(`Gabinete: ${check("gabineteFuente")} | Candado: ${check("candadoFuente")}`);
  addText(`Obs: ${getValue("obsFuente")}`);
  await addImages(["fotoFuente"], "Foto Fuente");

  // Activos
  for (let i = 1; i <= 3; i++) {
    doc.addPage(); y = 30; encabezado();
    addText(`Activo ${i}: ${getValue("nombreActivo" + i)}`);
    addText(`Herraje: ${check("herrajeA" + i)} | Gualla: ${check("guallaA" + i)} | Tierra: ${check("tierraA" + i)}`);
    addText(`Obs: ${getValue("obsA" + i)}`);
    await addImages(["fotoActivo" + i], "Fotos Activo " + i);
  }

  // Recorrido
  doc.addPage(); y = 30; encabezado();
  addText("Recorrido del nodo");
  addText(`Obs: ${getValue("obsRecorrido")}`);
  await addImages(["fotoRecorrido1", "fotoRecorrido2", "fotoRecorrido3"], "Fotos Recorrido");

  // Infraestructura
  doc.addPage(); y = 30; encabezado();
  addText("Infraestructura del nodo");
  addText(`Obs: ${getValue("obsInfraestructura")}`);
  await addImages(["fotoInfraestructura"], "Fotos Infraestructura");

  // Guardar PDF
  doc.save("Toma_de_Sector.pdf");
}
