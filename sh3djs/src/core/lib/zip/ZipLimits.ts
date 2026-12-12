/**
 * What a zip archive may hold, checked before any entry is inflated, so that a hostile file is refused instead of exhausting the
 * memory of the tab (ruling L1-F). Each entry's inflated size must also equal its declared size, which the reader checks.
 */
class ZipLimits {
    /** The most entries an archive may hold. */
    public readonly maxEntries: number;
    /** The most bytes the entries of an archive may hold once inflated, all together. */
    public readonly maxTotalSize: number;

    /** The defaults: 10 000 entries, 256 MiB. */
    public constructor(maxEntries: number = 10000, maxTotalSize: number = 268435456) {
        this.maxEntries = maxEntries;
        this.maxTotalSize = maxTotalSize;
    }
}
