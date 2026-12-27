/*
 * BackendTexts.ts
 *
 * Written for sweethome3djs-ts (2026-12-24, docs/superpowers/plans/2026-12-24-page-code-wave-plan-6.md, no Java original): the words of the banners and dialogs of a design opened from a backend, in the fork's own table (never in upstream's localization files)
 * (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5). Sweet Home 3D, Copyright (c) 2024 Space Mushrooms
 * <info@sweethome3d.com> (the code it extends).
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

/**
 * The words of the backend's banners and dialogs (read-only, lock lost, login ended, a newer file, a failed save), in English, French, Spanish and German
 * (the languages of <code>ShadowLinesModel</code>'s table), English for any other. A text may hold <code>{name}</code> places, filled by
 * {@link BackendTexts.format}. Tested by tests/unit/page/BackendTexts.test.mjs.
 */
namespace BackendTexts {
    /** The words in one language. */
    export interface Texts {
        /** The banner of a design the user may not change. */
        readOnlyRights: string;
        /** The banner of a frozen design. */
        readOnlyFrozen: string;
        /** The banner of a design another user is editing: <code>{holder}</code> and <code>{since}</code>. */
        readOnlyLock: string;
        /** The same when the host did not name the holder. */
        readOnlyLockUnknown: string;
        /** The dialog of a lock another user took while this page was open: <code>{holder}</code> and <code>{since}</code>. */
        lockLostTitle: string;
        lockLostMessage: string;
        /** The same when the host did not name the holder. */
        lockLostUnknown: string;
        /** The dialog of a login that ended: the work is kept and the user logs in again. */
        sessionEndedTitle: string;
        sessionEndedMessage: string;
        loginButton: string;
        /** The dialog of a save that found a newer stored file. */
        staleTitle: string;
        staleMessage: string;
        saveAsNew: string;
        saveToComputer: string;
        keepEditing: string;
        /** The banner of a newer stored file found by a renewal of the lock. */
        newerFile: string;
        /** The same when it is a version the library published: <code>{version}</code>. */
        newerVersion: string;
        /** The question before the first save of a copy that follows its library design. */
        detachTitle: string;
        detachMessage: string;
        detachYes: string;
        /** The banner of a copy whose library published newer versions: <code>{version}</code> is the one it was made from. */
        libraryChanged: string;
        /** The button that compares the design with a newer version of it. */
        compare: string;
        comparing: string;
        compareFailed: string;
        /** The dialog of the changes that may be taken. */
        changesTitle: string;
        changesMessage: string;
        noChanges: string;
        saveChanges: string;
        added: string;
        changed: string;
        deleted: string;
        /** What a change's line adds: the project changed it too, <code>{name}</code> needs it, <code>{count}</code> objects of the project go with it, the level <code>{name}</code> comes back. */
        alsoMine: string;
        neededBy: string;
        losing: string;
        bringsLevel: string;
        noName: string;
        kindEnvironment: string;
        kindCompass: string;
        kindLevel: string;
        kindFurniture: string;
        kindWall: string;
        kindRoom: string;
        kindPolyline: string;
        kindDimensionLine: string;
        kindLabel: string;
        kindCamera: string;
        /** The dialog of a save that failed: the host's <code>{message}</code> when it refused, the HTTP <code>{status}</code>, a file of the design that could not be sent (<code>{name}</code>). */
        saveFailedTitle: string;
        saveRefused: string;
        saveFailed: string;
        saveNoAnswer: string;
        uploadFailed: string;
        saving: string;
        saved: string;
        /** The banner of work found in this browser after a closed tab or a crash. */
        recovered: string;
        /** The banner of a lock renewal that failed: no answer from the server, or its HTTP <code>{status}</code>. */
        renewalNoAnswer: string;
        renewalFailed: string;
        /** The question of unsaved work found in this browser for this design: its <code>{time}</code>; and what is added when it started from an older file than the stored one. */
        recoverTitle: string;
        /** What the note of the recovery question says of the time the work was kept ({time}). */
        recoverTime: string;
        recoverOlder: string;
        recoverYes: string;
        recoverNo: string;
        /** What the login dialog adds when the unsaved work could not be kept in this browser. */
        keepFailed: string;
    }

    const TEXTS: {[language: string]: Texts} = {
        en: {
            readOnlyRights: "You can look at this design but not change it: you do not have the right to save it.",
            readOnlyFrozen: "This design is frozen: you can look at it but not save it.",
            readOnlyLock: "{holder} has been editing this design since {since}. You can look at it but not save it.",
            readOnlyLockUnknown: "Another user is editing this design. You can look at it but not save it.",
            lockLostTitle: "Design taken over",
            lockLostMessage: "{holder} is now editing this design (since {since}). Your changes are kept in this page but cannot be saved here: save them to your computer.",
            lockLostUnknown: "Another user is now editing this design. Your changes are kept in this page but cannot be saved here: save them to your computer.",
            sessionEndedTitle: "Session ended",
            sessionEndedMessage: "Your login has ended. Your changes are kept in this browser: log in again to save them.",
            loginButton: "Log in",
            staleTitle: "A newer version exists",
            staleMessage: "Someone saved a newer version of this design. Yours was not saved and is kept in this page.",
            saveAsNew: "Save as a new design",
            saveToComputer: "Save to computer",
            keepEditing: "Keep editing",
            newerFile: "A newer version of this design has been saved. Saving now would be refused.",
            newerVersion: "The library has published version {version}. Saving now would be refused.",
            detachTitle: "Separate from the library?",
            detachMessage: "Saving separates this copy from the library: it will no longer receive its new versions automatically.",
            detachYes: "Save and separate",
            libraryChanged: "The library has changed since version {version}, the one this copy was made from.",
            compare: "Compare and take changes",
            comparing: "Comparing…",
            compareFailed: "The two versions could not be compared.",
            changesTitle: "Changes of the newer version",
            changesMessage: "The ticked changes are taken whole; everything else stays as it is in this page. Your unsaved work is saved with them.",
            noChanges: "This page already has every change of the newer version.",
            saveChanges: "Save with the ticked changes",
            added: "Added",
            changed: "Changed",
            deleted: "Deleted",
            alsoMine: "Also changed here: taking it replaces what this page has",
            neededBy: "Needed by {name}",
            losing: "Objects of this page that go with it: {count}",
            bringsLevel: "Brings back the level {name}",
            noName: "no name",
            kindEnvironment: "Environment (ground, sky, light)",
            kindCompass: "Compass",
            kindLevel: "Levels",
            kindFurniture: "Furniture",
            kindWall: "Walls",
            kindRoom: "Rooms",
            kindPolyline: "Polylines",
            kindDimensionLine: "Dimensions",
            kindLabel: "Texts",
            kindCamera: "Points of view",
            saveFailedTitle: "The design was not saved",
            saveRefused: "The server refused the design: {message}",
            saveFailed: "The server could not save the design (error {status}). Your changes are kept in this page: try again.",
            saveNoAnswer: "The server did not answer. Your changes are kept in this page: try again.",
            uploadFailed: "A file of the design could not be sent ({name}). Nothing was saved.",
            saving: "Saving…",
            saved: "Saved",
            recovered: "Unsaved work was recovered from this browser.",
            renewalNoAnswer: "The server did not answer: your editing lock may expire. Your changes are kept in this page.",
            renewalFailed: "The server could not renew your editing lock (error {status}): it may expire. Your changes are kept in this page.",
            recoverTitle: "Unsaved work found",
            recoverTime: "The work was kept in this browser on {time}.",
            recoverOlder: "It started from an older version of this design: a newer one has been saved since, so saving it will ask what to do.",
            recoverYes: "Recover",
            recoverNo: "Discard",
            keepFailed: "Your changes could not be kept in this browser: save them to your computer before logging in."
        },
        fr: {
            readOnlyRights: "Vous pouvez consulter ce projet mais pas le modifier\u00a0: vous n’avez pas le droit de l’enregistrer.",
            readOnlyFrozen: "Ce projet est gelé\u00a0: vous pouvez le consulter mais pas l’enregistrer.",
            readOnlyLock: "{holder} modifie ce projet depuis {since}. Vous pouvez le consulter mais pas l’enregistrer.",
            readOnlyLockUnknown: "Un autre utilisateur modifie ce projet. Vous pouvez le consulter mais pas l’enregistrer.",
            lockLostTitle: "Projet repris par un autre",
            lockLostMessage: "{holder} modifie maintenant ce projet (depuis {since}). Vos modifications restent dans cette page mais ne peuvent pas être enregistrées ici\u00a0: enregistrez-les sur votre ordinateur.",
            lockLostUnknown: "Un autre utilisateur modifie maintenant ce projet. Vos modifications restent dans cette page mais ne peuvent pas être enregistrées ici\u00a0: enregistrez-les sur votre ordinateur.",
            sessionEndedTitle: "Session terminée",
            sessionEndedMessage: "Votre connexion a pris fin. Vos modifications sont gardées dans ce navigateur\u00a0: reconnectez-vous pour les enregistrer.",
            loginButton: "Se connecter",
            staleTitle: "Une version plus récente existe",
            staleMessage: "Quelqu’un a enregistré une version plus récente de ce projet. La vôtre n’a pas été enregistrée et reste dans cette page.",
            saveAsNew: "Enregistrer comme nouveau projet",
            saveToComputer: "Enregistrer sur l’ordinateur",
            keepEditing: "Continuer à modifier",
            newerFile: "Une version plus récente de ce projet a été enregistrée. Un enregistrement serait refusé.",
            newerVersion: "La bibliothèque a publié la version {version}. Un enregistrement serait refusé.",
            detachTitle: "Séparer de la bibliothèque\u00a0?",
            detachMessage: "Enregistrer sépare cette copie de la bibliothèque\u00a0: elle ne recevra plus ses nouvelles versions automatiquement.",
            detachYes: "Enregistrer et séparer",
            libraryChanged: "La bibliothèque a changé depuis la version {version}, celle dont vient cette copie.",
            compare: "Comparer et reprendre des changements",
            comparing: "Comparaison…",
            compareFailed: "Les deux versions n’ont pas pu être comparées.",
            changesTitle: "Changements de la version plus récente",
            changesMessage: "Les changements cochés sont repris en entier\u00a0; tout le reste demeure tel qu’il est dans cette page. Votre travail non enregistré est enregistré avec eux.",
            noChanges: "Cette page a déjà tous les changements de la version plus récente.",
            saveChanges: "Enregistrer avec les changements cochés",
            added: "Ajouté",
            changed: "Modifié",
            deleted: "Supprimé",
            alsoMine: "Modifié ici aussi\u00a0: le reprendre remplace ce qu’a cette page",
            neededBy: "Nécessaire à {name}",
            losing: "Objets de cette page qui partent avec lui\u00a0: {count}",
            bringsLevel: "Rétablit le niveau {name}",
            noName: "sans nom",
            kindEnvironment: "Environnement (sol, ciel, lumière)",
            kindCompass: "Boussole",
            kindLevel: "Niveaux",
            kindFurniture: "Mobilier",
            kindWall: "Murs",
            kindRoom: "Pièces",
            kindPolyline: "Polylignes",
            kindDimensionLine: "Cotes",
            kindLabel: "Textes",
            kindCamera: "Points de vue",
            saveFailedTitle: "Le projet n’a pas été enregistré",
            saveRefused: "Le serveur a refusé le projet\u00a0: {message}",
            saveFailed: "Le serveur n’a pas pu enregistrer le projet (erreur {status}). Vos modifications restent dans cette page\u00a0: réessayez.",
            saveNoAnswer: "Le serveur n’a pas répondu. Vos modifications restent dans cette page\u00a0: réessayez.",
            uploadFailed: "Un fichier du projet n’a pas pu être envoyé ({name}). Rien n’a été enregistré.",
            saving: "Enregistrement…",
            saved: "Enregistré",
            recovered: "Un travail non enregistré a été retrouvé dans ce navigateur.",
            renewalNoAnswer: "Le serveur n’a pas répondu\u00a0: votre verrou de modification peut expirer. Vos modifications restent dans cette page.",
            renewalFailed: "Le serveur n’a pas pu renouveler votre verrou de modification (erreur {status})\u00a0: il peut expirer. Vos modifications restent dans cette page.",
            recoverTitle: "Travail non enregistré retrouvé",
            recoverTime: "Le travail a été gardé dans ce navigateur le {time}.",
            recoverOlder: "Il part d’une version plus ancienne de ce projet\u00a0: une plus récente a été enregistrée depuis, l’enregistrer demandera quoi faire.",
            recoverYes: "Récupérer",
            recoverNo: "Abandonner",
            keepFailed: "Vos modifications n’ont pas pu être gardées dans ce navigateur\u00a0: enregistrez-les sur votre ordinateur avant de vous reconnecter."
        },
        es: {
            readOnlyRights: "Puede ver este diseño pero no modificarlo: no tiene derecho a guardarlo.",
            readOnlyFrozen: "Este diseño está congelado: puede verlo pero no guardarlo.",
            readOnlyLock: "{holder} edita este diseño desde {since}. Puede verlo pero no guardarlo.",
            readOnlyLockUnknown: "Otro usuario edita este diseño. Puede verlo pero no guardarlo.",
            lockLostTitle: "Diseño tomado por otra persona",
            lockLostMessage: "{holder} edita ahora este diseño (desde {since}). Sus cambios se conservan en esta página pero no se pueden guardar aquí: guárdelos en su ordenador.",
            lockLostUnknown: "Otro usuario edita ahora este diseño. Sus cambios se conservan en esta página pero no se pueden guardar aquí: guárdelos en su ordenador.",
            sessionEndedTitle: "Sesión terminada",
            sessionEndedMessage: "Su sesión ha terminado. Sus cambios se conservan en este navegador: vuelva a iniciar sesión para guardarlos.",
            loginButton: "Iniciar sesión",
            staleTitle: "Existe una versión más reciente",
            staleMessage: "Alguien guardó una versión más reciente de este diseño. La suya no se guardó y se conserva en esta página.",
            saveAsNew: "Guardar como diseño nuevo",
            saveToComputer: "Guardar en el ordenador",
            keepEditing: "Seguir editando",
            newerFile: "Se ha guardado una versión más reciente de este diseño. Guardar ahora sería rechazado.",
            newerVersion: "La biblioteca publicó la versión {version}. Guardar ahora sería rechazado.",
            detachTitle: "¿Separar de la biblioteca?",
            detachMessage: "Guardar separa esta copia de la biblioteca: ya no recibirá sus nuevas versiones automáticamente.",
            detachYes: "Guardar y separar",
            libraryChanged: "La biblioteca cambió desde la versión {version}, la que dio origen a esta copia.",
            compare: "Comparar y traer cambios",
            comparing: "Comparando…",
            compareFailed: "No se pudieron comparar las dos versiones.",
            changesTitle: "Cambios de la versión más reciente",
            changesMessage: "Los cambios marcados se traen enteros; todo lo demás queda como está en esta página. Tu trabajo sin guardar se guarda con ellos.",
            noChanges: "Esta página ya tiene todos los cambios de la versión más reciente.",
            saveChanges: "Guardar con los cambios marcados",
            added: "Añadido",
            changed: "Cambiado",
            deleted: "Eliminado",
            alsoMine: "También cambiado aquí: traerlo sustituye lo que tiene esta página",
            neededBy: "Lo necesita {name}",
            losing: "Objetos de esta página que se van con él: {count}",
            bringsLevel: "Recupera el nivel {name}",
            noName: "sin nombre",
            kindEnvironment: "Entorno (suelo, cielo, luz)",
            kindCompass: "Brújula",
            kindLevel: "Niveles",
            kindFurniture: "Muebles",
            kindWall: "Paredes",
            kindRoom: "Habitaciones",
            kindPolyline: "Polilíneas",
            kindDimensionLine: "Cotas",
            kindLabel: "Textos",
            kindCamera: "Puntos de vista",
            saveFailedTitle: "El diseño no se guardó",
            saveRefused: "El servidor rechazó el diseño: {message}",
            saveFailed: "El servidor no pudo guardar el diseño (error {status}). Sus cambios se conservan en esta página: inténtelo de nuevo.",
            saveNoAnswer: "El servidor no respondió. Sus cambios se conservan en esta página: inténtelo de nuevo.",
            uploadFailed: "No se pudo enviar un archivo del diseño ({name}). No se guardó nada.",
            saving: "Guardando…",
            saved: "Guardado",
            recovered: "Se recuperó trabajo sin guardar de este navegador.",
            renewalNoAnswer: "El servidor no respondió: su bloqueo de edición puede caducar. Sus cambios se conservan en esta página.",
            renewalFailed: "El servidor no pudo renovar su bloqueo de edición (error {status}): puede caducar. Sus cambios se conservan en esta página.",
            recoverTitle: "Trabajo sin guardar encontrado",
            recoverTime: "El trabajo se conservó en este navegador el {time}.",
            recoverOlder: "Parte de una versión más antigua de este diseño: desde entonces se guardó una más reciente, así que al guardarlo se preguntará qué hacer.",
            recoverYes: "Recuperar",
            recoverNo: "Descartar",
            keepFailed: "No se pudieron conservar sus cambios en este navegador: guárdelos en su ordenador antes de iniciar sesión."
        },
        de: {
            readOnlyRights: "Sie können diesen Entwurf ansehen, aber nicht ändern: Sie haben kein Recht, ihn zu speichern.",
            readOnlyFrozen: "Dieser Entwurf ist eingefroren: Sie können ihn ansehen, aber nicht speichern.",
            readOnlyLock: "{holder} bearbeitet diesen Entwurf seit {since}. Sie können ihn ansehen, aber nicht speichern.",
            readOnlyLockUnknown: "Ein anderer Benutzer bearbeitet diesen Entwurf. Sie können ihn ansehen, aber nicht speichern.",
            lockLostTitle: "Entwurf übernommen",
            lockLostMessage: "{holder} bearbeitet diesen Entwurf jetzt (seit {since}). Ihre Änderungen bleiben auf dieser Seite, können hier aber nicht gespeichert werden: speichern Sie sie auf Ihrem Computer.",
            lockLostUnknown: "Ein anderer Benutzer bearbeitet diesen Entwurf jetzt. Ihre Änderungen bleiben auf dieser Seite, können hier aber nicht gespeichert werden: speichern Sie sie auf Ihrem Computer.",
            sessionEndedTitle: "Sitzung beendet",
            sessionEndedMessage: "Ihre Anmeldung ist abgelaufen. Ihre Änderungen bleiben in diesem Browser erhalten: melden Sie sich erneut an, um sie zu speichern.",
            loginButton: "Anmelden",
            staleTitle: "Es gibt eine neuere Version",
            staleMessage: "Jemand hat eine neuere Version dieses Entwurfs gespeichert. Ihre wurde nicht gespeichert und bleibt auf dieser Seite.",
            saveAsNew: "Als neuen Entwurf speichern",
            saveToComputer: "Auf dem Computer speichern",
            keepEditing: "Weiter bearbeiten",
            newerFile: "Eine neuere Version dieses Entwurfs wurde gespeichert. Ein Speichern würde abgelehnt.",
            newerVersion: "Die Bibliothek hat Version {version} veröffentlicht. Ein Speichern würde abgelehnt.",
            detachTitle: "Von der Bibliothek trennen?",
            detachMessage: "Speichern trennt diese Kopie von der Bibliothek: Sie erhält deren neue Versionen nicht mehr automatisch.",
            detachYes: "Speichern und trennen",
            libraryChanged: "Die Bibliothek hat sich seit Version {version} geändert, aus der diese Kopie stammt.",
            compare: "Vergleichen und Änderungen übernehmen",
            comparing: "Vergleich läuft…",
            compareFailed: "Die beiden Versionen konnten nicht verglichen werden.",
            changesTitle: "Änderungen der neueren Version",
            changesMessage: "Die angekreuzten Änderungen werden ganz übernommen; alles andere bleibt, wie es auf dieser Seite ist. Ihre ungespeicherte Arbeit wird mit ihnen gespeichert.",
            noChanges: "Diese Seite hat bereits alle Änderungen der neueren Version.",
            saveChanges: "Mit den angekreuzten Änderungen speichern",
            added: "Hinzugefügt",
            changed: "Geändert",
            deleted: "Gelöscht",
            alsoMine: "Auch hier geändert: Übernehmen ersetzt, was diese Seite hat",
            neededBy: "Benötigt von {name}",
            losing: "Objekte dieser Seite, die damit wegfallen: {count}",
            bringsLevel: "Stellt die Ebene {name} wieder her",
            noName: "ohne Namen",
            kindEnvironment: "Umgebung (Boden, Himmel, Licht)",
            kindCompass: "Kompass",
            kindLevel: "Ebenen",
            kindFurniture: "Möbel",
            kindWall: "Wände",
            kindRoom: "Räume",
            kindPolyline: "Polylinien",
            kindDimensionLine: "Maße",
            kindLabel: "Texte",
            kindCamera: "Ansichtspunkte",
            saveFailedTitle: "Der Entwurf wurde nicht gespeichert",
            saveRefused: "Der Server hat den Entwurf abgelehnt: {message}",
            saveFailed: "Der Server konnte den Entwurf nicht speichern (Fehler {status}). Ihre Änderungen bleiben auf dieser Seite: versuchen Sie es erneut.",
            saveNoAnswer: "Der Server hat nicht geantwortet. Ihre Änderungen bleiben auf dieser Seite: versuchen Sie es erneut.",
            uploadFailed: "Eine Datei des Entwurfs konnte nicht gesendet werden ({name}). Es wurde nichts gespeichert.",
            saving: "Speichern…",
            saved: "Gespeichert",
            recovered: "Nicht gespeicherte Arbeit wurde in diesem Browser wiederhergestellt.",
            renewalNoAnswer: "Der Server hat nicht geantwortet: Ihre Bearbeitungssperre kann ablaufen. Ihre Änderungen bleiben auf dieser Seite.",
            renewalFailed: "Der Server konnte Ihre Bearbeitungssperre nicht erneuern (Fehler {status}): sie kann ablaufen. Ihre Änderungen bleiben auf dieser Seite.",
            recoverTitle: "Nicht gespeicherte Arbeit gefunden",
            recoverTime: "Die Arbeit wurde am {time} in diesem Browser behalten.",
            recoverOlder: "Sie geht von einer älteren Version dieses Entwurfs aus: seitdem wurde eine neuere gespeichert, beim Speichern wird daher nachgefragt.",
            recoverYes: "Wiederherstellen",
            recoverNo: "Verwerfen",
            keepFailed: "Ihre Änderungen konnten nicht in diesem Browser behalten werden: speichern Sie sie auf Ihrem Computer, bevor Sie sich anmelden."
        }
    };

    /** The languages of the table. */
    export const LANGUAGES: string[] = ["en", "fr", "es", "de"];

    /** Returns the words in <code>language</code> (<code>UserPreferences.getLanguage()</code>: "es", "fr_FR", "de"...), English for a language the table lacks. */
    export function get(language: string): Texts {
        const base = language.split(/[-_]/)[0].toLowerCase();
        return LANGUAGES.indexOf(base) >= 0 ? TEXTS[base] : TEXTS["en"];
    }

    /** Pads <code>value</code> to two digits. */
    function two(value: number): string {
        return (value < 10 ? "0" : "") + value;
    }

    /**
     * Returns a time as the banners and dialogs show it, <code>YYYY-MM-DD HH:MM</code> in the browser's time zone. <code>value</code> is a number of milliseconds
     * or an ISO 8601 text (the backend's <code>since</code>); a text that is no date is shown as it is.
     */
    export function formatTime(value: number | string): string {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
            return String(value);
        }
        return date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate()) + " " + two(date.getHours()) + ":" + two(date.getMinutes());
    }

    /** Returns the banner of a read-only design: the user's rights, a frozen design, or the lock another user holds (<code>holder</code> and <code>since</code>). */
    export function readOnlyLine(texts: Texts, readOnly: BackendSettings.ReadOnly): string {
        if (readOnly.reason === "rights") {
            return texts.readOnlyRights;
        } else if (readOnly.reason === "frozen") {
            return texts.readOnlyFrozen;
        }
        if (readOnly.holder == null || readOnly.holder.length === 0) {
            return texts.readOnlyLockUnknown;
        }
        return format(texts.readOnlyLock, holderAndSince(readOnly.holder, readOnly.since));
    }

    /** Returns the title and the message of a conflict: a lock another user took (<code>lock</code>) or a newer stored file (<code>stale</code>). */
    export function conflictText(texts: Texts, error: "lock" | "stale", holder: string | null, since: string | null): {title: string, message: string} {
        if (error === "stale") {
            return {title: texts.staleTitle, message: texts.staleMessage};
        }
        if (holder == null || holder.length === 0) {
            return {title: texts.lockLostTitle, message: texts.lockLostUnknown};
        }
        return {title: texts.lockLostTitle, message: format(texts.lockLostMessage, holderAndSince(holder, since))};
    }

    /** Returns the banner of a lock renewal that failed (<code>status</code> 0: no answer). */
    export function renewalLine(texts: Texts, status: number): string {
        return status === 0 ? texts.renewalNoAnswer : format(texts.renewalFailed, {status: String(status)});
    }

    /** The places a named lock holder fills: the name and the time (empty when the host gave none). */
    function holderAndSince(holder: string, since: string | null): {[name: string]: string} {
        return {holder, since: since == null ? "" : formatTime(since)};
    }

    /** Returns <code>text</code> with each <code>{name}</code> replaced by <code>values[name]</code> (a place with no value stays as it is). */
    export function format(text: string, values: {[name: string]: string}): string {
        return text.replace(/\{([A-Za-z]+)\}/g, (place: string, name: string): string =>
            Object.prototype.hasOwnProperty.call(values, name) ? values[name] : place);
    }
}
