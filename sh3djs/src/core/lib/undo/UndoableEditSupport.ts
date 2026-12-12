/*
 * javax.swing.undo.UndoableEditSupport for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * Holds the listeners of undoable edits and tells them each edit that is posted. Between {@link #beginUpdate} and the matching
 * {@link #endUpdate} the edits posted are gathered in a compound edit, which is posted as one when the outermost update ends.
 */
namespace javax.swing.undo {
    export class UndoableEditSupport {
        public static readonly __class: string = "javax.swing.undo.UndoableEditSupport";

        private updateLevel: number;

        private compoundEdit: CompoundEdit | null;

        private listeners: javax.swing.event.UndoableEditListener[];

        private readonly realSource: unknown;

        /**
         * Creates a support whose events come from <code>source</code>, or from the support itself when the source is null or missing.
         */
        public constructor(source?: unknown) {
            this.realSource = source == null ? this : source;
            this.updateLevel = 0;
            this.compoundEdit = null;
            this.listeners = [];
        }

        public addUndoableEditListener(listener: javax.swing.event.UndoableEditListener): void {
            this.listeners.push(listener);
        }

        /** Removes the first occurrence of <code>listener</code>. */
        public removeUndoableEditListener(listener: javax.swing.event.UndoableEditListener): void {
            const index = this.listeners.indexOf(listener);
            if (index >= 0) {
                this.listeners.splice(index, 1);
            }
        }

        /** A copy of the listeners, in the order they were added. */
        public getUndoableEditListeners(): javax.swing.event.UndoableEditListener[] {
            return this.listeners.slice();
        }

        /** Tells the listeners, as they were when it starts, of an edit: a listener added meanwhile is told of the next one. */
        protected _postEdit(edit: UndoableEdit): void {
            const ev = new javax.swing.event.UndoableEditEvent(this.realSource, edit);
            for (const listener of this.listeners.slice()) {
                listener.undoableEditHappened(ev);
            }
        }

        /** Tells the listeners of an edit, or adds it to the compound edit of the update in progress. */
        public postEdit(edit: UndoableEdit): void {
            if (this.updateLevel === 0) {
                this._postEdit(edit);
            } else {
                // an update in progress made it; after an endUpdate with no beginUpdate it is null, a NullPointerException in Java too
                this.compoundEdit!.addEdit(edit);
            }
        }

        /** Starts an update, which may be nested in another. */
        public beginUpdate(): void {
            if (this.updateLevel === 0) {
                this.compoundEdit = this.createCompoundEdit();
            }
            this.updateLevel++;
        }

        /** Makes the compound edit of an update: the place to make another kind. */
        protected createCompoundEdit(): CompoundEdit {
            return new CompoundEdit();
        }

        /** Ends an update: the outermost one ends the compound edit and posts it. */
        public endUpdate(): void {
            this.updateLevel--;
            if (this.updateLevel === 0) {
                // the level was 1, so beginUpdate made it
                const compound = this.compoundEdit!;
                compound.end();
                this._postEdit(compound);
                this.compoundEdit = null;
            }
        }
    }
}
