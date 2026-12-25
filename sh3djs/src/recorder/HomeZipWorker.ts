/*
 * Written for sweethome3djs-ts on 2026-12-15 (docs/FORK.md): the save worker's entry. Upstream's JavaScript edition built the worker from a
 * text in HomeRecorder.js, loaded from a blob: URL; this is the script itself, which a page starts with <code>new Worker(url)</code>.
 *
 * Copyright (c) 2026 AInvest. Licensed under the GNU GPL version 3 or later, with no warranty: licenses/sweethome3djs-ts/NOTICE.
 *
 * Upstream's header follows.
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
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

/** What a worker scope has that a page does not: the function that loads the scripts of the worker. */
declare function importScripts(...urls: string[]): void;

/** The message the page sends the save worker: the home and what it needs to write the zip, as plain data. */
interface HomeZipRequest {
    /** The number the page gave this request: the reply carries it, so a page with several saves in flight tells its replies apart (carry item 97). */
    readonly id: number;
    readonly homeXmlEntry: string;
    readonly homeContents: HomeContentRecord[];
    readonly savedContentNames: SavedContentNames;
    readonly dataType: string;
    readonly compressionLevel: number;
}

/** The message the save worker answers: the id of the request, and the zip data or the error that stopped the writing. */
type HomeZipReply = {readonly id: number; readonly data: HomeZipData} | {readonly id: number; readonly status: unknown; readonly error: string};

/**
 * The save worker: it writes the home file a page asks for in a message, and answers with its data. The page keeps it alive between saves.
 */
namespace HomeZipWorker {
    /**
     * Writes the home file of <code>request</code> and tells <code>reply</code> its data, or the error that stopped the writing.
     */
    export function handle(request: HomeZipRequest, reply: (message: HomeZipReply) => void): void {
        const contents: URLContent[] = [];
        // A content named __proto__ is an ordinary key
        const savedContentNames = Object.create(null) as SavedContentNames;
        for (let i = 0; i < request.homeContents.length; i++) {
            const record = request.homeContents[i];
            const content = HomeZipWriter.contentOf(record);
            if (content instanceof LocalStorageURLContent) {
                reply({id: request.id, status: 0, error: "Data from localstorage not supported in workers"});
                return;
            }
            // The URL of the recreated content may differ from the page's
            savedContentNames[content.getURL()] = request.savedContentNames[record.url];
            contents.push(content);
        }
        new HomeZipWriter(request.compressionLevel).generateHomeZip(request.homeXmlEntry, contents, savedContentNames, request.dataType, {
            homeSaved: (homeXmlEntry: string, data: HomeZipData): void => reply({id: request.id, data}),
            homeError: (status: unknown, error: string): void => reply({id: request.id, status, error})
        });
    }
}

// In a worker, the script runs as the worker's own: it loads the zip library it needs and answers the messages of the page. On a page, which
// loads this script as a library, it does nothing.
if (typeof importScripts === "function") {
    importScripts("zip.min.js");
    onmessage = (ev: MessageEvent<unknown>): void => {
        HomeZipWorker.handle(ev.data as HomeZipRequest, (message: HomeZipReply): void => postMessage(message));
    };
}
