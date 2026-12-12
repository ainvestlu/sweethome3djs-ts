/*
 * javax.swing.event.UndoableEditListener for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * A listener told of each undoable edit that happens.
 */
namespace javax.swing.event {
    export interface UndoableEditListener {
        /** Called when an undoable edit happens. */
        undoableEditHappened(ev: UndoableEditEvent): void;
    }
}
