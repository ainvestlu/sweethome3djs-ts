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
 */
abstract class HomeApplication {
    public static readonly __class: string = "com.eteks.sweethome3d.model.HomeApplication";

    /** The homes in the order added; Java's list keeps a null home too. */
    private homes: Array<Home | null> = [];

    private readonly homesChangeSupport: CollectionChangeSupport<Home | null> = new CollectionChangeSupport<Home | null>(this);

    /**
     * Adds the home <code>listener</code> in parameter to this application. A listener object is held by the change support, one
     * function per object while it is added (docs/FORK.md, defect 49); null is kept, as Java keeps it, and throws at the next event.
     */
    public addHomesListener(listener: CollectionListener<Home | null> | CollectionListenerObject<Home | null> | null): void {
        this.homesChangeSupport.addCollectionListener(listener);
    }

    /** Removes the home <code>listener</code> in parameter from this application; a listener never added is ignored. */
    public removeHomesListener(listener: CollectionListener<Home | null> | CollectionListenerObject<Home | null> | null): void {
        this.homesChangeSupport.removeCollectionListener(listener);
    }

    /** Returns a new home, with the new wall height of the user preferences. */
    public createHome(): Home {
        return new Home(this.getUserPreferences().getNewWallHeight());
    }

    /** Returns a copy of the homes of this application (Java: an unmodifiable view). */
    public getHomes(): Array<Home | null> {
        return this.homes.slice(0);
    }

    /**
     * Adds a given <code>home</code> to the homes list of this application. Then the home listeners receive a
     * <code>collectionChanged</code> notification of type <code>ADD</code>.
     */
    public addHome(home: Home | null): void {
        // a copy of the list, so that a list returned by getHomes before is not changed
        this.homes = this.homes.slice(0);
        this.homes.push(home);
        this.homesChangeSupport.fireCollectionChanged(home, this.homes.length - 1, CollectionEvent.Type.ADD);
    }

    /**
     * Removes a given <code>home</code> (its first occurrence) from the homes list of this application. Then the home listeners
     * receive a <code>collectionChanged</code> notification of type <code>DELETE</code>; a home not in the list is ignored.
     */
    public deleteHome(home: Home | null): void {
        const index = this.homes.indexOf(home);
        if (index !== -1) {
            this.homes = this.homes.slice(0);
            this.homes.splice(index, 1);
            this.homesChangeSupport.fireCollectionChanged(home, index, CollectionEvent.Type.DELETE);
        }
    }

    /**
     * Returns the default recorder able to write and read homes. Abstract in Java: a subclass writes <code>getHomeRecorder</code>,
     * one method for both shapes in JavaScript, and may hand the shape with a type to this one.
     * @java getHomeRecorder()
     */
    public getHomeRecorder(): HomeRecorder;
    /**
     * Returns a recorder of a given <code>type</code> able to write and read homes: the default recorder. Subclasses may override
     * this method to return a recorder matching <code>type</code>.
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

    /** Returns user preferences. */
    public abstract getUserPreferences(): UserPreferences;

    /** Returns the name of this application. Default implementation returns <i>Sweet Home 3D</i>. */
    public getName(): string {
        return "Sweet Home 3D";
    }

    /** Returns information about the version of this application. Default implementation returns an empty string. */
    public getVersion(): string {
        return "";
    }

    /** Returns the id of this application. Default implementation returns null. */
    public getId(): string | null {
        return null;
    }
}
