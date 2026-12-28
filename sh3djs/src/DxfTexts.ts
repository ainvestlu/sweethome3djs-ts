/*
 * DxfTexts.ts
 *
 * Written for sweethome3djs-ts (2026-12-28, no Java original): the layers and the words of the DXF plan. Sweet Home 3D,
 * Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com> (the code it extends).
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's notice, for the Sweet Home 3D code this file extends:
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 59 Temple Place, Suite 330, Boston, MA  02111-1307  USA
 */

/** The layers of the DXF plan ({@link DxfPlan}) and its words, in the language of the user: English for a language it lacks. */
namespace DxfTexts {
    /** The layers, in the order of the file: the building, what is in it, the notes, then the installations. */
    export const KEYS = ["shell", "steel", "insulation", "board", "finish", "wall", "door", "window", "room", "area", "furniture", "kitchen", "bathroom", "equipment",
        "dimension", "text", "power", "light", "cold", "hot", "drain", "air"] as const;

    export type Key = typeof KEYS[number];

    const COLORS: Record<Key, number> = {shell: 5, steel: 140, insulation: 2, board: 32, finish: 9, wall: 7, door: 3, window: 4, room: 8, area: 3, furniture: 9, kitchen: 40,
        bathroom: 150, equipment: 200, dimension: 1, text: 7, power: 1, light: 30, cold: 5, hot: 10, drain: 34, air: 6};

    /** The installations: what is on these layers is worked out, not drawn by the user. */
    export const PROPOSED: readonly Key[] = ["power", "light", "cold", "hot", "drain", "air"];

    export interface Words {
        /** The names of the layers, in the order of {@link KEYS}. */
        readonly layers: string;
        readonly floor: string;
        readonly units: string;
        readonly north: string;
        /** Written on each layer of the installations. */
        readonly proposal: string;
        readonly panel: string;
        readonly supply: string;
    }

    const WORDS: Record<string, Words> = {
        en: {layers: "CONTAINER STEEL INSULATION BOARD INNER_FINISH WALLS DOORS WINDOWS ROOMS AREAS FURNITURE KITCHEN BATHROOM EQUIPMENT DIMENSIONS TEXTS ELEC_POWER ELEC_LIGHTING "
            + "WATER_COLD WATER_HOT DRAINAGE AIR_CONDITIONING", floor: "FLOOR", units: "Units: metres", north: "N", proposal: "AUTOMATIC PROPOSAL, TO BE CHECKED", panel: "PANEL", supply: "SUPPLY"},
        es: {layers: "CONTENEDOR ACERO AISLAMIENTO TABLERO ACABADO_INTERIOR MUROS PUERTAS VENTANAS ESTANCIAS SUPERFICIES MOBILIARIO COCINA BANO EQUIPOS COTAS TEXTOS ELEC_FUERZA ELEC_ILUMINACION "
            + "AGUA_FRIA AGUA_CALIENTE SANEAMIENTO CLIMATIZACION", floor: "PLANTA", units: "Unidades: metros", north: "N", proposal: "PROPUESTA AUTOMÁTICA, A REVISAR", panel: "CUADRO", supply: "ACOMETIDA"},
        fr: {layers: "CONTENEUR ACIER ISOLATION PANNEAU FINITION_INTERIEURE MURS PORTES FENETRES PIECES SURFACES MOBILIER CUISINE SALLE_DE_BAIN EQUIPEMENTS COTES TEXTES ELEC_PRISES ELEC_ECLAIRAGE "
            + "EAU_FROIDE EAU_CHAUDE EVACUATION CLIMATISATION", floor: "NIVEAU", units: "Unités : mètres", north: "N", proposal: "PROPOSITION AUTOMATIQUE, À VÉRIFIER", panel: "TABLEAU", supply: "ARRIVÉE"},
        de: {layers: "CONTAINER STAHL DAEMMUNG PLATTE INNENBEKLEIDUNG WAENDE TUEREN FENSTER RAEUME FLAECHEN MOEBEL KUECHE BAD GERAETE MASSE TEXTE ELEKTRO_STROM ELEKTRO_LICHT "
            + "WASSER_KALT WASSER_WARM ABWASSER KLIMA", floor: "GESCHOSS", units: "Einheiten: Meter", north: "N", proposal: "AUTOMATISCHER VORSCHLAG, ZU PRÜFEN", panel: "VERTEILER", supply: "ANSCHLUSS"}
    };

    export function wordsOf(language: string): Words {
        const words = WORDS[language.split(/[-_]/)[0].toLowerCase()];
        return words !== undefined ? words : WORDS["en"];
    }

    /** The name of each layer. */
    export function namesOf(words: Words): Record<Key, string> {
        const names = words.layers.split(" ");
        const byKey: Partial<Record<Key, string>> = {};
        KEYS.forEach((key: Key, i: number): void => {
            byKey[key] = names[i];
        });
        return byKey as Record<Key, string>;
    }

    export function layersOf(words: Words): DxfDrawing.Layer[] {
        const names = namesOf(words);
        return KEYS.map((key: Key): DxfDrawing.Layer => ({name: names[key], color: COLORS[key], dashed: key === "drain" || key === "light"}));
    }
}
