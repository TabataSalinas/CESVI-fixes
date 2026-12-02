/**
 * Ayudantes puros para armar el JSON que lee Unity (ver "Contrato del JSON de simulación").
 *
 * - ids de elementos estáticos con la palabra clave que Unity reconoce + número (arbol_1, arbol_2…)
 * - categoría de vehículo dentro del catálogo (minúsculas, sin acentos) y sus medidas reales
 * - ruta de aproximación siguiendo la trayectoria dibujada y keyframes densos para que Unity
 *   mida el suelo en muchos puntos (Unity solo mide la altura del terreno en cada keyframe e
 *   interpola en línea recta entre ellos; con keyframes lejanos el auto atraviesa la calle).
 *
 * No importa nada del proyecto para poder probarse con `node --test`.
 */

export type Vec3 = { x: number; y: number; z: number }
export type Punto2 = { x: number; y: number }

/** "Árboles" -> "arboles" */
export const sinAcentos = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

const slug = (t: string) =>
  sinAcentos(t)
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")

// ---------------------------------------------------------------------------
// Elementos estáticos
// ---------------------------------------------------------------------------

export type TipoEstatico = "obstaculo" | "indicio" | "senalizacion"
export type FichaEstatico = { clave: string; tipo: TipoEstatico; escala: Vec3 }

const v3 = (x: number, y: number, z: number): Vec3 => ({ x, y, z })

/**
 * Palabra clave del contrato por etiqueta del catálogo. El orden importa: las claves más
 * específicas van antes (motociclista antes que ciclista, poste_electrico antes que poste).
 * escala = medidas reales en metros (x ancho, y alto, z largo), no un multiplicador.
 */
const ESTATICOS: Array<[RegExp, FichaEstatico]> = [
  [/muro|barda/, { clave: "muro", tipo: "obstaculo", escala: v3(0.3, 1.2, 5) }],
  [/barandilla/, { clave: "barandilla", tipo: "obstaculo", escala: v3(0.2, 0.9, 4) }],
  [/valla|guardarrail|guardavia|defensa_metalica/, { clave: "valla_protectora", tipo: "obstaculo", escala: v3(0.3, 0.75, 4) }],
  [/semaforo/, { clave: "semaforo", tipo: "senalizacion", escala: v3(0.3, 4.5, 0.3) }],
  [/senal.*resbal|resbal/, { clave: "senal_resbaloso", tipo: "senalizacion", escala: v3(0.12, 2.5, 0.12) }],
  [/senal.*velocidad|velocidad_maxima/, { clave: "senal_velocidad", tipo: "senalizacion", escala: v3(0.12, 2.5, 0.12) }],
  [/senal.*curva/, { clave: "senal_curva", tipo: "senalizacion", escala: v3(0.12, 2.5, 0.12) }],
  [/senal|ceda_el_paso|(^|_)alto(_|$)/, { clave: "senal", tipo: "senalizacion", escala: v3(0.12, 2.5, 0.12) }],
  [/poste_electrico|electric|alta_tension|torre/, { clave: "poste_electrico", tipo: "obstaculo", escala: v3(0.4, 12, 0.4) }],
  [/poste|alumbrado|farol|luminaria/, { clave: "poste", tipo: "obstaculo", escala: v3(0.3, 8, 0.3) }],
  [/pilar/, { clave: "pilar", tipo: "obstaculo", escala: v3(1, 4, 1) }],
  [/perfil/, { clave: "perfil_metalico", tipo: "obstaculo", escala: v3(0.2, 0.3, 3) }],
  [/hito/, { clave: "hito", tipo: "obstaculo", escala: v3(0.15, 1, 0.15) }],
  [/bordillo|guarnicion|banqueta/, { clave: "bordillo", tipo: "obstaculo", escala: v3(0.15, 0.15, 3) }],
  [/edificio|casa|construccion/, { clave: "edificio", tipo: "obstaculo", escala: v3(10, 8, 10) }],
  [/arbol/, { clave: "arbol", tipo: "obstaculo", escala: v3(3, 6, 3) }],
  [/roca|piedra/, { clave: "roca", tipo: "obstaculo", escala: v3(0.6, 0.4, 0.6) }],
  [/viga/, { clave: "viga", tipo: "obstaculo", escala: v3(0.3, 0.3, 4) }],
  [/tronco/, { clave: "tronco", tipo: "obstaculo", escala: v3(0.5, 0.5, 4) }],
  [/neumatico|llanta/, { clave: "neumatico", tipo: "obstaculo", escala: v3(0.25, 0.65, 0.65) }],
  [/cono/, { clave: "cono", tipo: "obstaculo", escala: v3(0.35, 0.7, 0.35) }],
  [/motociclista/, { clave: "motociclista", tipo: "obstaculo", escala: v3(0.8, 1.7, 2.1) }],
  [/ciclista/, { clave: "ciclista", tipo: "obstaculo", escala: v3(0.6, 1.7, 1.8) }],
  [/peaton|persona/, { clave: "peaton", tipo: "obstaculo", escala: v3(0.5, 1.7, 0.3) }],
  [/ocupante/, { clave: "ocupante", tipo: "obstaculo", escala: v3(0.5, 1.7, 0.3) }],
  [/perro|canino/, { clave: "canino", tipo: "obstaculo", escala: v3(0.3, 0.5, 0.8) }],
  [/venado|alce|ciervo/, { clave: "venado", tipo: "obstaculo", escala: v3(0.6, 1.4, 2) }],
  [/ganado|vaca|toro|caballo/, { clave: "ganado", tipo: "obstaculo", escala: v3(0.8, 1.5, 2.2) }],
  [/fauna|animal/, { clave: "fauna", tipo: "obstaculo", escala: v3(0.4, 0.6, 0.9) }],
  [/hoyo|bache/, { clave: "hoyo", tipo: "indicio", escala: v3(0.8, 0.05, 0.8) }],
  [/coladera|alcantarilla|drenaje/, { clave: "coladera", tipo: "indicio", escala: v3(0.6, 0.05, 0.6) }],
  // Indicios del catálogo: huellas, marcas, fragmentos, cristales y fluidos.
  [
    /sangre|tejido|restos|frenada|arrastre|derrape|aceleracion|rodadura|aranazo|restregon|hendidura|plastico|fibra|moldura|parachoque|pieza|laminado|templado|parabrisas|faro|aceite|liquido|refrigerante|combustible|cristal|vidrio|mancha|huella|evidencia|indicio/,
    { clave: "indicio", tipo: "indicio", escala: v3(0.5, 0.03, 0.8) },
  ],
]

/** Ficha del contrato para una etiqueta del mapa ("Árboles", "Señales de tráfico"…). */
export function fichaEstatico(etiqueta: string): FichaEstatico {
  const t = slug(etiqueta)
  for (const [re, ficha] of ESTATICOS) if (re.test(t)) return ficha
  // Sin palabra del contrato: Unity dibuja un bloque genérico del tamaño de escala.
  return { clave: t.split("_").slice(0, 2).join("_") || "objeto", tipo: "obstaculo", escala: v3(1, 1, 1) }
}

/**
 * Genera ids únicos "clave_n" (arbol_1, arbol_2, roca_1…). Un contador por clave, así dos
 * objetos iguales nunca comparten id y Unity sigue reconociendo la palabra clave.
 */
export function crearGeneradorIds() {
  const cuenta = new Map<string, number>()
  const usados = new Set<string>()
  return (clave: string) => {
    let n = cuenta.get(clave) ?? 0
    let id: string
    do id = `${clave}_${++n}`
    while (usados.has(id))
    cuenta.set(clave, n)
    usados.add(id)
    return id
  }
}

// ---------------------------------------------------------------------------
// Vehículos: categoría del catálogo de Unity y medidas reales
// ---------------------------------------------------------------------------

export type CategoriaVehiculo =
  | "sedan"
  | "hatchback"
  | "suv"
  | "pickup"
  | "deportivo"
  | "van"
  | "limusina"
  | "patrulla"
  | "ambulancia"
  | "bomberos"
  | "autobus"
  | "camion"
  | "tractocamion"
  | "semirremolque"
  | "motocicleta"

export type FichaVehiculo = { largo: number; ancho: number; alto: number; masa: number }

/** Medidas típicas por categoría (ESTIMADAS). Unity escala el modelo 3D a estas medidas. */
export const FICHA_CATEGORIA: Record<CategoriaVehiculo, FichaVehiculo> = {
  sedan: { largo: 4.6, ancho: 1.8, alto: 1.45, masa: 1300 },
  hatchback: { largo: 4.0, ancho: 1.72, alto: 1.48, masa: 1100 },
  suv: { largo: 4.6, ancho: 1.86, alto: 1.7, masa: 1700 },
  pickup: { largo: 5.3, ancho: 1.9, alto: 1.8, masa: 2000 },
  deportivo: { largo: 4.6, ancho: 1.9, alto: 1.3, masa: 1500 },
  van: { largo: 5.2, ancho: 1.95, alto: 2.0, masa: 2100 },
  limusina: { largo: 6.5, ancho: 1.9, alto: 1.5, masa: 2500 },
  patrulla: { largo: 4.9, ancho: 1.9, alto: 1.5, masa: 1700 },
  ambulancia: { largo: 5.9, ancho: 2.1, alto: 2.6, masa: 3500 },
  bomberos: { largo: 9.0, ancho: 2.5, alto: 3.3, masa: 15000 },
  autobus: { largo: 12, ancho: 2.55, alto: 3.2, masa: 12000 },
  camion: { largo: 8.5, ancho: 2.5, alto: 3.2, masa: 8000 },
  tractocamion: { largo: 7.2, ancho: 2.5, alto: 3.9, masa: 9000 },
  semirremolque: { largo: 14.6, ancho: 2.6, alto: 4.0, masa: 7000 },
  motocicleta: { largo: 2.1, ancho: 0.8, alto: 1.2, masa: 200 },
}

/**
 * Categoría del catálogo de Unity a partir de la variante del mapa (car, van, truck…) y del
 * texto disponible (tipo, modelo, etiqueta). Nunca devuelve acentos ni mayúsculas.
 */
export function categoriaVehiculo(variante: string, ...textos: Array<string | null | undefined>): CategoriaVehiculo {
  const t = ` ${slug(textos.filter(Boolean).join(" "))} `.replace(/_/g, " ")
  const tiene = (re: RegExp) => re.test(t)

  if (tiene(/ambulancia/)) return "ambulancia"
  if (tiene(/bombero/)) return "bomberos"
  if (tiene(/patrulla|policia/)) return "patrulla"
  if (tiene(/limusina/)) return "limusina"

  switch (variante) {
    case "motorcycle":
    case "bicycle": // el catálogo no tiene bicicleta: la moto es lo más parecido
      return "motocicleta"
    case "bus":
      return "autobus"
    case "truck":
      if (tiene(/remolque/)) return "semirremolque"
      if (tiene(/tractocam|trailer|tren de carretera/)) return "tractocamion"
      return "camion"
    case "tractor":
      return "camion"
    case "van":
      if (tiene(/pick|lobo|\bram\b|hilux|tacoma|frontier|np300|tornado|ranger|cheyenne|silverado|f ?150/)) return "pickup"
      if (tiene(/suv|4x4|todoterreno|crv|cr v|rav4|tucson|explorer|tahoe|suburban/)) return "suv"
      return "van"
    default:
      if (tiene(/suv|4x4|todoterreno|camioneta/)) return "suv"
      if (tiene(/coupe|cabrio|convertible|deportiv|sport|mustang|camaro|350z/)) return "deportivo"
      if (tiene(/hatch|utilitario|compacto|chevy|atos|matiz|spark|march|clio|polo|i10/)) return "hatchback"
      return "sedan"
  }
}

/** Medidas para Unity; la bicicleta conserva sus medidas aunque use el modelo de moto. */
export function fichaVehiculo(variante: string, categoria: CategoriaVehiculo): FichaVehiculo {
  if (variante === "bicycle") return { largo: 1.8, ancho: 0.6, alto: 1.1, masa: 90 }
  return FICHA_CATEGORIA[categoria]
}

// ---------------------------------------------------------------------------
// Rutas y keyframes
// ---------------------------------------------------------------------------

const norm360 = (g: number) => ((g % 360) + 360) % 360

/** Rumbo 0–360°, 0 = Norte, sentido horario, de a hacia b (x = Este, y = Norte). */
export const rumboEntre = (a: Punto2, b: Punto2) => norm360((Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI)

/** Interpolación de ángulos por el camino más corto. */
export function mezclaAngulo(a: number, b: number, t: number) {
  const d = ((((b - a) % 360) + 540) % 360) - 180
  return norm360(a + d * t)
}

const largoRuta = (pts: Punto2[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0)

function sinRepetidos(pts: Punto2[], tolerancia = 0.05) {
  return pts.filter((p, i) => i === 0 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) > tolerancia)
}

/**
 * Ruta de aproximación: posición del vehículo, puntos de trayectoria dibujados y punto de impacto.
 * Los puntos pueden estar dibujados en cualquier orden y antes o después de la posición del
 * vehículo, así que se elige la combinación más corta (la que no regresa sobre sí misma).
 */
export function rutaAproximacion(inicio: Punto2, trayectoria: Punto2[], fin: Punto2 | null): Punto2[] {
  const pts = trayectoria.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
  const cola = fin ? [fin] : []
  if (!pts.length) return sinRepetidos([inicio, ...cola])
  const inv = [...pts].reverse()
  const candidatas = [
    [inicio, ...pts, ...cola],
    [inicio, ...inv, ...cola],
    ...(fin ? [[...pts, inicio, ...cola], [...inv, inicio, ...cola]] : []),
  ]
  const mejor = candidatas.reduce((a, b) => (largoRuta(b) < largoRuta(a) - 1e-6 ? b : a))
  return sinRepetidos(mejor)
}

/** Rumbo en cada vértice: el del primer tramo al inicio, el del último al final y la bisectriz en las esquinas. */
export function rumbosRuta(ruta: Punto2[], rumboSiQuieto: number): number[] {
  if (ruta.length < 2) return ruta.map(() => rumboSiQuieto)
  const tramos = ruta.slice(1).map((p, i) => rumboEntre(ruta[i], p))
  return ruta.map((_, i) => {
    if (i === 0) return tramos[0]
    if (i === ruta.length - 1) return tramos[tramos.length - 1]
    return mezclaAngulo(tramos[i - 1], tramos[i], 0.5)
  })
}

/** Pose intermedia antes de convertirse en keyframe del JSON. x = Este, z = Norte, yaw = rumbo. */
export type Pose = {
  fase: string
  t: number
  x: number
  z: number
  yaw: number
  kmh: number | null
  extra?: Record<string, unknown>
}

/**
 * Inserta poses cada `paso` metros entre keyframes lejanos, interpolando posición, tiempo y
 * rumbo en línea recta (el mismo movimiento que ya hacía Unity). Así Unity mide la altura del
 * suelo en cada una y el vehículo sigue el relieve en lugar de cruzar la calle o el terreno.
 * Las poses nuevas conservan la fase del tramo, así que los "Momentos clave" no cambian.
 */
export function densificar(poses: Pose[], paso = 2, maxPorTramo = 80): Pose[] {
  const out: Pose[] = []
  poses.forEach((a, i) => {
    out.push(a)
    const b = poses[i + 1]
    if (!b) return
    const d = Math.hypot(b.x - a.x, b.z - a.z)
    const dt = b.t - a.t
    if (d <= paso || dt <= 0) return
    const n = Math.min(maxPorTramo, Math.ceil(d / paso))
    for (let k = 1; k < n; k++) {
      const f = k / n
      out.push({
        fase: a.fase,
        t: a.t + dt * f,
        x: a.x + (b.x - a.x) * f,
        z: a.z + (b.z - a.z) * f,
        yaw: mezclaAngulo(a.yaw, b.yaw, f),
        kmh: a.kmh === null || b.kmh === null ? a.kmh : a.kmh + (b.kmh - a.kmh) * f,
        extra: { intermedio: true },
      })
    }
  })
  return out
}
