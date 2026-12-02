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
 * A view of a threaded task.
 * @author Emmanuel Puybaret
 * @class
 */
interface ThreadedTaskView extends View {
    /**
     * Executes <code>runnable</code> asynchronously in the toolkit event thread.
     * @param {() => void} runnable
     */
    invokeLater(runnable: () => void): void;

    /**
     * Sets the running status of the threaded task.
     * If <code>taskRunning</code> is <code>true</code>, a waiting dialog will be shown.
     * @param {boolean} taskRunning
     * @param {Object} executingView
     */
    setTaskRunning(taskRunning: boolean, executingView: View): void;
}

