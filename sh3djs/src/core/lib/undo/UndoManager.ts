/*
 * javax.swing.undo.UndoManager for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * The edits of a document, undone and redone one at a time (a compound edit counts as one), up to a limit of 100 edits:
 * past it the edits farthest from the current one are discarded. It is the listener that {@link UndoableEditSupport} tells of
 * each edit.
 */
namespace javax.swing.undo {
    export class UndoManager extends CompoundEdit implements javax.swing.event.UndoableEditListener {
        public static readonly __class: string = "javax.swing.undo.UndoManager";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit", "javax.swing.event.UndoableEditListener"];

        /** How many edits are kept: past it the edits farthest from the current one are discarded. */
        private static readonly limit: number = 100;

        /** The index in <code>edits</code> of the edit a new one would follow: everything before it is done, everything from it undone. */
        private indexOfNextAdd: number;


        public constructor() {
            super();
            this.indexOfNextAdd = 0;
        }

        /** Discards the oldest edits over the limit. It runs just after an edit is added, when the current index is the end. */
        private trimForLimit(): void {
            this.trimEdits(0, this.edits.length - UndoManager.limit - 1);
        }

        /** Kills and drops the edits from index <code>from</code> to <code>to</code>, the last first, and moves the current index. */
        private trimEdits(from: number, to: number): void {
            if (from <= to) {
                for (let i = to; from <= i; i--) {
                    this.edits[i].die();
                    this.edits.splice(i, 1);
                }
                if (this.indexOfNextAdd > to) {
                    this.indexOfNextAdd -= to - from + 1;
                } else if (this.indexOfNextAdd >= from) {
                    this.indexOfNextAdd = from;
                }
            }
        }

        /** The edit that {@link #undo} will undo: the last significant one before the current index, or null. */
        protected editToBeUndone(): UndoableEdit | null {
            for (let i = this.indexOfNextAdd - 1; i >= 0; i--) {
                if (this.edits[i].isSignificant()) {
                    return this.edits[i];
                }
            }
            return null;
        }

        /** The edit that {@link #redo} will redo: the first significant one from the current index, or null. */
        protected editToBeRedone(): UndoableEdit | null {
            for (let i = this.indexOfNextAdd; i < this.edits.length; i++) {
                if (this.edits[i].isSignificant()) {
                    return this.edits[i];
                }
            }
            return null;
        }

        /** Undoes the edits back to <code>edit</code>, the insignificant ones between included. */
        private undoTo(edit: UndoableEdit): void {
            let next: UndoableEdit;
            do {
                next = this.edits[--this.indexOfNextAdd];
                next.undo();
            } while (next !== edit);
        }

        /** Redoes the edits up to <code>edit</code>, the insignificant ones between included. */
        private redoTo(edit: UndoableEdit): void {
            let next: UndoableEdit;
            do {
                next = this.edits[this.indexOfNextAdd++];
                next.redo();
            } while (next !== edit);
        }

        /** Undoes the edit to be undone, or, once the manager has ended, all of them as the compound edit it then is. */
        public undo(): void {
            if (this.inProgress) {
                const edit = this.editToBeUndone();
                if (edit == null) {
                    throw new CannotUndoException();
                }
                this.undoTo(edit);
            } else {
                super.undo();
            }
        }

        public canUndo(): boolean {
            if (this.inProgress) {
                const edit = this.editToBeUndone();
                return edit != null && edit.canUndo();
            }
            return super.canUndo();
        }

        /** Redoes the edit to be redone, or, once the manager has ended, all of them as the compound edit it then is. */
        public redo(): void {
            if (this.inProgress) {
                const edit = this.editToBeRedone();
                if (edit == null) {
                    throw new CannotRedoException();
                }
                this.redoTo(edit);
            } else {
                super.redo();
            }
        }

        public canRedo(): boolean {
            if (this.inProgress) {
                const edit = this.editToBeRedone();
                return edit != null && edit.canRedo();
            }
            return super.canRedo();
        }

        /**
         * Adds an edit after the current one, dropping the undone edits after it (they can no longer be redone), then discards the
         * edits over the limit. True while in progress.
         */
        public addEdit(edit: UndoableEdit): boolean {
            this.trimEdits(this.indexOfNextAdd, this.edits.length - 1);
            let added = super.addEdit(edit);
            if (this.inProgress) {
                added = true;
            }
            this.indexOfNextAdd = this.edits.length;
            this.trimForLimit();
            return added;
        }

        /** Ends the manager: the undone edits are dropped, and it is a compound edit that can no longer take edits. */
        public end(): void {
            super.end();
            this.trimEdits(this.indexOfNextAdd, this.edits.length - 1);
        }

        /** The name of the undo action: that of the edit to be undone, "Undo" when none. */
        public getUndoPresentationName(): string {
            if (this.inProgress) {
                const edit = this.editToBeUndone();
                return edit != null && edit.canUndo() ? edit.getUndoPresentationName() : AbstractUndoableEdit.UndoName;
            }
            return super.getUndoPresentationName();
        }

        /** The name of the redo action: that of the edit to be redone, "Redo" when none. */
        public getRedoPresentationName(): string {
            if (this.inProgress) {
                const edit = this.editToBeRedone();
                return edit != null && edit.canRedo() ? edit.getRedoPresentationName() : AbstractUndoableEdit.RedoName;
            }
            return super.getRedoPresentationName();
        }

        public undoableEditHappened(ev: javax.swing.event.UndoableEditEvent): void {
            this.addEdit(ev.getEdit());
        }
    }
}
