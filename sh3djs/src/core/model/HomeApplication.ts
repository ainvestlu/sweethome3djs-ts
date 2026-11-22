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
     * Adds the home <code>listener</code> in parameter to this application.
     * @param {Object} listener
     */
    public addHomesListener(listener: CollectionListener<Home>) {
        this.homesChangeSupport.addCollectionListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(listener)));
    }

    /**
     * Removes the home <code>listener</code> in parameter from this application.
     * @param {Object} listener
     */
    public removeHomesListener(listener: CollectionListener<Home>) {
        this.homesChangeSupport.removeCollectionListener(<any>(((funcInst: any) => { if (funcInst == null || typeof funcInst == 'function') { return funcInst } return (ev) =>  (funcInst['collectionChanged'] ? funcInst['collectionChanged'] : funcInst) .call(funcInst, ev)})(listener)));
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

    public getHomeRecorder$(): HomeRecorder { throw new Error('cannot invoke abstract overloaded method... check your argument(s) type(s)'); }

    public getHomeRecorder$com_eteks_sweethome3d_model_HomeRecorder_Type(type: HomeRecorder.Type): HomeRecorder {
        return this.getHomeRecorder$();
    }

    /**
     * Returns a recorder of a given <code>type</code> able to write and read homes.
     * Subclasses may override this method to return a recorder matching <code>type</code>.
     * @param {HomeRecorder.Type} type  a hint for the application to choose the returned recorder.
     * @return {Object} the default recorder able to write and read homes.
     */
    public getHomeRecorder(type?: any): HomeRecorder {
        if (((typeof type === 'number') || type === null)) {
            return <any>this.getHomeRecorder$com_eteks_sweethome3d_model_HomeRecorder_Type(type);
        } else if (type === undefined) {
            return <any>this.getHomeRecorder$();
        } else throw new Error('invalid overload');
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


