/*
 * Converted from Sweet Home 3D JS 7.5.2's OBJLoader.js on 2026-12-15, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * OBJLoader.js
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
 * Creates an instance of an OBJ + MTL loader.
 * @author Emmanuel Puybaret
 */
class OBJLoader extends ModelLoader {
    /**
     * Description of the default Java 3D materials at MTL format
     * (copied from com.sun.j3d.loaders.objectfile.DefaultMaterials class with inverse d transparency factor)
     */
    private static readonly JAVA_3D_MATERIALS: string =
        "newmtl amber\n" +
        "Ka 0.0531 0.0531 0.0531\n" +
        "Kd 0.5755 0.2678 0.0000\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl amber_trans\n" +
        "Ka 0.0531 0.0531 0.0531\n" +
        "Kd 0.5755 0.2678 0.0000\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "d 0.1600\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl charcoal\n" +
        "Ka 0.0082 0.0082 0.0082\n" +
        "Kd 0.0041 0.0041 0.0041\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl lavendar\n" +
        "Ka 0.1281 0.0857 0.2122\n" +
        "Kd 0.2187 0.0906 0.3469\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl navy_blue\n" +
        "Ka 0.0000 0.0000 0.0490\n" +
        "Kd 0.0000 0.0000 0.0531\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl pale_green\n" +
        "Ka 0.0444 0.0898 0.0447\n" +
        "Kd 0.0712 0.3796 0.0490\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl pale_pink\n" +
        "Ka 0.0898 0.0444 0.0444\n" +
        "Kd 0.6531 0.2053 0.4160\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl pale_yellow\n" +
        "Ka 0.3606 0.3755 0.0935\n" +
        "Kd 0.6898 0.6211 0.1999\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl peach\n" +
        "Ka 0.3143 0.1187 0.0167\n" +
        "Kd 0.6367 0.1829 0.0156\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl periwinkle\n" +
        "Ka 0.0000 0.0000 0.1184\n" +
        "Kd 0.0000 0.0396 0.8286\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl redwood\n" +
        "Ka 0.0204 0.0027 0.0000\n" +
        "Kd 0.2571 0.0330 0.0000\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl smoked_glass\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0041 0.0041 0.0041\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "d 0.0200\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl aqua_filter\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.3743 0.6694 0.5791\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "d 0.0200\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl yellow_green\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.1875 0.4082 0.0017\n" +
        "Ks 0.1878 0.1878 0.1878\n" +
        "illum 2\n" +
        "Ns 91.4700\n" +
        "\n" +
        "newmtl bluetint\n" +
        "Ka 0.1100 0.4238 0.5388\n" +
        "Kd 0.0468 0.7115 0.9551\n" +
        "Ks 0.3184 0.3184 0.3184\n" +
        "illum 9\n" +
        "d 0.4300\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl plasma\n" +
        "Ka 0.4082 0.0816 0.2129\n" +
        "Kd 1.0000 0.0776 0.4478\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 9\n" +
        "d 0.2500\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl emerald\n" +
        "Ka 0.0470 1.0000 0.0000\n" +
        "Kd 0.0470 1.0000 0.0000\n" +
        "Ks 0.2000 0.2000 0.2000\n" +
        "illum 9\n" +
        "d 0.2500\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl ruby\n" +
        "Ka 1.0000 0.0000 0.0000\n" +
        "Kd 1.0000 0.0000 0.0000\n" +
        "Ks 0.2000 0.2000 0.2000\n" +
        "illum 9\n" +
        "d 0.2500\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl sapphire\n" +
        "Ka 0.0235 0.0000 1.0000\n" +
        "Kd 0.0235 0.0000 1.0000\n" +
        "Ks 0.2000 0.2000 0.2000\n" +
        "illum 9\n" +
        "d 0.2500\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl white\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 1.0000 1.0000 1.0000\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl red\n" +
        "Ka 0.4449 0.0000 0.0000\n" +
        "Kd 0.7714 0.0000 0.0000\n" +
        "Ks 0.8857 0.0000 0.0000\n" +
        "illum 2\n" +
        "Ns 136.4300\n" +
        "\n" +
        "newmtl blue_pure\n" +
        "Ka 0.0000 0.0000 0.5000\n" +
        "Kd 0.0000 0.0000 1.0000\n" +
        "Ks 0.0000 0.0000 0.5000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl lime\n" +
        "Ka 0.0000 0.5000 0.0000\n" +
        "Kd 0.0000 1.0000 0.0000\n" +
        "Ks 0.0000 0.5000 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl green\n" +
        "Ka 0.0000 0.2500 0.0000\n" +
        "Kd 0.0000 0.2500 0.0000\n" +
        "Ks 0.0000 0.2500 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl yellow\n" +
        "Ka 1.0000 0.6667 0.0000\n" +
        "Kd 1.0000 0.6667 0.0000\n" +
        "Ks 1.0000 0.6667 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl purple\n" +
        "Ka 0.5000 0.0000 1.0000\n" +
        "Kd 0.5000 0.0000 1.0000\n" +
        "Ks 0.5000 0.0000 1.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl orange\n" +
        "Ka 1.0000 0.1667 0.0000\n" +
        "Kd 1.0000 0.1667 0.0000\n" +
        "Ks 1.0000 0.1667 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl grey\n" +
        "Ka 0.5000 0.5000 0.5000\n" +
        "Kd 0.1837 0.1837 0.1837\n" +
        "Ks 0.5000 0.5000 0.5000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl rubber\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0100 0.0100 0.0100\n" +
        "Ks 0.1000 0.1000 0.1000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl flaqua\n" +
        "Ka 0.0000 0.4000 0.4000\n" +
        "Kd 0.0000 0.5000 0.5000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flblack\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0041 0.0041 0.0041\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flblue_pure\n" +
        "Ka 0.0000 0.0000 0.5592\n" +
        "Kd 0.0000 0.0000 0.7102\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flgrey\n" +
        "Ka 0.2163 0.2163 0.2163\n" +
        "Kd 0.5000 0.5000 0.5000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl fllime\n" +
        "Ka 0.0000 0.3673 0.0000\n" +
        "Kd 0.0000 1.0000 0.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl florange\n" +
        "Ka 0.6857 0.1143 0.0000\n" +
        "Kd 1.0000 0.1667 0.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flpurple\n" +
        "Ka 0.2368 0.0000 0.4735\n" +
        "Kd 0.3755 0.0000 0.7510\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flred\n" +
        "Ka 0.4000 0.0000 0.0000\n" +
        "Kd 1.0000 0.0000 0.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flyellow\n" +
        "Ka 0.7388 0.4925 0.0000\n" +
        "Kd 1.0000 0.6667 0.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl pink\n" +
        "Ka 0.9469 0.0078 0.2845\n" +
        "Kd 0.9878 0.1695 0.6702\n" +
        "Ks 0.7429 0.2972 0.2972\n" +
        "illum 2\n" +
        "Ns 106.2000\n" +
        "\n" +
        "newmtl flbrown\n" +
        "Ka 0.0571 0.0066 0.0011\n" +
        "Kd 0.1102 0.0120 0.0013\n" +
        "illum 1\n" +
        "\n" +
        "newmtl brown\n" +
        "Ka 0.1020 0.0185 0.0013\n" +
        "Kd 0.0857 0.0147 0.0000\n" +
        "Ks 0.1633 0.0240 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl glass\n" +
        "Ka 1.0000 1.0000 1.0000\n" +
        "Kd 0.4873 0.4919 0.5306\n" +
        "Ks 0.6406 0.6939 0.9020\n" +
        "illum 2\n" +
        "Ns 200.0000\n" +
        "\n" +
        "newmtl flesh\n" +
        "Ka 0.4612 0.3638 0.2993\n" +
        "Kd 0.5265 0.4127 0.3374\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl aqua\n" +
        "Ka 0.0000 0.4000 0.4000\n" +
        "Kd 0.0000 0.5000 0.5000\n" +
        "Ks 0.5673 0.5673 0.5673\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl black\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0020 0.0020 0.0020\n" +
        "Ks 0.5184 0.5184 0.5184\n" +
        "illum 2\n" +
        "Ns 157.3600\n" +
        "\n" +
        "newmtl silver\n" +
        "Ka 0.9551 0.9551 0.9551\n" +
        "Kd 0.6163 0.6163 0.6163\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl dkblue_pure\n" +
        "Ka 0.0000 0.0000 0.0449\n" +
        "Kd 0.0000 0.0000 0.1347\n" +
        "Ks 0.0000 0.0000 0.5673\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl fldkblue_pure\n" +
        "Ka 0.0000 0.0000 0.0449\n" +
        "Kd 0.0000 0.0000 0.1347\n" +
        "illum 1\n" +
        "\n" +
        "newmtl dkgreen\n" +
        "Ka 0.0000 0.0122 0.0000\n" +
        "Kd 0.0058 0.0245 0.0000\n" +
        "Ks 0.0000 0.0490 0.0000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl dkgrey\n" +
        "Ka 0.0490 0.0490 0.0490\n" +
        "Kd 0.0490 0.0490 0.0490\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl ltbrown\n" +
        "Ka 0.1306 0.0538 0.0250\n" +
        "Kd 0.2776 0.1143 0.0531\n" +
        "Ks 0.3000 0.1235 0.0574\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl fldkgreen\n" +
        "Ka 0.0000 0.0122 0.0000\n" +
        "Kd 0.0058 0.0245 0.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flltbrown\n" +
        "Ka 0.1306 0.0538 0.0250\n" +
        "Kd 0.2776 0.1143 0.0531\n" +
        "illum 1\n" +
        "\n" +
        "newmtl tan\n" +
        "Ka 0.4000 0.3121 0.1202\n" +
        "Kd 0.6612 0.5221 0.2186\n" +
        "Ks 0.5020 0.4118 0.2152\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl fltan\n" +
        "Ka 0.4000 0.3121 0.1202\n" +
        "Kd 0.6612 0.4567 0.1295\n" +
        "illum 1\n" +
        "\n" +
        "newmtl brzskin\n" +
        "Ka 0.4408 0.2694 0.1592\n" +
        "Kd 0.3796 0.2898 0.2122\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl lips\n" +
        "Ka 0.4408 0.2694 0.1592\n" +
        "Kd 0.9265 0.2612 0.2898\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl redorange\n" +
        "Ka 0.3918 0.0576 0.0000\n" +
        "Kd 0.7551 0.0185 0.0000\n" +
        "Ks 0.4694 0.3224 0.1667\n" +
        "illum 2\n" +
        "Ns 132.5600\n" +
        "\n" +
        "newmtl blutan\n" +
        "Ka 0.4408 0.2694 0.1592\n" +
        "Kd 0.0776 0.2571 0.2041\n" +
        "Ks 0.1467 0.1469 0.0965\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl bluteal\n" +
        "Ka 0.0041 0.1123 0.1224\n" +
        "Kd 0.0776 0.2571 0.2041\n" +
        "Ks 0.1467 0.1469 0.0965\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl pinktan\n" +
        "Ka 0.4408 0.2694 0.1592\n" +
        "Kd 0.6857 0.2571 0.2163\n" +
        "Ks 0.1467 0.1469 0.0965\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl brnhair\n" +
        "Ka 0.0612 0.0174 0.0066\n" +
        "Kd 0.0898 0.0302 0.0110\n" +
        "Ks 0.1306 0.0819 0.0352\n" +
        "illum 2\n" +
        "Ns 60.4700\n" +
        "\n" +
        "newmtl blondhair\n" +
        "Ka 0.4449 0.2632 0.0509\n" +
        "Kd 0.5714 0.3283 0.0443\n" +
        "Ks 0.7755 0.4602 0.0918\n" +
        "illum 2\n" +
        "Ns 4.6500\n" +
        "\n" +
        "newmtl flblonde\n" +
        "Ka 0.4449 0.2632 0.0509\n" +
        "Kd 0.5714 0.3283 0.0443\n" +
        "illum 1\n" +
        "\n" +
        "newmtl yelloworng\n" +
        "Ka 0.5837 0.1715 0.0000\n" +
        "Kd 0.8857 0.2490 0.0000\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl bone\n" +
        "Ka 0.3061 0.1654 0.0650\n" +
        "Kd 0.9000 0.7626 0.4261\n" +
        "Ks 0.8939 0.7609 0.5509\n" +
        "illum 2\n" +
        "Ns 200.0000\n" +
        "\n" +
        "newmtl teeth\n" +
        "Ka 0.6408 0.5554 0.3845\n" +
        "Kd 0.9837 0.7959 0.4694\n" +
        "illum 1\n" +
        "\n" +
        "newmtl brass\n" +
        "Ka 0.2490 0.1102 0.0000\n" +
        "Kd 0.4776 0.1959 0.0000\n" +
        "Ks 0.5796 0.5796 0.5796\n" +
        "illum 2\n" +
        "Ns 134.8800\n" +
        "\n" +
        "newmtl dkred\n" +
        "Ka 0.0939 0.0000 0.0000\n" +
        "Kd 0.2286 0.0000 0.0000\n" +
        "Ks 0.2490 0.0000 0.0000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl taupe\n" +
        "Ka 0.1061 0.0709 0.0637\n" +
        "Kd 0.2041 0.1227 0.1058\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 84.5000\n" +
        "\n" +
        "newmtl dkteal\n" +
        "Ka 0.0000 0.0245 0.0163\n" +
        "Kd 0.0000 0.0653 0.0449\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 55.0400\n" +
        "\n" +
        "newmtl dkdkgrey\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0122 0.0122 0.0122\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl dkblue\n" +
        "Ka 0.0000 0.0029 0.0408\n" +
        "Kd 0.0000 0.0041 0.0571\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl gold\n" +
        "Ka 0.7224 0.1416 0.0000\n" +
        "Kd 1.0000 0.4898 0.0000\n" +
        "Ks 0.7184 0.3695 0.3695\n" +
        "illum 2\n" +
        "Ns 123.2600\n" +
        "\n" +
        "newmtl redbrick\n" +
        "Ka 0.1102 0.0067 0.0067\n" +
        "Kd 0.3306 0.0398 0.0081\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flmustard\n" +
        "Ka 0.4245 0.2508 0.0000\n" +
        "Kd 0.8898 0.3531 0.0073\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flpinegreen\n" +
        "Ka 0.0367 0.0612 0.0204\n" +
        "Kd 0.1061 0.2163 0.0857\n" +
        "illum 1\n" +
        "\n" +
        "newmtl fldkred\n" +
        "Ka 0.0939 0.0000 0.0000\n" +
        "Kd 0.2286 0.0082 0.0082\n" +
        "illum 1\n" +
        "\n" +
        "newmtl fldkgreen2\n" +
        "Ka 0.0025 0.0122 0.0014\n" +
        "Kd 0.0245 0.0694 0.0041\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flmintgreen\n" +
        "Ka 0.0408 0.1429 0.0571\n" +
        "Kd 0.1306 0.2898 0.1673\n" +
        "illum 1\n" +
        "\n" +
        "newmtl olivegreen\n" +
        "Ka 0.0167 0.0245 0.0000\n" +
        "Kd 0.0250 0.0367 0.0000\n" +
        "Ks 0.2257 0.2776 0.1167\n" +
        "illum 2\n" +
        "Ns 97.6700\n" +
        "\n" +
        "newmtl skin\n" +
        "Ka 0.2286 0.0187 0.0187\n" +
        "Kd 0.1102 0.0328 0.0139\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 17.8300\n" +
        "\n" +
        "newmtl redbrown\n" +
        "Ka 0.1469 0.0031 0.0000\n" +
        "Kd 0.2816 0.0060 0.0000\n" +
        "Ks 0.3714 0.3714 0.3714\n" +
        "illum 2\n" +
        "Ns 141.0900\n" +
        "\n" +
        "newmtl deepgreen\n" +
        "Ka 0.0000 0.0050 0.0000\n" +
        "Kd 0.0000 0.0204 0.0050\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 113.1800\n" +
        "\n" +
        "newmtl flltolivegreen\n" +
        "Ka 0.0167 0.0245 0.0000\n" +
        "Kd 0.0393 0.0531 0.0100\n" +
        "illum 1\n" +
        "\n" +
        "newmtl jetflame\n" +
        "Ka 0.7714 0.0000 0.0000\n" +
        "Kd 0.9510 0.4939 0.0980\n" +
        "Ks 0.8531 0.5222 0.0000\n" +
        "illum 2\n" +
        "Ns 132.5600\n" +
        "\n" +
        "newmtl brownskn\n" +
        "Ka 0.0122 0.0041 0.0000\n" +
        "Kd 0.0204 0.0082 0.0000\n" +
        "Ks 0.0735 0.0508 0.0321\n" +
        "illum 2\n" +
        "Ns 20.1600\n" +
        "\n" +
        "newmtl greenskn\n" +
        "Ka 0.0816 0.0449 0.0000\n" +
        "Kd 0.0000 0.0735 0.0000\n" +
        "Ks 0.0490 0.1224 0.0898\n" +
        "illum 3\n" +
        "Ns 46.5100\n" +
        "sharpness 146.5100\n" +
        "\n" +
        "newmtl ltgrey\n" +
        "Ka 0.5000 0.5000 0.5000\n" +
        "Kd 0.3837 0.3837 0.3837\n" +
        "Ks 0.5000 0.5000 0.5000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl bronze\n" +
        "Ka 0.0449 0.0204 0.0000\n" +
        "Kd 0.0653 0.0367 0.0122\n" +
        "Ks 0.0776 0.0408 0.0000\n" +
        "illum 3\n" +
        "Ns 137.2100\n" +
        "sharpness 125.5800\n" +
        "\n" +
        "newmtl bone1\n" +
        "Ka 0.6408 0.5554 0.3845\n" +
        "Kd 0.9837 0.7959 0.4694\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flwhite1\n" +
        "Ka 0.9306 0.9306 0.9306\n" +
        "Kd 1.0000 1.0000 1.0000\n" +
        "illum 1\n" +
        "\n" +
        "newmtl flwhite\n" +
        "Ka 0.6449 0.6116 0.5447\n" +
        "Kd 0.9837 0.9309 0.8392\n" +
        "Ks 0.8082 0.7290 0.5708\n" +
        "illum 2\n" +
        "Ns 200.0000\n" +
        "\n" +
        "newmtl shadow\n" +
        "Kd 0.0350 0.0248 0.0194\n" +
        "illum 0\n" +
        "d 0.2500\n" +
        "\n" +
        "newmtl fldkolivegreen\n" +
        "Ka 0.0056 0.0082 0.0000\n" +
        "Kd 0.0151 0.0204 0.0038\n" +
        "illum 1\n" +
        "\n" +
        "newmtl fldkdkgrey\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 0.0122 0.0122 0.0122\n" +
        "illum 1\n" +
        "\n" +
        "newmtl lcdgreen\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.5878 1.0000 0.5061\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl brownlips\n" +
        "Ka 0.1143 0.0694 0.0245\n" +
        "Kd 0.1429 0.0653 0.0408\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl muscle\n" +
        "Ka 0.2122 0.0077 0.0154\n" +
        "Kd 0.4204 0.0721 0.0856\n" +
        "Ks 0.1184 0.1184 0.1184\n" +
        "illum 2\n" +
        "Ns 25.5800\n" +
        "\n" +
        "newmtl flltgrey\n" +
        "Ka 0.5224 0.5224 0.5224\n" +
        "Kd 0.8245 0.8245 0.8245\n" +
        "illum 1\n" +
        "\n" +
        "newmtl offwhite.warm\n" +
        "Ka 0.5184 0.4501 0.3703\n" +
        "Kd 0.8367 0.6898 0.4490\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl offwhite.cool\n" +
        "Ka 0.5184 0.4501 0.3703\n" +
        "Kd 0.8367 0.6812 0.5703\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl yellowbrt\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 1.0000 0.7837 0.0000\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl chappie\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.5837 0.1796 0.0367\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl archwhite\n" +
        "Ka 0.2816 0.2816 0.2816\n" +
        "Kd 0.9959 0.9959 0.9959\n" +
        "illum 1\n" +
        "\n" +
        "newmtl archwhite2\n" +
        "Ka 0.2816 0.2816 0.2816\n" +
        "Kd 0.8408 0.8408 0.8408\n" +
        "illum 1\n" +
        "\n" +
        "newmtl lighttan\n" +
        "Ka 0.0980 0.0536 0.0220\n" +
        "Kd 0.7020 0.4210 0.2206\n" +
        "Ks 0.8286 0.8057 0.5851\n" +
        "illum 2\n" +
        "Ns 177.5200\n" +
        "\n" +
        "newmtl lighttan2\n" +
        "Ka 0.0980 0.0492 0.0144\n" +
        "Kd 0.3143 0.1870 0.0962\n" +
        "Ks 0.8286 0.8057 0.5851\n" +
        "illum 2\n" +
        "Ns 177.5200\n" +
        "\n" +
        "newmtl lighttan3\n" +
        "Ka 0.0980 0.0492 0.0144\n" +
        "Kd 0.1796 0.0829 0.0139\n" +
        "Ks 0.8286 0.8057 0.5851\n" +
        "illum 2\n" +
        "Ns 177.5200\n" +
        "\n" +
        "newmtl lightyellow\n" +
        "Ka 0.5061 0.1983 0.0000\n" +
        "Kd 1.0000 0.9542 0.3388\n" +
        "Ks 1.0000 0.9060 0.0000\n" +
        "illum 2\n" +
        "Ns 177.5200\n" +
        "\n" +
        "newmtl lighttannew\n" +
        "Ka 0.0980 0.0492 0.0144\n" +
        "Kd 0.7878 0.6070 0.3216\n" +
        "Ks 0.8286 0.8057 0.5851\n" +
        "illum 2\n" +
        "Ns 177.5200\n" +
        "\n" +
        "newmtl default\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.7102 0.7020 0.6531\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 128.0000\n" +
        "\n" +
        "newmtl ship2\n" +
        "Ka 0.0000 0.0000 0.0000\n" +
        "Kd 1.0000 1.0000 1.0000\n" +
        "Ks 0.1143 0.1143 0.1143\n" +
        "illum 2\n" +
        "Ns 60.0000\n" +
        "\n" +
        "newmtl dkpurple\n" +
        "Ka 0.0082 0.0000 0.0163\n" +
        "Kd 0.0245 0.0000 0.0490\n" +
        "Ks 0.1266 0.0000 0.2531\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl dkorange\n" +
        "Ka 0.4041 0.0123 0.0000\n" +
        "Kd 0.7143 0.0350 0.0000\n" +
        "Ks 0.7102 0.0870 0.0000\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl mintgrn\n" +
        "Ka 0.0101 0.1959 0.0335\n" +
        "Kd 0.0245 0.4776 0.0816\n" +
        "Ks 0.0245 0.4776 0.0816\n" +
        "illum 2\n" +
        "Ns 65.8900\n" +
        "\n" +
        "newmtl fgreen\n" +
        "Ka 0.0000 0.0449 0.0000\n" +
        "Kd 0.0000 0.0449 0.0004\n" +
        "Ks 0.0062 0.0694 0.0000\n" +
        "illum 2\n" +
        "Ns 106.2000\n" +
        "\n" +
        "newmtl glassblutint\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.5551 0.8000 0.7730\n" +
        "Ks 0.7969 0.9714 0.9223\n" +
        "illum 4\n" +
        "d 0.6700\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl bflesh\n" +
        "Ka 0.0122 0.0122 0.0122\n" +
        "Kd 0.0245 0.0081 0.0021\n" +
        "Ks 0.0531 0.0460 0.0153\n" +
        "illum 2\n" +
        "Ns 20.1600\n" +
        "\n" +
        "newmtl meh\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.5551 0.8000 0.7730\n" +
        "Ks 0.7969 0.9714 0.9223\n" +
        "illum 4\n" +
        "d 0.2500\n" +
        "Ns 183.7200\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl violet\n" +
        "Ka 0.0083 0.0000 0.1265\n" +
        "Kd 0.0287 0.0269 0.1347\n" +
        "Ks 0.2267 0.4537 0.6612\n" +
        "illum 2\n" +
        "Ns 96.9000\n" +
        "\n" +
        "newmtl iris\n" +
        "Ka 0.3061 0.0556 0.0037\n" +
        "Kd 0.0000 0.0572 0.3184\n" +
        "Ks 0.8041 0.6782 0.1477\n" +
        "illum 2\n" +
        "Ns 188.3700\n" +
        "\n" +
        "newmtl blugrn\n" +
        "Ka 0.4408 0.4144 0.1592\n" +
        "Kd 0.0811 0.6408 0.2775\n" +
        "Ks 0.1467 0.1469 0.0965\n" +
        "illum 2\n" +
        "Ns 25.0000\n" +
        "\n" +
        "newmtl glasstransparent\n" +
        "Ka 0.2163 0.2163 0.2163\n" +
        "Kd 0.4694 0.4694 0.4694\n" +
        "Ks 0.6082 0.6082 0.6082\n" +
        "illum 4\n" +
        "d 0.2500\n" +
        "Ns 200.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl fleshtransparent\n" +
        "Ka 0.4000 0.2253 0.2253\n" +
        "Kd 0.6898 0.2942 0.1295\n" +
        "Ks 0.7388 0.4614 0.4614\n" +
        "illum 4\n" +
        "d 0.2500\n" +
        "Ns 6.2000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl fldkgrey\n" +
        "Ka 0.0449 0.0449 0.0449\n" +
        "Kd 0.0939 0.0939 0.0939\n" +
        "illum 1\n" +
        "\n" +
        "newmtl sky_blue\n" +
        "Ka 0.1363 0.2264 0.4122\n" +
        "Kd 0.1241 0.5931 0.8000\n" +
        "Ks 0.0490 0.0490 0.0490\n" +
        "illum 2\n" +
        "Ns 13.9500\n" +
        "\n" +
        "newmtl fldkpurple\n" +
        "Ka 0.0443 0.0257 0.0776\n" +
        "Kd 0.1612 0.0000 0.3347\n" +
        "Ks 0.0000 0.0000 0.0000\n" +
        "illum 2\n" +
        "Ns 13.9500\n" +
        "\n" +
        "newmtl dkbrown\n" +
        "Ka 0.0143 0.0062 0.0027\n" +
        "Kd 0.0087 0.0038 0.0016\n" +
        "Ks 0.2370 0.2147 0.1821\n" +
        "illum 3\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl bone2\n" +
        "Ka 0.6408 0.5388 0.3348\n" +
        "Kd 0.9837 0.8620 0.6504\n" +
        "illum 1\n" +
        "\n" +
        "newmtl bluegrey\n" +
        "Ka 0.4000 0.4000 0.4000\n" +
        "Kd 0.1881 0.2786 0.2898\n" +
        "Ks 0.3000 0.3000 0.3000\n" +
        "illum 2\n" +
        "Ns 14.7300\n" +
        "\n" +
        "newmtl metal\n" +
        "Ka 0.9102 0.8956 0.1932\n" +
        "Kd 0.9000 0.7626 0.4261\n" +
        "Ks 0.8939 0.8840 0.8683\n" +
        "illum 2\n" +
        "Ns 200.0000\n" +
        "\n" +
        "newmtl sand_stone\n" +
        "Ka 0.1299 0.1177 0.0998\n" +
        "Kd 0.1256 0.1138 0.0965\n" +
        "Ks 0.2370 0.2147 0.1821\n" +
        "illum 3\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n" +
        "\n" +
        "newmtl hair\n" +
        "Ka 0.0013 0.0012 0.0010\n" +
        "Kd 0.0008 0.0007 0.0006\n" +
        "Ks 0.0000 0.0000 0.0000\n" +
        "illum 3\n" +
        "Ns 60.0000\n" +
        "sharpness 60.0000\n";

    private static readonly defaultMaterials: { appearances: Map<string, Appearance3D> | null } = {appearances: null};

    public constructor() {
        super("obj");
    }

    /**
     * Returns the appearances of the default materials, parsed at the first call (not when the script loads: parsing a number needs the runtime's BigInt).
     */
    private static getDefaultAppearances(): Map<string, Appearance3D> {
        let appearances = OBJLoader.defaultMaterials.appearances;
        if (appearances == null) {
            appearances = new Map<string, Appearance3D>();
            OBJLoader.parseMaterial(OBJLoader.JAVA_3D_MATERIALS, appearances, "", (): boolean => false);
            OBJLoader.defaultMaterials.appearances = appearances;
        }
        return appearances;
    }

    /**
     * Returns the appearance of the material called "default".
     */
    private static getDefaultAppearance(): Appearance3D {
        // The table of default materials has "newmtl default"
        return OBJLoader.getDefaultAppearances().get("default") as Appearance3D;
    }

    /**
     * Creates a new scene from the parsed <code>objects</code>.
     */
    private createScene(objects: OBJLoader.ParsedObjects, appearances: Map<string, Appearance3D>, onprogression: ModelLoader.Progression): Group3D {
        const sceneRoot = new Group3D();
        onprogression(ModelLoader.BUILDING_MODEL, "", 0);
        for (let i = 0; i < objects.groups.length; i++) {
            this.createGroupShapes(objects, objects.groups[i], appearances, sceneRoot);
        }
        onprogression(ModelLoader.BUILDING_MODEL, "", 1);
        return sceneRoot;
    }

    /**
     * Creates asynchronously a new scene from the parsed <code>objects</code> and calls onmodelcreated with it.
     * The scene is empty if its shapes can't be created.
     */
    private createSceneInSteps(objects: OBJLoader.ParsedObjects, appearances: Map<string, Appearance3D>,
                               onmodelcreated: (scene: Group3D) => void, onprogression: ModelLoader.Progression): void {
        const sceneRoot = new Group3D();
        let groupsGeometryCount = 0;
        for (let i = 0; i < objects.groups.length; i++) {
            groupsGeometryCount += objects.groups[i].geometries.length;
        }
        let builtGeometryCount = 0;
        let nextGroup = 0;
        const sceneBuilder = (): void => {
            let failed = false;
            try {
                onprogression(ModelLoader.BUILDING_MODEL, "", groupsGeometryCount !== 0 ? builtGeometryCount / groupsGeometryCount : 0);
                const start = Date.now();
                while (nextGroup < objects.groups.length) {
                    const group = objects.groups[nextGroup++];
                    this.createGroupShapes(objects, group, appearances, sceneRoot);
                    builtGeometryCount += group.geometries.length;
                    if (builtGeometryCount < groupsGeometryCount
                            && Date.now() - start > 10) {
                        // Continue shapes creation later
                        setTimeout(sceneBuilder, 0);
                        return;
                    }
                }
            } catch (ex) {
                failed = true;
            }
            // All shapes are created
            setTimeout(() => {
                onprogression(ModelLoader.BUILDING_MODEL, "", 1);
                onmodelcreated(failed ? new Group3D() : sceneRoot);
            }, 0);
        };
        sceneBuilder();
    }

    /**
     * Creates the 3D shapes matching the parsed data of a group, and adds them to <code>sceneRoot</code>.
     */
    private createGroupShapes(objects: OBJLoader.ParsedObjects, group: OBJLoader.OBJGroup, appearances: Map<string, Appearance3D>,
                              sceneRoot: Group3D): void {
        // A line or a face with an index that matches no vertex is left out, one with an index that matches no texture coordinate or normal goes without them (P5-T5b-7)
        const geometries = group.geometries.filter((geometry: OBJLoader.OBJGeometry): boolean => geometry.keepValidIndices(objects));
        let i = 0;
        while (i < geometries.length) {
            const firstGeometry = geometries[i];
            const firstGeometryHasTextureCoordinateIndices = firstGeometry.textureCoordinateIndices.length > 0;
            const firstFaceHasNormalIndices = firstGeometry instanceof OBJLoader.OBJFace && firstGeometry.normalIndices.length > 0;
            const firstFaceIsSmooth = firstGeometry instanceof OBJLoader.OBJFace && firstGeometry.smooth;

            const appearance = OBJLoader.getAppearance(appearances, firstGeometry.material);
            // Search how many geometries share the same characteristics
            let max = i;
            while (++max < geometries.length) {
                const geometry = geometries[max];
                if (geometry instanceof OBJLoader.OBJFace !== firstGeometry instanceof OBJLoader.OBJFace
                        || OBJLoader.getAppearance(appearances, geometry.material) !== appearance
                        || firstFaceIsSmooth !== (geometry instanceof OBJLoader.OBJFace && geometry.smooth)
                        || firstGeometryHasTextureCoordinateIndices !== geometry.textureCoordinateIndices.length > 0
                        || firstFaceHasNormalIndices !== (geometry instanceof OBJLoader.OBJFace && geometry.normalIndices.length > 0)) {
                    break;
                }
            }

            // Create indices arrays for the geometries with an index between i and max
            const geometryCount = max - i;
            const coordinatesIndices: number[] = [];
            const stripCounts: number[] = [];
            let onlyTriangles = true;
            for (let j = 0; j < geometryCount; j++) {
                const geometryVertexIndices = geometries[i + j].vertexIndices;
                OBJLoader.append(coordinatesIndices, geometryVertexIndices);
                stripCounts.push(geometryVertexIndices.length);
                if (onlyTriangles && geometryVertexIndices.length !== 3) {
                    onlyTriangles = false;
                }
            }
            const textureCoordinateIndices: number[] = [];
            if (firstGeometryHasTextureCoordinateIndices) {
                for (let j = 0; j < geometryCount; j++) {
                    OBJLoader.append(textureCoordinateIndices, geometries[i + j].textureCoordinateIndices);
                }
            }

            let geometryArray: IndexedGeometryArray3D;
            if (firstGeometry instanceof OBJLoader.OBJFace) {
                const normalIndices: number[] = [];
                if (firstFaceHasNormalIndices) {
                    for (let j = 0; j < geometryCount; j++) {
                        OBJLoader.append(normalIndices, (geometries[i + j] as OBJLoader.OBJFace).normalIndices);
                    }
                }
                const geometryInfo = new GeometryInfo3D(onlyTriangles
                    ? GeometryInfo3D.TRIANGLE_ARRAY
                    : GeometryInfo3D.POLYGON_ARRAY);
                geometryInfo.setCoordinates(objects.vertices);
                geometryInfo.setCoordinateIndices(coordinatesIndices);
                geometryInfo.setNormals(objects.normals);
                geometryInfo.setNormalIndices(normalIndices);
                geometryInfo.setTextureCoordinates(objects.textureCoordinates);
                geometryInfo.setTextureCoordinateIndices(textureCoordinateIndices);
                geometryInfo.setStripCounts(stripCounts);
                if (!firstFaceHasNormalIndices) {
                    geometryInfo.setCreaseAngle(firstFaceIsSmooth ? Math.PI / 2 : 0);
                    geometryInfo.setGeneratedNormals(true);
                }
                geometryArray = geometryInfo.getIndexedGeometryArray();
            } else { // Line
                const lineCoordinatesIndices: number[] = [];
                const lineTextureCoordinateIndices: number[] = [];
                for (let j = 0, index = 0; j < geometryCount; index += stripCounts[j], j++) {
                    for (let k = 0; k < stripCounts[j] - 1; k++) {
                        lineCoordinatesIndices.push(coordinatesIndices[index + k]);
                        lineCoordinatesIndices.push(coordinatesIndices[index + k + 1]);
                        if (textureCoordinateIndices.length > 0) {
                            lineTextureCoordinateIndices.push(textureCoordinateIndices[index + k]);
                            lineTextureCoordinateIndices.push(textureCoordinateIndices[index + k + 1]);
                        }
                    }
                }
                geometryArray = new IndexedLineArray3D(objects.vertices, lineCoordinatesIndices,
                    objects.textureCoordinates, lineTextureCoordinateIndices);
            }

            // Clone appearance to avoid sharing it
            const shape = new Shape3D(geometryArray, appearance.clone());
            sceneRoot.addChild(shape);
            shape.setName(group.name + (i === 0 ? "" : "_" + i));
            i = max;
        }
    }

    /**
     * Adds <code>values</code> at the end of <code>list</code>.
     */
    private static append(list: number[], values: number[]): void {
        for (let i = 0; i < values.length; i++) {
            list.push(values[i]);
        }
    }

    /**
     * Returns the appearance matching a given <code>material</code>.
     */
    private static getAppearance(appearances: Map<string, Appearance3D>, material: string): Appearance3D {
        const appearance = appearances.get(material);
        return appearance !== undefined ? appearance : OBJLoader.getDefaultAppearance();
    }

    /**
     * Parses the given OBJ content and stores the materials it describes in appearances attribute
     * of <code>modelContext</code>.
     */
    protected parseDependencies(objContent: string, objEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext): void {
        const appearances = new Map<string, Appearance3D>();
        OBJLoader.getDefaultAppearances().forEach((appearance: Appearance3D, name: string): void => {
            appearances.set(name, appearance);
        });
        modelContext.appearances = appearances;

        try {
            let mtllibIndex = objContent.indexOf("mtllib");
            while (mtllibIndex !== -1) {
                let endOfLine = mtllibIndex + 6;
                while (endOfLine < objContent.length
                        && objContent.charAt(endOfLine) !== "\n"
                        && objContent.charAt(endOfLine) !== "\r") {
                    endOfLine++;
                }
                const line = objContent.substring(mtllibIndex, endOfLine).trim();
                const mtllibString = line.substring(7, line.length).trim();
                // First try to parse space separated library files
                const libs = mtllibString.split(" ");
                let validLibCount = 0;
                for (let i = 0; i < libs.length; i++) {
                    if (this.parseMaterialEntry(libs[i], appearances, objEntryName, zip)) {
                        validLibCount++;
                    }
                }
                if (libs.length > 1 && validLibCount === 0) {
                    // Even if not in format specifications, give a chance to file names with spaces
                    this.parseMaterialEntry(mtllibString, appearances, objEntryName, zip);
                }

                mtllibIndex = objContent.indexOf("mtllib", endOfLine);
            }
        } catch (ex) {
            modelContext.appearances = new Map<string, Appearance3D>();
        }
    }

    /**
     * Parses the given OBJ content and calls onmodelloaded asynchronously or
     * returns the scene it describes if onmodelloaded is null.
     * A content that can't be parsed gives an empty scene.
     */
    protected parseEntryScene(objContent: string, objEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: null, onprogression: ModelLoader.Progression): Group3D;
    protected parseEntryScene(objContent: string, objEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: (scene: Node3D) => void, onprogression: ModelLoader.Progression): void;
    protected parseEntryScene(objContent: string, objEntryName: string, zip: ZipArchive, modelContext: ModelLoader.ModelContext,
                              onmodelloaded: ((scene: Node3D) => void) | null, onprogression: ModelLoader.Progression): Group3D | undefined {
        const objects = new OBJLoader.ParsedObjects();
        if (onmodelloaded == null) {
            try {
                onprogression(ModelLoader.PARSING_MODEL, objEntryName, 0);
                for (let startOfLine = 0; startOfLine <= objContent.length;) {
                    startOfLine = this.parseObjectLine(objContent, startOfLine, objects);
                }
                onprogression(ModelLoader.PARSING_MODEL, objEntryName, 1);
                return this.createScene(objects, modelContext.appearances, onprogression);
            } catch (ex) {
                onprogression(ModelLoader.PARSING_MODEL, objEntryName, 1);
                return this.createScene(new OBJLoader.ParsedObjects(), modelContext.appearances, onprogression);
            }
        } else {
            let startOfLine = 0;
            const objEntryParser = (): void => {
                try {
                    onprogression(ModelLoader.PARSING_MODEL, objEntryName, startOfLine / objContent.length);
                    const minimumIndexBeforeTimeout = startOfLine + 200000;
                    const start = Date.now();
                    while (startOfLine <= objContent.length) {
                        startOfLine = this.parseObjectLine(objContent, startOfLine, objects);
                        if (startOfLine <= objContent.length
                                && startOfLine > minimumIndexBeforeTimeout // Don't call Date.now() after parsing each line!
                                && Date.now() - start > 10) {
                            // Continue entry parsing later
                            setTimeout(objEntryParser, 0);
                            return;
                        }
                    }
                    // Parsing is finished
                    setTimeout(() => {
                        onprogression(ModelLoader.PARSING_MODEL, objEntryName, 1);
                        this.createSceneInSteps(objects, modelContext.appearances, onmodelloaded, onprogression);
                    }, 0);
                } catch (ex) {
                    onprogression(ModelLoader.PARSING_MODEL, objEntryName, 1);
                    this.createSceneInSteps(new OBJLoader.ParsedObjects(), modelContext.appearances, onmodelloaded, onprogression);
                }
            };
            objEntryParser();
            return undefined;
        }
    }

    /**
     * Returns the index where the line that follows the one ending at <code>endOfLine</code> starts.
     */
    private static nextLineStart(objContent: string, endOfLine: number): number {
        let startOfLine = endOfLine + 1;
        if (startOfLine < objContent.length
                && objContent.charAt(endOfLine) === "\r"
                && objContent.charAt(startOfLine) === "\n") {
            startOfLine++;
        }
        return startOfLine;
    }

    /**
     * Returns the index where the line whose characters are searched from <code>from</code> ends.
     */
    private static findEndOfLine(objContent: string, from: number): number {
        let endOfLine = from;
        while (endOfLine < objContent.length
                && objContent.charAt(endOfLine) !== "\n"
                && objContent.charAt(endOfLine) !== "\r") {
            endOfLine++;
        }
        return endOfLine;
    }

    /**
     * Parses the line starting at <code>startOfLine</code> and returns the index where the next line starts.
     */
    private parseObjectLine(objContent: string, startOfLine: number, objects: OBJLoader.ParsedObjects): number {
        let endOfLine = OBJLoader.findEndOfLine(objContent, startOfLine + 1);
        let line = objContent.substring(startOfLine, endOfLine);
        if (line.indexOf("v") === 0 || line.indexOf("f ") === 0 || line.indexOf("l ") === 0) {
            // Append to line next lines if it ends by a back slash
            while (line.charAt(line.length - 1) === "\\") {
                // Remove back slash
                line = line.substring(0, line.length - 1) + " ";
                // Read next line
                startOfLine = OBJLoader.nextLineStart(objContent, endOfLine);
                endOfLine = OBJLoader.findEndOfLine(objContent, startOfLine + 1);
                line += objContent.substring(startOfLine, endOfLine);
            }
        }

        line = line.trim();
        const strings = line.split(/\s+/);
        const start = strings[0];
        if (start === "v") {
            objects.vertices.push(OBJLoader.parseVector3f(strings));
        } else if (start === "vt") {
            objects.textureCoordinates.push(OBJLoader.parseVector2f(strings));
        } else if (start === "vn") {
            objects.normals.push(OBJLoader.parseVector3f(strings));
        } else if (start === "l") {
            const objLine = OBJLoader.parseLine(strings, objects);
            if (objLine.vertexIndices.length > 1) {
                objects.currentGroup.addGeometry(objLine);
            }
        } else if (start === "f") {
            const face = OBJLoader.parseFace(strings, objects);
            if (face.vertexIndices.length > 2) {
                if (face.normalIndices.length === 0
                        || objects.currentGroup.name.indexOf("sweethome3d_") === 0) {
                    objects.currentGroup.addGeometry(face);
                } else {
                    // Except for group names starting with sweethome3d_ which faces group mustn't be changed,
                    // add faces with normals to the group with the same material
                    // since there won't be any smooth normal to computes
                    let materialGroup = objects.materialGroupsWithNormals.get(face.material);
                    if (materialGroup === undefined) {
                        materialGroup = objects.currentGroup;
                        objects.materialGroupsWithNormals.set(face.material, materialGroup);
                    }
                    materialGroup.addGeometry(face);
                }
            }
        } else if (start === "g" || start === "o") {
            if (strings.length > 1) {
                objects.currentGroup = objects.getOrCreateGroup(strings[1]);
            } else {
                objects.currentGroup = objects.defaultGroup;
            }
        } else if (start === "s") {
            objects.currentSmooth = strings[1] !== "off";
        } else if (start === "usemtl") {
            objects.currentMaterial = line.substring(7, line.length).trim();
        }

        return OBJLoader.nextLineStart(objContent, endOfLine);
    }

    /**
     * Returns the object line in strings.
     */
    private static parseLine(strings: string[], objects: OBJLoader.ParsedObjects): OBJLoader.OBJLine {
        //    l v       v       v       ...
        // or l v/vt    v/vt    v/vt    ...
        const vertexIndices: number[] = [];
        let textureCoordinateIndices: number[] = [];
        for (let i = 1; i < strings.length; i++) {
            const indices = strings[i];
            if (indices.length > 0) {
                const firstSlashIndex = indices.indexOf("/");
                if (firstSlashIndex === -1) {
                    // l v
                    vertexIndices.push(OBJLoader.parseIndex(indices, objects.vertices.length));
                } else {
                    // l v/vt
                    vertexIndices.push(OBJLoader.parseIndex(indices.substring(0, firstSlashIndex), objects.vertices.length));
                    textureCoordinateIndices.push(OBJLoader.parseIndex(indices.substring(firstSlashIndex + 1), objects.textureCoordinates.length));
                }
            }
        }
        if (vertexIndices.length !== textureCoordinateIndices.length) {
            // Ignore unconsistent texture coordinate
            textureCoordinateIndices = [];
        }
        return new OBJLoader.OBJLine(vertexIndices, textureCoordinateIndices, objects.currentMaterial);
    }

    /**
     * Returns the object face in strings.
     */
    private static parseFace(strings: string[], objects: OBJLoader.ParsedObjects): OBJLoader.OBJFace {
        //    f v       v       v       ...
        // or f v//vn   v//vn   v//vn   ...
        // or f v/vt    v/vt    v/vt    ...
        // or f v/vt/vn v/vt/vn v/vt/vn ...
        const vertexIndices: number[] = [];
        let textureCoordinateIndices: number[] = [];
        let normalIndices: number[] = [];
        for (let i = 1; i < strings.length; i++) {
            const indices = strings[i];
            if (indices.length > 0) {
                const firstSlashIndex = indices.indexOf("/");
                if (firstSlashIndex === -1) {
                    // f v
                    vertexIndices.push(OBJLoader.parseIndex(indices, objects.vertices.length));
                } else {
                    vertexIndices.push(OBJLoader.parseIndex(indices.substring(0, firstSlashIndex), objects.vertices.length));
                    const lastSlashIndex = indices.lastIndexOf("/");
                    if (firstSlashIndex === lastSlashIndex) {
                        // f v/vt
                        textureCoordinateIndices.push(OBJLoader.parseIndex(indices.substring(firstSlashIndex + 1), objects.textureCoordinates.length));
                    } else {
                        if (firstSlashIndex + 1 !== lastSlashIndex) {
                            // f v/vt/vn
                            textureCoordinateIndices.push(OBJLoader.parseIndex(indices.substring(firstSlashIndex + 1, lastSlashIndex),
                                objects.textureCoordinates.length));
                        }
                        //    f v//vn
                        // or f v/vt/vn
                        normalIndices.push(OBJLoader.parseIndex(indices.substring(lastSlashIndex + 1), objects.normals.length));
                    }
                }
            }
        }
        if (vertexIndices.length !== textureCoordinateIndices.length) {
            // Ignore unconsistent texture coordinate
            textureCoordinateIndices = [];
        }
        if (vertexIndices.length !== normalIndices.length) {
            // Ignore unconsistent normals
            normalIndices = [];
        }
        return new OBJLoader.OBJFace(vertexIndices, textureCoordinateIndices, normalIndices, objects.currentSmooth, objects.currentMaterial);
    }

    /**
     * Parses appearances from the given material entry, then returns true if the given entry exists.
     */
    private parseMaterialEntry(mtlEntryName: string, appearances: Map<string, Appearance3D>, objEntryName: string, zip: ZipArchive): boolean {
        const folder = OBJLoader.folderOf(objEntryName);
        const mtlEntry = zip.entry(folder + mtlEntryName);
        if (mtlEntry == null) {
            return false;
        }
        OBJLoader.parseMaterial(mtlEntry.binary(), appearances, folder, (imageEntryName: string): boolean => zip.entry(imageEntryName) != null);
        return true;
    }

    /**
     * Returns the folder of the entry in a zip file with its ending slash, or an empty string for an entry at the root.
     */
    private static folderOf(entryName: string): string {
        return entryName.substring(0, entryName.lastIndexOf("/") + 1);
    }

    /**
     * Returns a vector created from the numbers in 2nd to 4th strings.
     */
    private static parseVector3f(strings: string[]): Float32Array {
        //     v x y z
        // or vn x y z
        return vec3.fromValues(OBJLoader.parseNumber(strings, 1),
            OBJLoader.parseNumber(strings, 2),
            OBJLoader.parseNumber(strings, 3));
    }

    /**
     * Returns a vector created from the numbers in 2nd and 3rd strings.
     */
    private static parseVector2f(strings: string[]): Float32Array {
        // vt x y z
        return vec2.fromValues(OBJLoader.parseNumber(strings, 1),
            OBJLoader.parseNumber(strings, 2));
    }

    /**
     * Returns the index of a vertex, a texture coordinate or a normal written in an OBJ file, from 0, or NaN when it is unreadable.
     * A negative number counts from the last one parsed: <code>count</code> is the number of those parsed.
     */
    private static parseIndex(string: string, count: number): number {
        const number = OBJLoader.parseInteger(string);
        if (number === 0) {
            // 0 is no index of an OBJ file (Java counts it back from the elements read, which makes it the first one written after the face)
            return Number.NaN;
        }
        const index = number - 1;
        return index < 0 ? index + count + 1 : index;
    }

    /**
     * Returns the integer contained in the given parameter, as Java's <code>Integer.parseInt</code> reads it,
     * or NaN when Java refuses it.
     */
    private static parseInteger(string: string): number {
        try {
            return Ints.parseInt(string);
        } catch (ex) {
            return Number.NaN;
        }
    }

    /**
     * Returns the number at the given index in <code>strings</code>, as Java's <code>Float.parseFloat</code> reads it, or <code>null</code>
     * when it is missing, has no number to read, or reads NaN or infinite (P5-T5b-1: not a usable number). The only comma of a text is a decimal one
     * when it stands between digits (<code>10,5</code>); of another text that Java refuses, the number in front of its first bad character is read.
     */
    private static readNumber(strings: string[], index: number): number | null {
        if (index >= strings.length) {
            return null;
        }
        let text = strings[index];
        if (text.indexOf(",") > 0) {
            text = text.replace(/^([^,]*\d),(\d[^,]*)$/, "$1.$2");
        }
        let number: number;
        try {
            number = Floats.parseFloat(text);
        } catch (ex) {
            number = Math.fround(parseFloat(text));
        }
        return isFinite(number) ? number : null;
    }

    /**
     * Returns the number at the given index in <code>strings</code>, or 0 when it is missing or unreadable
     * (P5-T5b-1: a vertex, a normal or a texture coordinate keeps its place, which the indices of the faces count on).
     */
    private static parseNumber(strings: string[], index: number): number {
        const number = OBJLoader.readNumber(strings, index);
        return number == null ? 0 : number;
    }

    /**
     * Returns a vector created from the numbers in 2nd to 4th strings of a material line, or <code>null</code> if one is unreadable.
     */
    private static readVector3f(strings: string[]): Float32Array | null {
        const x = OBJLoader.readNumber(strings, 1);
        const y = OBJLoader.readNumber(strings, 2);
        const z = OBJLoader.readNumber(strings, 3);
        return x == null || y == null || z == null ? null : vec3.fromValues(x, y, z);
    }

    /**
     * Parses a map of appearances from the given content: <code>folder</code> is where the texture images
     * are searched and <code>imageEntryExists</code> tells if there's such an image.
     */
    private static parseMaterial(mtlContent: string, appearances: Map<string, Appearance3D>, folder: string,
                                 imageEntryExists: (imageEntryName: string) => boolean): void {
        let currentAppearance: Appearance3D | null = null;
        const lines = mtlContent.split(/\r\n|[\r\n]/);
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            const strings = line.split(/\s+/);
            const start = strings[0];
            if (start === "newmtl") {
                const name = line.substring(7, line.length).trim();
                currentAppearance = new Appearance3D(name);
                appearances.set(name, currentAppearance);
            } else if (currentAppearance != null) {
                // A line whose number is unreadable or missing is ignored: the material keeps that property's default (P5-T5b-1)
                if (start === "Ka") {
                    const ambientColor = OBJLoader.readVector3f(strings);
                    if (ambientColor != null) {
                        currentAppearance.setAmbientColor(ambientColor);
                    }
                } else if (start === "Kd") {
                    const diffuseColor = OBJLoader.readVector3f(strings);
                    if (diffuseColor != null) {
                        currentAppearance.setDiffuseColor(diffuseColor);
                    }
                } else if (start === "Ks") {
                    const specularColor = OBJLoader.readVector3f(strings);
                    if (specularColor != null) {
                        const illumination = currentAppearance.getIllumination();
                        // Specular color is ignored with a model that doesn't light with it
                        currentAppearance.setSpecularColor(illumination === undefined || illumination >= 2 ? specularColor : vec3.create());
                    }
                } else if (start === "Ns") {
                    const shininess = OBJLoader.readNumber(strings, 1);
                    if (shininess != null) {
                        const illumination = currentAppearance.getIllumination();
                        currentAppearance.setShininess(illumination === undefined || illumination >= 2 ? Math.max(1, Math.min(shininess, 128)) : 1);
                    }
                } else if (start === "d") {
                    // Ignore halo transparency
                    const transparency = strings[1] === "-halo" ? null : OBJLoader.readNumber(strings, 1);
                    if (transparency != null) {
                        // Store transparency opposite value
                        currentAppearance.setTransparency(1 - Math.max(0, transparency));
                    }
                } else if (start === "illum") {
                    // An illumination model that is not an integer, or is missing, is ignored (P5-T5b-8)
                    const illumination = strings.length > 1 ? OBJLoader.parseInteger(strings[1]) : Number.NaN;
                    if (!isNaN(illumination)) {
                        currentAppearance.setIllumination(illumination);
                        if (illumination <= 1) {
                            currentAppearance.setSpecularColor(vec3.create());
                            currentAppearance.setShininess(1);
                        }
                    }
                } else if (start === "map_Kd") {
                    let imageEntryName = folder + strings[strings.length - 1];
                    let imageEntryFound = imageEntryExists(imageEntryName);
                    if (!imageEntryFound
                            && strings.length > 2) {
                        imageEntryName = folder + line.substring(7, line.length).trim();
                        imageEntryFound = imageEntryExists(imageEntryName);
                    }
                    if (imageEntryFound) {
                        currentAppearance.imageEntryName = imageEntryName;
                    }
                }
                // Ignore Ni and sharpness
            }
        }
    }
}

namespace OBJLoader {
    /**
     * Creates a group of geometries read in an OBJ file.
     */
    export class OBJGroup {
        public readonly name: string;
        public readonly geometries: OBJGeometry[];

        public constructor(name: string) {
            this.name = name;
            this.geometries = [];
        }

        public addGeometry(geometry: OBJGeometry): void {
            this.geometries.push(geometry);
        }
    }

    /**
     * A line or a face read in an OBJ file.
     */
    export abstract class OBJGeometry {
        public readonly vertexIndices: number[];
        /** None when the geometry has no texture coordinates. */
        public textureCoordinateIndices: number[];
        public readonly material: string;

        public constructor(vertexIndices: number[], textureCoordinateIndices: number[], material: string) {
            this.vertexIndices = vertexIndices;
            this.textureCoordinateIndices = textureCoordinateIndices;
            this.material = material;
        }

        /**
         * Returns <code>true</code> if every vertex index of this geometry matches a parsed vertex,
         * after it dropped the texture coordinate indices if one of them matches no parsed texture coordinate.
         */
        public keepValidIndices(objects: ParsedObjects): boolean {
            if (!OBJGeometry.areValid(this.textureCoordinateIndices, objects.textureCoordinates.length)) {
                this.textureCoordinateIndices = [];
            }
            return OBJGeometry.areValid(this.vertexIndices, objects.vertices.length);
        }

        /**
         * Returns <code>true</code> if each of <code>indices</code> is a whole number from 0 to <code>count</code> excluded (an unreadable index is NaN).
         */
        protected static areValid(indices: number[], count: number): boolean {
            return indices.every((index: number): boolean => index >= 0 && index < count);
        }
    }

    /**
     * Creates a line read in an OBJ file.
     */
    export class OBJLine extends OBJGeometry {
    }

    /**
     * Creates a face read in an OBJ file.
     */
    export class OBJFace extends OBJGeometry {
        /** None when the normals of the face are to be generated. */
        public normalIndices: number[];
        public readonly smooth: boolean;

        public constructor(vertexIndices: number[], textureCoordinateIndices: number[], normalIndices: number[], smooth: boolean, material: string) {
            super(vertexIndices, textureCoordinateIndices, material);
            this.normalIndices = normalIndices;
            this.smooth = smooth;
        }

        /**
         * Does as for a line, and drops the normal indices if one of them matches no parsed normal.
         */
        public keepValidIndices(objects: ParsedObjects): boolean {
            if (!OBJGeometry.areValid(this.normalIndices, objects.normals.length)) {
                this.normalIndices = [];
            }
            return super.keepValidIndices(objects);
        }
    }

    /**
     * What is parsed from an OBJ file: the vertices, the texture coordinates, the normals and the groups of geometries.
     */
    export class ParsedObjects {
        public readonly vertices: Float32Array[] = [];
        public readonly textureCoordinates: Float32Array[] = [];
        public readonly normals: Float32Array[] = [];
        /** The groups in the order of their first line, the default group first. */
        public readonly groups: OBJGroup[];
        public readonly defaultGroup: OBJGroup;
        public readonly materialGroupsWithNormals: Map<string, OBJGroup> = new Map<string, OBJGroup>();
        public currentGroup: OBJGroup;
        public currentMaterial: string = "default";
        public currentSmooth: boolean = false;
        private readonly groupsByName: Map<string, OBJGroup> = new Map<string, OBJGroup>();

        public constructor() {
            this.defaultGroup = new OBJGroup("default");
            this.groups = [this.defaultGroup];
            this.groupsByName.set("default", this.defaultGroup);
            this.currentGroup = this.defaultGroup;
        }

        /**
         * Returns the group with the given name, created after the other groups if it doesn't exist.
         */
        public getOrCreateGroup(name: string): OBJGroup {
            let group = this.groupsByName.get(name);
            if (group === undefined) {
                group = new OBJGroup(name);
                this.groupsByName.set(name, group);
                this.groups.push(group);
            }
            return group;
        }
    }
}
