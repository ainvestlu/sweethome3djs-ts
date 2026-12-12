/*
 * javax.swing.undo.AbstractUndoableEdit for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * The base of the undoable edits: alive and done when it is made, undone or redone in turn, dead for good once it is
 * {@link #die}d. Names are English, "Undo" and "Redo", as Java's are without a look and feel.
 */
namespace javax.swing.undo {
    export class AbstractUndoableEdit implements UndoableEdit {
        public static readonly __class: string = "javax.swing.undo.AbstractUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        /** What starts the name of the undo action. */
        protected static readonly UndoName: string = "Undo";

        /** What starts the name of the redo action. */
        protected static readonly RedoName: string = "Redo";

        // Kept under these names: IncrementalHomeRecorder leaves them out of the edits it stores
        private hasBeenDone: boolean;

        private alive: boolean;

        public constructor() {
            this.hasBeenDone = true;
            this.alive = true;
        }

        public die(): void {
            this.alive = false;
        }

        public undo(): void {
            if (!this.canUndo()) {
                throw new CannotUndoException();
            }
            this.hasBeenDone = false;
        }

        public canUndo(): boolean {
            return this.alive && this.hasBeenDone;
        }

        public redo(): void {
            if (!this.canRedo()) {
                throw new CannotRedoException();
            }
            this.hasBeenDone = true;
        }

        public canRedo(): boolean {
            return this.alive && !this.hasBeenDone;
        }

        /** Absorbs nothing. */
        public addEdit(edit: UndoableEdit): boolean {
            return false;
        }

        /** Replaces nothing. */
        public replaceEdit(edit: UndoableEdit): boolean {
            return false;
        }

        public isSignificant(): boolean {
            return true;
        }

        /** No name. */
        public getPresentationName(): string {
            return "";
        }

        public getUndoPresentationName(): string {
            const name = this.getPresentationName();
            return name === "" ? AbstractUndoableEdit.UndoName : `${AbstractUndoableEdit.UndoName} ${name}`;
        }

        public getRedoPresentationName(): string {
            const name = this.getPresentationName();
            return name === "" ? AbstractUndoableEdit.RedoName : `${AbstractUndoableEdit.RedoName} ${name}`;
        }
    }
}
