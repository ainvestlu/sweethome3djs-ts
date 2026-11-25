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
 * Homes recorder.
 * @author Emmanuel Puybaret
 */
// In the page, HomeRecorder is the constructor of the hand-written src/HomeRecorder.js (in lib/recorderworker.min.js, run before
// the core), which DirectHomeRecorder.js and IncrementalHomeRecorder.js subclass with HomeRecorder.call(this, configuration): the
// namespace below adds Type to that function (its `HomeRecorder || (HomeRecorder = {})` keeps the function), it must not replace it
interface HomeRecorder {}

namespace HomeRecorder {
    /** Recorder type used as a hint to select a home recorder. */
    export enum Type {
        /** The default recorder type. */
        DEFAULT,
        /** A recorder type able to compress home data. */
        COMPRESSED
    }
}
