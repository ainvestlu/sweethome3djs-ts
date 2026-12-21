<?php 
// LOCALHOST ONLY: unauthenticated, path traversal; never deploy (docs/FORK.md); modified 2026-11-20
  /*
   * listHomes.php 21 sept 2023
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
   
  // Returns a JSON array containing available homes without their extension
  $dataDir = "data";
  
  // (modified 2026-12-21: the names are written by json_encode, so a name with a backslash or a quote no longer breaks the whole list)
  $homes = array();
  
  if (is_dir($dataDir)) {
    $handler = opendir($dataDir);
    while ($file = readdir($handler)) {
      if (!is_dir($file) && str_ends_with($file, '.sh3x')) {
        $homes[] = substr($file, 0, -5);
      }  
    }
    closedir($handler);
  }
  
  echo json_encode($homes, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
  
?>