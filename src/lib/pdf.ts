import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type Cliente = {
  nombre: string;
  apellidos?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  poblacion?: string | null;
  provincia?: string | null;
  fecha_alta?: string | null;
  fecha_nacimiento?: string | null;
  iban?: string | null;
  categoria?: string | null;
  estado?: string | null;
  notas?: string | null;
};

type Cita = {
  fecha: string;
  titulo: string;
  descripcion?: string | null;
  cliente_nombre?: string | null;
};

function header(doc: jsPDF, title: string) {
  doc.setFillColor(30, 64, 175);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Agenda Profesional", 14, 12);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(title, 14, 22);
  doc.setTextColor(20, 20, 20);
}

export function exportClienteFichaPDF(c: Cliente) {
  const doc = new jsPDF();
  header(doc, `Ficha de cliente`);
  const rows: [string, string][] = [
    ["Nombre", `${c.nombre ?? ""} ${c.apellidos ?? ""}`.trim()],
    ["Teléfono", c.telefono ?? "-"],
    ["Email", c.email ?? "-"],
    ["Dirección", c.direccion ?? "-"],
    ["Población", c.poblacion ?? "-"],
    ["Provincia", c.provincia ?? "-"],
    ["Fecha alta", c.fecha_alta ?? "-"],
    ["Fecha nacimiento", c.fecha_nacimiento ?? "-"],
    ["IBAN", c.iban ?? "-"],
    ["Categoría", c.categoria ?? "-"],
    ["Estado", c.estado ?? "-"],
    ["Notas", c.notas ?? "-"],
  ];
  autoTable(doc, {
    startY: 36,
    head: [["Campo", "Valor"]],
    body: rows,
    theme: "striped",
    headStyles: { fillColor: [30, 64, 175] },
    styles: { fontSize: 10, cellPadding: 3 },
  });
  doc.save(`cliente-${c.nombre}.pdf`);
}

export function exportClientesListPDF(list: Cliente[]) {
  const doc = new jsPDF();
  header(doc, `Listado de clientes (${list.length})`);
  autoTable(doc, {
    startY: 36,
    head: [["Nombre", "Teléfono", "Email", "Población", "Categoría", "Estado"]],
    body: list.map((c) => [
      `${c.nombre ?? ""} ${c.apellidos ?? ""}`.trim(),
      c.telefono ?? "-",
      c.email ?? "-",
      c.poblacion ?? "-",
      c.categoria ?? "-",
      c.estado ?? "-",
    ]),
    theme: "striped",
    headStyles: { fillColor: [30, 64, 175] },
    styles: { fontSize: 9, cellPadding: 2.5 },
  });
  doc.save(`clientes-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export function exportAgendaDiaPDF(date: Date, citas: Cita[]) {
  const doc = new jsPDF();
  header(doc, `Agenda del ${date.toLocaleDateString("es-ES")}`);
  autoTable(doc, {
    startY: 36,
    head: [["Hora", "Título", "Cliente", "Descripción"]],
    body: citas.map((c) => [
      new Date(c.fecha).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      c.titulo,
      c.cliente_nombre ?? "-",
      c.descripcion ?? "-",
    ]),
    theme: "striped",
    headStyles: { fillColor: [30, 64, 175] },
    styles: { fontSize: 10, cellPadding: 3 },
  });
  doc.save(`agenda-${date.toISOString().slice(0, 10)}.pdf`);
}
