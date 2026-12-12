/*
 * javax.swing.undo.CompoundEdit for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * An edit made of other edits, undone and redone as one. It takes edits while it is in progress, until {@link #end}.
 */
namespace javax.swing.undo {
    export class CompoundEdit extends AbstractUndoableEdit {
        public static readonly __class: string = "javax.swing.undo.CompoundEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        // Kept under these names: the manager of an UndoManager reads them in the subclass
        protected inProgress: boolean;

        protected edits: UndoableEdit[];

        public constructor() {
            super();
            this.inProgress = true;
            this.edits = [];
        }

        /** Undoes the edits it holds, the last first. */
        public undo(): void {
            super.undo();
            for (let i = this.edits.length - 1; i >= 0; i--) {
                this.edits[i].undo();
            }
        }

        /** Redoes the edits it holds, the first first. */
        public redo(): void {
            super.redo();
            for (const edit of this.edits) {
                edit.redo();
            }
        }

        /** The last edit it holds, or null. */
        protected lastEdit(): UndoableEdit | null {
            return this.edits.length === 0 ? null : this.edits[this.edits.length - 1];
        }

        /** Kills its edits, the last first, then itself. */
        public die(): void {
            for (let i = this.edits.length - 1; i >= 0; i--) {
                this.edits[i].die();
            }
            super.die();
        }

        /**
         * Takes an edit while it is in progress: the last edit it holds may absorb it, else it may replace that last edit, else it
         * is kept after it. Answers false, and takes nothing, once it has ended.
         */
        public addEdit(edit: UndoableEdit): boolean {
            if (!this.inProgress) {
                return false;
            }
            const last = this.lastEdit();
            if (last == null) {
                this.edits.push(edit);
            } else if (!last.addEdit(edit)) {
                if (edit.replaceEdit(last)) {
                    this.edits.pop();
                }
                this.edits.push(edit);
            }
            return true;
        }

        /** Ends the edit: it takes no more edits and can be undone. */
        public end(): void {
            this.inProgress = false;
        }

        public canUndo(): boolean {
            return !this.isInProgress() && super.canUndo();
        }

        public canRedo(): boolean {
            return !this.isInProgress() && super.canRedo();
        }

        public isInProgress(): boolean {
            return this.inProgress;
        }

        /** Significant when one of its edits is. */
        public isSignificant(): boolean {
            return this.edits.some((edit): boolean => edit.isSignificant());
        }

        /** The name of its last edit, else none. */
        public getPresentationName(): string {
            const last = this.lastEdit();
            return last == null ? super.getPresentationName() : last.getPresentationName();
        }

        public getUndoPresentationName(): string {
            const last = this.lastEdit();
            return last == null ? super.getUndoPresentationName() : last.getUndoPresentationName();
        }

        public getRedoPresentationName(): string {
            const last = this.lastEdit();
            return last == null ? super.getRedoPresentationName() : last.getRedoPresentationName();
        }
    }
}
