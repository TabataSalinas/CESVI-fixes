import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  categoriaVehiculo,
  crearGeneradorIds,
  densificar,
  fichaEstatico,
  rumbosRuta,
  rutaAproximacion,
  type Pose,
} from "./unityEscena.ts"

describe("unityEscena - ids de elementos estáticos", () => {
  it("usa la palabra clave del contrato y numera los repetidos", () => {
    const id = crearGeneradorIds()
    const ids = ["Árboles", "Árboles", "Rocas", "Árboles", "Señales de tráfico"].map((l) => id(fichaEstatico(l).clave))
    assert.deepEqual(ids, ["arbol_1", "arbol_2", "roca_1", "arbol_3", "senal_1"])
  })

  it("reconoce las etiquetas del catálogo de la web", () => {
    const casos: Record<string, string> = {
      "Muros de protección": "muro",
      "Vallas protectoras": "valla_protectora",
      Postes: "poste",
      "Perfiles metálicos": "perfil_metalico",
      "Hitos de arista": "hito",
      Neumáticos: "neumatico",
      Motociclistas: "motociclista",
      Ciclistas: "ciclista",
      Peatones: "peaton",
      "Fauna silvestre": "fauna",
      Ganado: "ganado",
      Hoyos: "hoyo",
      Frenada: "indicio",
      "Líquido de frenos": "indicio",
    }
    for (const [etiqueta, clave] of Object.entries(casos)) assert.equal(fichaEstatico(etiqueta).clave, clave, etiqueta)
  })

  it("las señales son senalizacion y los indicios indicio", () => {
    assert.equal(fichaEstatico("Señales de tráfico").tipo, "senalizacion")
    assert.equal(fichaEstatico("Hoyos").tipo, "indicio")
    assert.equal(fichaEstatico("Árboles").tipo, "obstaculo")
  })
})

describe("unityEscena - categoría de vehículo", () => {
  it("nunca manda valores fuera del catálogo de Unity", () => {
    assert.equal(categoriaVehiculo("car", "car", "Nissan Versa 2021"), "sedan")
    assert.equal(categoriaVehiculo("van", "van", "Ford Lobo Pick Up 2008"), "pickup")
    assert.equal(categoriaVehiculo("van", "van", "Nissan Urvan 2010"), "van")
    assert.equal(categoriaVehiculo("truck", "Tractocamiones / Tráilers"), "tractocamion")
    assert.equal(categoriaVehiculo("truck", "Remolques y semirremolques"), "semirremolque")
    assert.equal(categoriaVehiculo("bus", "Autobuses urbanos"), "autobus")
    assert.equal(categoriaVehiculo("motorcycle", "Scooter"), "motocicleta")
    assert.equal(categoriaVehiculo("car", "SUV"), "suv")
    assert.equal(categoriaVehiculo("car", "Chevrolet Chevy 2004"), "hatchback")
    assert.equal(categoriaVehiculo("car", "Ambulancia"), "ambulancia")
  })
})

describe("unityEscena - ruta y keyframes", () => {
  it("sigue la trayectoria dibujada aunque esté al revés", () => {
    const inicio = { x: 0, y: 0 }
    const fin = { x: 30, y: 30 }
    const tray = [
      { x: 30, y: 20 },
      { x: 10, y: 0 },
    ]
    assert.deepEqual(rutaAproximacion(inicio, tray, fin), [inicio, tray[1], tray[0], fin])
  })

  it("si los puntos quedan antes del vehículo, la ruta empieza en ellos", () => {
    const inicio = { x: 0, y: 0 }
    const fin = { x: 0, y: 40 }
    const tray = [{ x: 0, y: -20 }]
    assert.deepEqual(rutaAproximacion(inicio, tray, fin), [tray[0], inicio, fin])
  })

  it("en las esquinas el rumbo es la bisectriz", () => {
    const rumbos = rumbosRuta(
      [
        { x: 0, y: 0 },
        { x: 0, y: 10 },
        { x: 10, y: 10 },
      ],
      0,
    )
    assert.deepEqual(rumbos.map((g) => Math.round(g)), [0, 45, 90])
  })

  it("densificar pone un keyframe cada 2 m sin cambiar el movimiento ni las fases", () => {
    const poses: Pose[] = [
      { fase: "aproximacion", t: 0, x: 0, z: 0, yaw: 0, kmh: 36 },
      { fase: "impacto_inicial", t: 2, x: 0, z: 20, yaw: 0, kmh: 36 },
    ]
    const d = densificar(poses, 2)
    assert.equal(d.length, 11)
    assert.equal(d[0].fase, "aproximacion")
    assert.equal(d[5].fase, "aproximacion")
    assert.equal(d[10].fase, "impacto_inicial")
    assert.ok(Math.abs(d[5].z - 10) < 1e-9 && Math.abs(d[5].t - 1) < 1e-9)
    for (let i = 1; i < d.length; i++) assert.ok(Math.hypot(d[i].x - d[i - 1].x, d[i].z - d[i - 1].z) <= 2 + 1e-9)
  })

  it("no densifica tramos sin tiempo (vehículo sin velocidad)", () => {
    const poses: Pose[] = [
      { fase: "aproximacion", t: 1, x: 0, z: 0, yaw: 0, kmh: null },
      { fase: "impacto_inicial", t: 1, x: 0, z: 50, yaw: 0, kmh: null },
    ]
    assert.equal(densificar(poses).length, 2)
  })
})
