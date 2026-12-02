/*
 * Converted from the Sweet Home 3D 7.5 Java sources with JSweet 3.2.0 on 2026-11-22, modified for sweethome3djs-ts (docs/FORK.md).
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
 * A MVC controller for home page setup view.
 * @author Emmanuel Puybaret
 */
class PageSetupController implements Controller {
    public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PageSetupController";

    public static readonly __interfaces: string[] = ["com.eteks.sweethome3d.viewcontroller.Controller"];

    private readonly home: Home;

    private readonly preferences: UserPreferences;

    private readonly viewFactory: ViewFactory;

    private readonly undoSupport: javax.swing.undo.UndoableEditSupport;

    private readonly propertyChangeSupport: PropertyChangeSupport;

    private pageSetupView: DialogView | null = null;

    private print: HomePrint | null = null;

    /** Creates the controller of page setup with undo support. */
    public constructor(home: Home, preferences: UserPreferences, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport) {
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.setPrint(home.getPrint());
    }

    /** Returns the view associated with this controller. */
    public getView(): DialogView {
        if (this.pageSetupView == null) {
            this.pageSetupView = this.viewFactory.createPageSetupView(this.preferences, this);
        }
        return this.pageSetupView;
    }

    /** Displays the view controlled by this controller. */
    public displayView(parentView: View): void {
        this.getView().displayView(parentView);
    }

    /** Adds the property change <code>listener</code> in parameter to this controller. */
    public addPropertyChangeListener(property: PageSetupController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PageSetupController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.addPropertyChangeListener(property, listener);
    }

    /** Removes the property change <code>listener</code> in parameter from this controller. */
    public removePropertyChangeListener(property: PageSetupController.Property, listener: Home.Listener): void {
        if (property == null) {
            throw new TypeError('Cannot invoke "com.eteks.sweethome3d.viewcontroller.PageSetupController$Property.name()" because "property" is null');
        }
        this.propertyChangeSupport.removePropertyChangeListener(property, listener);
    }

    /** Sets the edited print attributes. */
    public setPrint(print: HomePrint | null): void {
        if (print !== this.print) {
            const oldPrint = this.print;
            this.print = print;
            this.propertyChangeSupport.firePropertyChange("PRINT", oldPrint, print);
        }
    }

    /** Returns the edited print attributes. */
    public getPrint(): HomePrint | null {
        return this.print;
    }

    /** Returns home printable levels. */
    public getPrintableLevels(): Level[] {
        return this.home.getLevels();
    }

    /** Controls the modification of home print attributes. */
    public modifyPageSetup(): void {
        const oldHomePrint = this.home.getPrint();
        const homePrint = this.getPrint();
        this.home.setPrint(homePrint);
        const undoableEdit = new PageSetupController.HomePrintModificationUndoableEdit(this.home, this.preferences, oldHomePrint, homePrint);
        this.undoSupport.postEdit(undoableEdit);
    }
}

namespace PageSetupController {
    /** The property that may be edited by the view associated to this controller. */
    export type Property = "PRINT";

    /**
     * Undoable edit for home print modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @author Emmanuel Puybaret
     */
    export class HomePrintModificationUndoableEdit extends LocalizedUndoableEdit {
        public static readonly __class: string = "com.eteks.sweethome3d.viewcontroller.PageSetupController.HomePrintModificationUndoableEdit";

        public static readonly __interfaces: string[] = ["javax.swing.undo.UndoableEdit"];

        private readonly home: Home;

        private readonly oldHomePrint: HomePrint | null;

        private readonly homePrint: HomePrint | null;

        public constructor(home: Home, preferences: UserPreferences, oldHomePrint: HomePrint | null, homePrint: HomePrint | null) {
            super(preferences, PageSetupController, "undoPageSetupName");
            this.home = home;
            this.oldHomePrint = oldHomePrint;
            this.homePrint = homePrint;
        }

        public undo(): void {
            super.undo();
            this.home.setPrint(this.oldHomePrint);
        }

        public redo(): void {
            super.redo();
            this.home.setPrint(this.homePrint);
        }
    }
}
