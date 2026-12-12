/*
 * javax.swing.undo.UndoableEdit for sweethome3djs-ts (a fork of Sweet Home 3D JS, GNU General Public License v2 or later), written in TypeScript from the
 * documented behaviour of Java's class (OpenJDK 21, java.desktop) and checked against what OpenJDK 21 prints
 * (tests/unit/fixtures/undo/undo.txt, docs/TESTING.md, "Libraries"). It holds no code of the JDK.
 */
/**
 * An operation that the user can undo and redo.
 */
namespace javax.swing.undo {
    export interface UndoableEdit {
        /** Undoes this edit; throws <code>CannotUndoException</code> when {@link #canUndo} is false. */
        undo(): void;

        /** Whether this edit can be undone. */
        canUndo(): boolean;

        /** Redoes this edit; throws <code>CannotRedoException</code> when {@link #canRedo} is false. */
        redo(): void;

        /** Whether this edit can be redone. */
        canRedo(): boolean;

        /** Tells this edit that it will never be undone or redone again. */
        die(): void;

        /** Lets this edit absorb <code>edit</code>, a later one; true when it did, so that the caller drops it. */
        addEdit(edit: UndoableEdit): boolean;

        /** Lets this edit take the place of <code>edit</code>, an earlier one; true when it did. */
        replaceEdit(edit: UndoableEdit): boolean;

        /** Whether undoing or redoing this edit is worth showing to the user. */
        isSignificant(): boolean;

        /** The name of this edit, empty when it has none. */
        getPresentationName(): string;

        /** The name of the undo action: "Undo" followed by the presentation name, if any. */
        getUndoPresentationName(): string;

        /** The name of the redo action: "Redo" followed by the presentation name, if any. */
        getRedoPresentationName(): string;
    }
}
