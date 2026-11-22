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
 * Creates the controller of page setup with undo support.
 * @param {Home} home
 * @param {UserPreferences} preferences
 * @param {Object} viewFactory
 * @param {javax.swing.undo.UndoableEditSupport} undoSupport
 * @class
 * @author Emmanuel Puybaret
 * @ignore
 */
class PageSetupController implements Controller {
    /*private*/ home: Home;

    /*private*/ preferences: any;

    /*private*/ viewFactory: ViewFactory;

    /*private*/ undoSupport: javax.swing.undo.UndoableEditSupport;

    /*private*/ propertyChangeSupport: PropertyChangeSupport;

    /*private*/ pageSetupView: DialogView;

    /*private*/ print: HomePrint;

    public constructor(home: Home, preferences: any, viewFactory: ViewFactory, undoSupport: javax.swing.undo.UndoableEditSupport) {
        if (this.home === undefined) { this.home = null; }
        if (this.preferences === undefined) { this.preferences = null; }
        if (this.viewFactory === undefined) { this.viewFactory = null; }
        if (this.undoSupport === undefined) { this.undoSupport = null; }
        if (this.propertyChangeSupport === undefined) { this.propertyChangeSupport = null; }
        if (this.pageSetupView === undefined) { this.pageSetupView = null; }
        if (this.print === undefined) { this.print = null; }
        this.home = home;
        this.preferences = preferences;
        this.viewFactory = viewFactory;
        this.undoSupport = undoSupport;
        this.propertyChangeSupport = new PropertyChangeSupport(this);
        this.setPrint(home.getPrint());
    }

    /**
     * Returns the view associated with this controller.
     * @return {Object}
     */
    public getView(): DialogView {
        if (this.pageSetupView == null){
            this.pageSetupView = this.viewFactory.createPageSetupView(this.preferences, this);
        }
        return this.pageSetupView;
    }

    /**
     * Displays the view controlled by this controller.
     * @param {Object} parentView
     */
    public displayView(parentView: View) {
        this.getView().displayView(parentView);
    }

    /**
     * Adds the property change <code>listener</code> in parameter to this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public addPropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.addPropertyChangeListener(/* name */property, listener);
    }

    /**
     * Removes the property change <code>listener</code> in parameter from this controller.
     * @param {string} property
     * @param {PropertyChangeListener} listener
     */
    public removePropertyChangeListener(property: any, listener: PropertyChangeListener) {
        this.propertyChangeSupport.removePropertyChangeListener(/* name */property, listener);
    }

    /**
     * Sets the edited print attributes.
     * @param {HomePrint} print
     */
    public setPrint(print: HomePrint) {
        if (print !== this.print){
            const oldPrint: HomePrint = this.print;
            this.print = print;
            this.propertyChangeSupport.firePropertyChange(/* name */"PRINT", oldPrint, print);
        }
    }

    /**
     * Returns the edited print attributes.
     * @return {HomePrint}
     */
    public getPrint(): HomePrint {
        return this.print;
    }

    /**
     * Returns home printable levels.
     * @return {Level[]}
     */
    public getPrintableLevels(): Array<Level> {
        return this.home.getLevels();
    }

    /**
     * Controls the modification of home print attributes.
     */
    public modifyPageSetup() {
        const oldHomePrint: HomePrint = this.home.getPrint();
        const homePrint: HomePrint = this.getPrint();
        this.home.setPrint(homePrint);
        const undoableEdit: javax.swing.undo.UndoableEdit = new PageSetupController.HomePrintModificationUndoableEdit(this.home, this.preferences, oldHomePrint, homePrint);
        this.undoSupport.postEdit(undoableEdit);
    }
}
PageSetupController["__class"] = "com.eteks.sweethome3d.viewcontroller.PageSetupController";
PageSetupController["__interfaces"] = ["com.eteks.sweethome3d.viewcontroller.Controller"];



namespace PageSetupController {

    /**
     * Undoable edit for home print modification. This class isn't anonymous to avoid
     * being bound to controller and its view.
     * @extends LocalizedUndoableEdit
     * @class
     */
    export class HomePrintModificationUndoableEdit extends LocalizedUndoableEdit {
        home: Home;

        oldHomePrint: HomePrint;

        homePrint: HomePrint;

        constructor(home: Home, preferences: any, oldHomePrint: HomePrint, homePrint: HomePrint) {
            super(preferences, PageSetupController, "undoPageSetupName");
            if (this.home === undefined) { this.home = null; }
            if (this.oldHomePrint === undefined) { this.oldHomePrint = null; }
            if (this.homePrint === undefined) { this.homePrint = null; }
            this.home = home;
            this.oldHomePrint = oldHomePrint;
            this.homePrint = homePrint;
        }

        /**
         * 
         */
        public undo() {
            super.undo();
            this.home.setPrint(this.oldHomePrint);
        }

        /**
         * 
         */
        public redo() {
            super.redo();
            this.home.setPrint(this.homePrint);
        }
    }
    HomePrintModificationUndoableEdit["__class"] = "com.eteks.sweethome3d.viewcontroller.PageSetupController.HomePrintModificationUndoableEdit";
    HomePrintModificationUndoableEdit["__interfaces"] = ["javax.swing.undo.UndoableEdit"];


}


