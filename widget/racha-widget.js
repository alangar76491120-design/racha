// Racha · widget para el iPhone (app Scriptable)
// 1) Instala Scriptable (gratis) desde la App Store.
// 2) Crea un script nuevo, pega este código y llámalo exactamente: Racha
// 3) En la pantalla de inicio: mantén pulsado > + > Scriptable > elige tamaño >
//    toca el widget > Script: Racha.
// La app Racha le manda tus días con el botón "Actualizar widget".

const fm = FileManager.local();
const RUTA = fm.joinPath(fm.documentsDirectory(), "racha-widget.json");
const ETAPAS = [
  [0, "Chispa", "#F3A93C"], [3, "Llamita", "#F3A93C"], [7, "Llama", "#FF6048"],
  [30, "Hoguera", "#40BEFF"], [100, "Fénix", "#B278FF"], [365, "Sol", "#FFD65C"]
];
const FONDO = new Color("#141922"), TEXTO = new Color("#EAEDF3"), GRIS = new Color("#8B94A6");
const APAGADO = new Color("#4A5366"), CASILLA = new Color("#242C3A"), ESCUDO = new Color("#8DB8FF");

// ---------- Guardar lo que manda la app ----------
const q = args.queryParameters || {};
if (q.dias !== undefined) {
  fm.writeString(RUTA, JSON.stringify({
    dias: parseInt(q.dias, 10) || 0, escudos: parseInt(q.escudos, 10) || 0,
    hoy: q.hoy || "h", sem: q.sem || "", fecha: q.fecha || "", lunes: q.lunes || ""
  }));
}
let D = null;
try { if (fm.fileExists(RUTA)) D = JSON.parse(fm.readString(RUTA)); } catch (e) {}

// ---------- Fechas ----------
const pad = n => String(n).padStart(2, "0");
const clave = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const deClave = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
const entre = (a, b) => Math.round((b - a) / 86400000);
const lunesDe = d => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };

// ---------- Estado ----------
let dias = 0, viva = false, estado = "Abre Racha", sem = "xxxxxxx", escudos = 0;
if (D && D.fecha) {
  dias = D.dias; escudos = D.escudos;
  const fecha = deClave(D.fecha);
  const ultimo = D.hoy === "p" ? fecha : new Date(fecha.getTime() - 86400000);
  const hueco = entre(ultimo, hoy);
  if (entre(fecha, hoy) === 0) {
    viva = true;
    estado = D.hoy === "p" ? "¡Hoy completado!" : D.hoy === "d" ? "Día de descanso" : "Hoy pendiente";
  } else if (hueco <= 1) {
    viva = true; estado = "Hoy pendiente";
  } else {
    viva = false; estado = "Abre Racha";
  }
  if (D.lunes === clave(lunesDe(hoy)) && D.sem.length === 7) sem = D.sem;
}
let etapa = ETAPAS[0];
ETAPAS.forEach(e => { if (dias >= e[0]) etapa = e; });
const color = viva && dias > 0 ? new Color(etapa[2]) : APAGADO;
const palabraDias = dias === 1 ? "día" : "días";

// ---------- Dibujo ----------
function llama(stack, tam) {
  const s = SFSymbol.named("flame.fill");
  s.applyFont(Font.systemFont(tam));
  const img = stack.addImage(s.image);
  img.tintColor = color;
  img.imageSize = new Size(tam, tam);
  return img;
}
function texto(stack, t, tam, col, peso) {
  const x = stack.addText(t);
  x.font = peso === "b" ? Font.boldRoundedSystemFont(tam) : Font.mediumRoundedSystemFont(tam);
  x.textColor = col;
  x.lineLimit = 1;
  x.minimumScaleFactor = 0.6;
  return x;
}
function semana(stack) {
  const fila = stack.addStack();
  fila.spacing = 4;
  "LMXJVSD".split("").forEach((l, i) => {
    const c = fila.addStack();
    c.size = new Size(20, 20);
    c.cornerRadius = 6;
    c.centerAlignContent();
    const v = sem[i];
    c.backgroundColor = v === "p" ? color : v === "d" ? new Color("#2E3A52") : CASILLA;
    c.addSpacer();
    texto(c, l, 10, v === "p" ? new Color("#1A1006") : v === "f" ? new Color("#FF7B7B") : GRIS);
    c.addSpacer();
  });
}

const familia = config.widgetFamily || "medium";
const w = new ListWidget();
w.backgroundColor = FONDO;
const manana = new Date(hoy); manana.setDate(manana.getDate() + 1); manana.setMinutes(1);
w.refreshAfterDate = manana;

if (familia === "accessoryCircular") {
  w.addAccessoryWidgetBackground = true;
  const v = w.addStack(); v.layoutVertically(); v.centerAlignContent();
  const a = v.addStack(); a.addSpacer(); const s = SFSymbol.named("flame.fill"); s.applyFont(Font.systemFont(16)); a.addImage(s.image).imageSize = new Size(16, 16); a.addSpacer();
  const b = v.addStack(); b.addSpacer(); texto(b, String(dias), 18, Color.white(), "b"); b.addSpacer();
} else if (familia === "accessoryInline") {
  w.addText(`🔥 ${dias} ${palabraDias} de racha`);
} else if (familia === "accessoryRectangular") {
  const f = w.addStack(); f.centerAlignContent(); f.spacing = 6;
  const s = SFSymbol.named("flame.fill"); s.applyFont(Font.systemFont(22)); f.addImage(s.image).imageSize = new Size(22, 22);
  const v = f.addStack(); v.layoutVertically();
  texto(v, `${dias} ${palabraDias}`, 16, Color.white(), "b");
  texto(v, estado, 12, Color.white());
} else if (familia === "small") {
  w.setPadding(12, 12, 12, 12);
  const a = w.addStack(); a.addSpacer(); llama(a, 54); a.addSpacer();
  w.addSpacer(4);
  const b = w.addStack(); b.addSpacer(); texto(b, String(dias), 34, TEXTO, "b"); b.addSpacer();
  const c = w.addStack(); c.addSpacer(); texto(c, viva ? palabraDias : estado, 12, GRIS); c.addSpacer();
} else {
  w.setPadding(14, 18, 14, 18);
  const f = w.addStack(); f.centerAlignContent(); f.spacing = 16;
  llama(f, 72);
  const v = f.addStack(); v.layoutVertically();
  const n = v.addStack(); n.bottomAlignContent(); n.spacing = 5;
  texto(n, String(dias), 30, TEXTO, "b"); texto(n, palabraDias, 14, GRIS);
  texto(v, `${etapa[1]} · ${estado}`, 13, GRIS);
  v.addSpacer(8);
  semana(v);
  v.addSpacer(6);
  if (escudos > 0) texto(v, escudos === 1 ? "1 escudo" : `${escudos} escudos`, 12, ESCUDO);
  f.addSpacer();
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  // Abierto desde la app Racha o desde Scriptable: enseña cómo queda
  await w.presentMedium();
}
Script.complete();
