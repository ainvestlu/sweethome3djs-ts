/*
 * Converted from Sweet Home 3D JS 7.5.2's JSViewFactory.js (createWallView, editBaseboard) on 2026-12-27, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * JSViewFactory.js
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
 * The dialog of the baseboard of one side of a wall: what is changed in it is kept, or put back when it's cancelled.
 * @author Louis Grignon
 */
class BaseboardDialog extends JSDialog {
    private readonly restore: () => void;

    /**
     * @param view the panel of <code>controller</code>, which keeps it: this dialog shows it and doesn't let it go
     */
    public constructor(preferences: UserPreferences, title: string, controller: BaseboardChoiceController, view: BaseboardChoiceComponent) {
        super(preferences, title, Templates.named("content-dialog-template"), { size: "small", applier: (): void => undefined });
        this.attachChildComponent("content", view);
        const visible = controller.getVisible();
        const color = controller.getColor();
        const texture = controller.getTextureController().getTexture();
        const paint = controller.getPaint();
        const thickness = controller.getThickness();
        const height = controller.getHeight();
        this.restore = (): void => {
            controller.setVisible(visible);
            controller.setColor(color);
            controller.getTextureController().setTexture(texture);
            controller.setPaint(paint);
            controller.setThickness(thickness);
            controller.setHeight(height);
        };
    }

    public override cancel(): void {
        this.restore();
        super.cancel();
    }
}
