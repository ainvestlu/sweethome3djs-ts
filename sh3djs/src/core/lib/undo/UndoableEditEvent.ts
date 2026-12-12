/*
 * javax.swing.event.UndoableEditEvent for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * The event an {@link UndoableEditListener} receives: the undoable edit and the object that originated it.
 */
namespace javax.swing.event {
    export class UndoableEditEvent extends EventObject {
        public static readonly __class: string = "javax.swing.event.UndoableEditEvent";

        private readonly edit: javax.swing.undo.UndoableEdit;

        public constructor(source: unknown, edit: javax.swing.undo.UndoableEdit) {
            super(source);
            this.edit = edit;
        }

        /** The undoable edit this event carries. */
        public getEdit(): javax.swing.undo.UndoableEdit {
            return this.edit;
        }
    }
}
