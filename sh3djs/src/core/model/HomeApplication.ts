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
 * Application managing a list of homes displayed at screen.
 * @author Emmanuel Puybaret
 * @class
 */
abstract class HomeApplication {
    /*private*/ homes: Array<Home>;

    /*private*/ homesChangeSupport: CollectionChangeSupport<Home>;

    /**
     * Adds the home <code>listener</code> in parameter to this application. A listener object is held by the change support, one
     * function per object while it is added (docs/FORK.md, defect 49).
     * @param {Object} listener
     */
    public addHomesListener(listener: CollectionListener<Home> | CollectionListenerObject<Home> | null) {
        this.homesChangeSupport.addCollectionListener(listener);
    }

    /**
     * Removes the home <code>listener</code> in parameter from this application.
     * @param {Object} listener
     */
    public removeHomesListener(listener: CollectionListener<Home> | CollectionListenerObject<Home> | null) {
        this.homesChangeSupport.removeCollectionListener(listener);
    }

    /**
     * Returns a new home.
     * @return {Home} a new home with wall heights equal to the one in user preferences.
     */
    public createHome(): Home {
        return new Home(this.getUserPreferences().getNewWallHeight());
    }

    /**
     * Returns a collection of the homes of this application.
     * @return {Home[]}
     */
    public getHomes(): Array<Home> {
        return /* unmodifiableList */this.homes.slice(0);
    }

    /**
     * Adds a given <code>home</code> to the homes list of this application.
     * Once the <code>home</code> is added, home listeners added
     * to this application will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#ADD}.
     * @param {Home} home
     */
    public addHome(home: Home) {
        this.homes = <any>(this.homes.slice(0));
        /* add */(this.homes.push(home)>0);
        this.homesChangeSupport.fireCollectionChanged(home, /* size */(<number>this.homes.length) - 1, CollectionEvent.Type.ADD);
    }

    /**
     * Removes a given <code>home</code> from the homes list  of this application.
     * Once the <code>home</code> is removed, home listeners added
     * to this application will receive a
     * {@link CollectionListener#collectionChanged(CollectionEvent) collectionChanged}
     * notification, with an {@link CollectionEvent#getType() event type}
     * equal to {@link CollectionEvent.Type#DELETE}.
     * @param {Home} home
     */
    public deleteHome(home: Home) {
        const index: number = this.homes.indexOf(home);
        if (index !== -1){
            this.homes = <any>(this.homes.slice(0));
            /* remove */this.homes.splice(index, 1)[0];
            this.homesChangeSupport.fireCollectionChanged(home, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns the default recorder able to write and read homes. Abstract in Java: a subclass writes
     * <code>getHomeRecorder</code>, for this shape at least (a JavaScript subclass writes the one method for both shapes).
     * @java getHomeRecorder()
     */
    public getHomeRecorder(): HomeRecorder;
    /**
     * Returns a recorder of a given <code>type</code> able to write and read homes.
     * Subclasses may override this method to return a recorder matching <code>type</code>.
     * @param {HomeRecorder.Type} type  a hint for the application to choose the returned recorder.
     * @return {Object} the default recorder able to write and read homes.
     * @java getHomeRecorder(com.eteks.sweethome3d.model.HomeRecorder.Type)
     */
    public getHomeRecorder(type: HomeRecorder.Type | null): HomeRecorder;
    public getHomeRecorder(type?: HomeRecorder.Type | null): HomeRecorder {
        if (arguments.length === 0) {
            // Java's compiler refuses a concrete subclass that does not write it; the JVM would throw AbstractMethodError
            throw new Error('HomeApplication.getHomeRecorder() is abstract: the subclass does not write it');
        } else {
            return this.getHomeRecorder();
        }
    }

    /**
     * Returns user preferences.
     * @return {UserPreferences}
     */
    public abstract getUserPreferences(): any;

    /**
     * Returns the name of this application. Default implementation returns <i>Sweet Home 3D</i>.
     * @return {string}
     */
    public getName(): string {
        return "Sweet Home 3D";
    }

    /**
     * Returns information about the version of this application.
     * Default implementation returns an empty string.
     * @return {string}
     */
    public getVersion(): string {
        return "";
    }

    /**
     * Returns the id of this application.
     * Default implementation returns null.
     * @return {string}
     */
    public getId(): string {
        return null;
    }

    constructor() {
        this.homes = <any>([]);
        this.homesChangeSupport = <any>(new CollectionChangeSupport<Home>(this));
    }
}
HomeApplication["__class"] = "com.eteks.sweethome3d.model.HomeApplication";


