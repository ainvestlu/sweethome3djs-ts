/*
 * Written for sweethome3djs-ts on 2026-12-15 (docs/FORK.md): the opening of a database, the creation of a missing object store and the
 * reading, writing, deleting and listing of records, which the contents and the home recorders each wrote out in full. Upstream's header follows.
 *
 * Sweet Home 3D, Copyright (c) 2024 Space Mushrooms <info@sweethome3d.com>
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
 * What an operation on an object store tells when it fails: a status (<code>undefined</code> for a failed request, the error thrown
 * otherwise) and a message.
 */
interface IndexedDBErrorObserver {
    error(status: unknown, message: string): void;
}

/**
 * The observer of <code>IndexedDBStore.get</code>: <code>found</code> with the record, <code>missing</code> when no record has the key.
 */
interface IndexedDBGetObserver extends IndexedDBErrorObserver {
    found(record: Record<string, unknown>): void;
    missing(): void;
}

/**
 * The observer of <code>IndexedDBStore.put</code> and <code>remove</code>: <code>done</code> once the request succeeded.
 */
interface IndexedDBDoneObserver extends IndexedDBErrorObserver {
    done(): void;
}

/**
 * The observer of <code>IndexedDBStore.keys</code>: <code>keysReady</code> with every key of the object store.
 */
interface IndexedDBKeysObserver extends IndexedDBErrorObserver {
    keysReady(keys: string[]): void;
}

/**
 * The observer of <code>IndexedDBStore.entries</code>: <code>entry</code> for each record in key order, then <code>end</code>.
 */
interface IndexedDBEntriesObserver extends IndexedDBErrorObserver {
    entry(key: string, record: Record<string, unknown>): void;
    end(): void;
}

/**
 * The operations on the object stores of IndexedDB the editor needs. An object store that doesn't exist yet is created, with the field
 * of the location as key path (a database that doesn't exist yet is created with it); the database is closed once the transaction
 * completes. A failure is told to the observer's <code>error</code>: a database that cannot be opened ("Can't connect to database ..."),
 * a request that fails ("Can't query in ...", "Can't store item in ...", "Can't delete in ..."), an exception, or no IndexedDB in the
 * browser (an <code>Error</code> named "indexedDB" and "indexedDB unavailable").
 */
namespace IndexedDBStore {
    /**
     * Opens the object store of <code>location</code> in a transaction of the given mode and calls <code>work</code> with them.
     */
    function run(location: IndexedDBLocation, mode: IDBTransactionMode, observer: IndexedDBErrorObserver,
                       work: (store: IDBObjectStore, transaction: IDBTransaction) => void): void {
        const upgradeNeeded = (request: IDBOpenDBRequest): void => {
            // The object store is missing: a new database has none, and a database is upgraded only to add this one
            if (!request.result.objectStoreNames.contains(location.objectStore)) {
                request.result.createObjectStore(location.objectStore, {keyPath: location.keyPathField});
            }
        };
        const opened = (request: IDBOpenDBRequest): void => {
            const database = request.result;
            try {
                if (!database.objectStoreNames.contains(location.objectStore)) {
                    // Reopen the database to create missing object store
                    database.close();
                    listen(indexedDB.open(location.databaseName, database.version + 1));
                } else {
                    const transaction = database.transaction(location.objectStore, mode);
                    transaction.addEventListener("complete", (): void => {
                        database.close();
                    });
                    work(transaction.objectStore(location.objectStore), transaction);
                }
            } catch (ex) {
                observer.error(ex, errorMessage(ex));
            }
        };
        const listen = (request: IDBOpenDBRequest): void => {
            request.addEventListener("upgradeneeded", (): void => upgradeNeeded(request));
            // An IDBRequest has no errorCode: the status was always undefined
            request.addEventListener("error", (): void => observer.error(undefined, "Can't connect to database " + location.databaseName));
            request.addEventListener("success", (): void => opened(request));
        };

        if (indexedDB != null) {
            listen(indexedDB.open(location.databaseName));
        } else {
            observer.error(new Error("indexedDB"), "indexedDB unavailable");
        }
    }

    /**
     * The message of a thrown value: the one of an error, else the value as a text.
     */
    function errorMessage(thrown: unknown): string {
        return thrown instanceof Error ? thrown.message : String(thrown);
    }

    /**
     * Reads the record with <code>key</code>.
     */
    export function get(location: IndexedDBLocation, key: string, observer: IndexedDBGetObserver): void {
        run(location, "readonly", observer, (store: IDBObjectStore): void => {
            const query = store.get(key);
            query.addEventListener("error", (): void => observer.error(undefined, "Can't query in " + location.objectStore));
            query.addEventListener("success", (): void => {
                const result: Record<string, unknown> | undefined = query.result;
                if (result !== undefined) {
                    observer.found(result);
                } else {
                    observer.missing();
                }
            });
        });
    }

    /**
     * Stores the record <code>makeRecord</code> returns, replacing the one with its key. The record is made once the transaction is open, so
     * that a time it holds is the time of the write.
     * @return an object whose <code>abort</code> method aborts the transaction, once there is one
     */
    export function put(location: IndexedDBLocation, makeRecord: () => Record<string, unknown>, observer: IndexedDBDoneObserver): AbortableOperation {
        const operations: AbortableOperation[] = [];
        run(location, "readwrite", observer, (store: IDBObjectStore, transaction: IDBTransaction): void => {
            const query = store.put(makeRecord());
            query.addEventListener("error", (): void => observer.error(undefined, "Can't store item in " + location.objectStore));
            query.addEventListener("success", (): void => observer.done());
            operations.push(transaction);
        });
        return {
            abort(): void {
                for (let i = 0; i < operations.length; i++) {
                    operations[i].abort();
                }
            }
        };
    }

    /**
     * Deletes the record with <code>key</code>.
     */
    export function remove(location: IndexedDBLocation, key: string, observer: IndexedDBDoneObserver): void {
        run(location, "readwrite", observer, (store: IDBObjectStore): void => {
            const query = store["delete"](key);
            query.addEventListener("error", (): void => observer.error(undefined, "Can't delete in " + location.objectStore));
            query.addEventListener("success", (): void => observer.done());
        });
    }

    /**
     * Lists the keys of the object store, all at once with <code>getAllKeys</code> when the browser has it, else with a cursor.
     */
    export function keys(location: IndexedDBLocation, observer: IndexedDBKeysObserver): void {
        if (IDBObjectStore.prototype.getAllKeys !== undefined) {
            run(location, "readonly", observer, (store: IDBObjectStore): void => {
                const query = store.getAllKeys();
                query.addEventListener("error", (): void => observer.error(undefined, "Can't query in " + location.objectStore));
                query.addEventListener("success", (): void => {
                    observer.keysReady(query.result.map(String));
                });
            });
        } else {
            const found: string[] = [];
            entries(location, {
                entry: (key: string): void => {
                    found.push(key);
                },
                end: (): void => observer.keysReady(found),
                error: (status: unknown, message: string): void => observer.error(status, message)
            });
        }
    }

    /**
     * Reads each record of the object store with a cursor, in key order.
     */
    export function entries(location: IndexedDBLocation, observer: IndexedDBEntriesObserver): void {
        run(location, "readonly", observer, (store: IDBObjectStore): void => {
            const query = store.openCursor();
            query.addEventListener("error", (): void => observer.error(undefined, "Can't query in " + location.objectStore));
            query.addEventListener("success", (): void => {
                const cursor = query.result;
                if (cursor != null) {
                    observer.entry(String(cursor.primaryKey), cursor.value);
                    cursor["continue"]();
                } else {
                    observer.end();
                }
            });
        });
    }
}
