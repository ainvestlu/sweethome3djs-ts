/*
 * The local contents of URLContent.js (content kept in the browser: <code>localstorage://</code> and <code>indexeddb://</code> URLs),
 * which stay JavaScript until the page-code wave's plan 5 (Task 4 of plan 3b deletes this file). <code>URLContent.fromURL</code>
 * makes them, so the recorder project declares the two it reads: a project is compiled before the scripts that define these classes
 * and calls them only when it runs.
 */

/** Content kept in <code>localStorage</code>. */
declare class LocalStorageURLContent extends URLContent {
    public static readonly LOCAL_STORAGE_PREFIX: string;
    public constructor(url: string);
}

/** Content kept in IndexedDB. */
declare class IndexedDBURLContent extends URLContent {
    public static readonly INDEXED_DB_PREFIX: string;
    public constructor(url: string);
}
