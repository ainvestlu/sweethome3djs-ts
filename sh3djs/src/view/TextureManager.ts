/*
 * Converted from Sweet Home 3D JS 7.5.2's TextureManager.js on 2026-12-14, modified for sweethome3djs-ts (docs/FORK.md); upstream's header follows.
 *
 * TextureManager.js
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
 * Singleton managing texture image cache.
 * @author Emmanuel Puybaret
 */
class TextureManager {
    public static readonly READING_TEXTURE: string = "Reading texture";

    // The singleton: a static field holding a value that changes is not allowed, so the holder is the constant
    private static readonly shared: { instance: TextureManager | null } = { instance: null };

    private readonly loadedTextureImages: Record<string, TextureManager.TextureImage> = {};
    private readonly loadingTextureObservers: Record<string, TextureManager.TextureObserver[]> = {};
    private errorImage: TextureManager.TextureImage | undefined;
    private waitImage: TextureManager.TextureImage | undefined;

    private constructor() {
    }

    /**
     * Returns an instance of this singleton.
     */
    public static getInstance(): TextureManager {
        if (TextureManager.shared.instance == null) {
            TextureManager.shared.instance = new TextureManager();
        }
        return TextureManager.shared.instance;
    }

    /**
     * Reads a texture image from <code>content</code> notified to <code>textureObserver</code>.
     * If the texture isn't loaded in cache yet and <code>synchronous</code> is false, nothing is notified
     * before the image texture is loaded (the caller shows {@link #getWaitImage()} meanwhile), except the progression.
     * If the texture is in cache, it will be notified immediately to the given <code>textureObserver</code>.
     * @param content  an object containing an image
     * @param angle    the rotation angle applied to the image, which the caller applies with the appearance's texture transform
     * @param synchronous if <code>true</code>, this method will return only once image content is loaded.
     * @param textureObserver the observer that will be notified once the texture is available.
     *             It may define <code>textureUpdated(textureImage)</code>, <code>textureError(error)</code>,
     *             <code>progression(part, info, percentage)</code> optional methods
     *             with <code>textureImage</code> being an instance of <code>Image</code>,
     *             <code>error</code>, <code>part</code>, <code>info</code> strings
     *             and <code>percentage</code> a number.
     * @throws IllegalStateError if <code>synchronous</code> is true and the URL isn't available at once
     */
    public loadTexture(content: URLContent, textureObserver: TextureManager.TextureObserver): void;
    public loadTexture(content: URLContent, synchronous: boolean, textureObserver: TextureManager.TextureObserver): void;
    public loadTexture(content: URLContent, angle: number, synchronous: boolean, textureObserver: TextureManager.TextureObserver): void;
    public loadTexture(content: URLContent, angleOrSynchronousOrObserver: number | boolean | TextureManager.TextureObserver,
                       synchronousOrObserver?: boolean | TextureManager.TextureObserver, observer?: TextureManager.TextureObserver): void {
        let textureObserver: TextureManager.TextureObserver;
        let synchronous: boolean;
        if (observer !== undefined) {
            // 4 parameters (content, angle, synchronous, textureObserver)
            textureObserver = observer;
            synchronous = synchronousOrObserver === true;
        } else if (synchronousOrObserver !== undefined) {
            // 3 parameters (content, synchronous, textureObserver)
            if (typeof synchronousOrObserver !== "object") {
                throw new TypeError("loadTexture needs an observer");
            }
            textureObserver = synchronousOrObserver;
            synchronous = angleOrSynchronousOrObserver === true;
        } else {
            // 2 parameters (content, textureObserver)
            if (typeof angleOrSynchronousOrObserver !== "object") {
                throw new TypeError("loadTexture needs an observer");
            }
            textureObserver = angleOrSynchronousOrObserver;
            synchronous = false;
        }
        if (synchronous
                && !content.isStreamURLReady()) {
            throw new IllegalStateError("Can't run synchronously with unavailable URL");
        }
        const contentUrl = content.getURL();
        content.getStreamURL({
            urlReady: (streamUrl: string): void => {
                if (contentUrl in this.loadedTextureImages) {
                    if (textureObserver.textureUpdated !== undefined) {
                        textureObserver.textureUpdated(this.loadedTextureImages[contentUrl]);
                    }
                } else if (synchronous) {
                    this.load(streamUrl, synchronous, {
                        textureLoaded: (textureImage: TextureManager.TextureImage): void => {
                            // Note that angle is managed with appearance#setTextureTransform
                            this.loadedTextureImages[contentUrl] = textureImage;
                            if (textureObserver.textureUpdated !== undefined) {
                                textureObserver.textureUpdated(textureImage);
                            }
                        },
                        textureError: (error: string): void => {
                            if (textureObserver.textureError !== undefined) {
                                textureObserver.textureError(error);
                            }
                        },
                        progression: (part: string, info: string, percentage: number): void => {
                            if (textureObserver.progression !== undefined) {
                                textureObserver.progression(part, info, percentage);
                            }
                        }
                    });
                } else if (contentUrl in this.loadingTextureObservers) {
                    // If observers list exists, content texture is already being loaded
                    // register observer for future notification
                    this.loadingTextureObservers[contentUrl].push(textureObserver);
                } else {
                    // Create a list of observers that will be notified once texture model is loaded
                    this.loadingTextureObservers[contentUrl] = [textureObserver];
                    this.load(streamUrl, synchronous, {
                        textureLoaded: (textureImage: TextureManager.TextureImage): void => {
                            const observers = this.loadingTextureObservers[contentUrl];
                            if (observers) {
                                delete this.loadingTextureObservers[contentUrl];
                                // Note that angle is managed with appearance#setTextureTransform
                                this.loadedTextureImages[contentUrl] = textureImage;
                                for (let i = 0; i < observers.length; i++) {
                                    const observer = observers[i];
                                    if (observer.textureUpdated !== undefined) {
                                        observer.textureUpdated(textureImage);
                                    }
                                }
                            }
                        },
                        textureError: (error: string): void => {
                            const observers = this.loadingTextureObservers[contentUrl];
                            if (observers) {
                                delete this.loadingTextureObservers[contentUrl];
                                for (let i = 0; i < observers.length; i++) {
                                    const observer = observers[i];
                                    if (observer.textureError !== undefined) {
                                        observer.textureError(error);
                                    }
                                }
                            }
                        },
                        progression: (part: string, info: string, percentage: number): void => {
                            // the list exists: load() reports its progress before it tells textureLoaded or textureError, which delete it
                            const observers = this.loadingTextureObservers[contentUrl];
                            for (let i = 0; i < observers.length; i++) {
                                const observer = observers[i];
                                if (observer.progression !== undefined) {
                                    observer.progression(part, info, percentage);
                                }
                            }
                        }
                    });
                }
            },
            urlError: (status: unknown): void => {
                if (textureObserver.textureError !== undefined) {
                    textureObserver.textureError(status);
                }
            }
        });
    }

    /**
     * Manages loading of the image at the given <code>url</code>.
     * @param url      the URL of the image
     * @param synchronous if <code>true</code>, this method will return only once image content is loaded.
     * @param loadingTextureObserver the observer that will be notified once the texture is available.
     */
    private load(url: string, synchronous: boolean, loadingTextureObserver: TextureManager.LoadingObserver): void {
        loadingTextureObserver.progression(TextureManager.READING_TEXTURE, url, 0);
        const textureImage: TextureManager.TextureImage = new Image();
        textureImage.crossOrigin = "anonymous";
        textureImage.url = url;
        const imageErrorListener = (): void => {
            textureImage.removeEventListener("load", imageLoadingListener);
            textureImage.removeEventListener("error", imageErrorListener);
            loadingTextureObserver.textureError("Can't load " + url);
        };
        const imageLoadingListener = (): void => {
            textureImage.removeEventListener("load", imageLoadingListener);
            textureImage.removeEventListener("error", imageErrorListener);
            loadingTextureObserver.progression(TextureManager.READING_TEXTURE, url, 1);

            if (textureImage.transparent === undefined) {
                const request = new XMLHttpRequest();
                request.open("GET", url, synchronous || url.indexOf("app://") >= 0); // Always synchronized under Cordova / iOS
                request.addEventListener("load", () => {
                    if (request.readyState === XMLHttpRequest.DONE
                            && (request.status === 0 || request.status === 200)) {
                        textureImage.transparent = ZIPTools.isTransparentImage(request.response);
                    }
                    loadingTextureObserver.textureLoaded(textureImage);
                });
                request.send();
            } else {
                loadingTextureObserver.textureLoaded(textureImage);
            }
        };
        if (url.indexOf("jar:") === 0) {
            const entrySeparatorIndex = url.indexOf("!/");
            const imageEntryName = decodeURIComponent(url.substring(entrySeparatorIndex + 2));
            const jarUrl = url.substring(4, entrySeparatorIndex);
            const reportError = (): void => {
                loadingTextureObserver.textureError("Can't load " + jarUrl);
            };
            ZIPTools.getZIP(jarUrl, synchronous, {
                zipReady: (zip: ZipArchive): void => {
                    const imageEntry = zip.entry(imageEntryName);
                    if (imageEntry == null) {
                        reportError();
                        return;
                    }
                    try {
                        textureImage.addEventListener("load", imageLoadingListener);
                        textureImage.addEventListener("error", imageErrorListener);
                        const imageData = imageEntry.binary();
                        const base64Image = btoa(imageData);
                        // Detect quickly if the image is a PNG using transparency
                        textureImage.transparent = ZIPTools.isTransparentImage(imageData);
                        textureImage.src = "data:image;base64," + base64Image;
                        // If image is already here or if image loading must be synchronous
                        if (textureImage.width !== 0
                                || synchronous) {
                            imageLoadingListener();
                        }
                    } catch (ex) {
                        reportError();
                    }
                },
                zipError: reportError,
                progression: (part: string, info: string, percentage: number): void => {
                    loadingTextureObserver.progression(part, info, percentage);
                }
            });
        } else {
            textureImage.addEventListener("load", imageLoadingListener);
            textureImage.addEventListener("error", imageErrorListener);
            // Prepare download
            textureImage.src = url;
            if (textureImage.width !== 0) {
                // Image is already here
                imageLoadingListener();
            }
        }
    }

    /**
     * Returns <code>true</code> if the texture is shared and its image contains
     * at least one transparent pixel.
     */
    public isTextureTransparent(textureImage: TextureManager.TextureImage): boolean {
        return textureImage.transparent === true;
    }

    /**
     * Returns an image for error purpose.
     */
    public getErrorImage(): TextureManager.TextureImage {
        if (this.errorImage === undefined) {
            this.errorImage = this.getColoredImage("#FF0000");
        }
        return this.errorImage;
    }

    /**
     * Returns an image for wait purpose.
     */
    public getWaitImage(): TextureManager.TextureImage {
        if (this.waitImage === undefined) {
            this.waitImage = this.getColoredImage("#FFFFFF");
        }
        return this.waitImage;
    }

    /**
     * Returns an image filled with a color.
     */
    private getColoredImage(color: string): TextureManager.TextureImage {
        // Create on the fly an image of 2x2 pixels
        const canvas = document.createElement("canvas");
        canvas.width = 2;
        canvas.height = 2;
        const context = canvas.getContext("2d");
        if (context == null) {
            throw new TypeError("The canvas has no 2D context");
        }
        context.fillStyle = color;
        context.fillRect(0, 0, 2, 2);
        const coloredImageUrl = canvas.toDataURL();
        const coloredImage: TextureManager.TextureImage = new Image();
        coloredImage.url = coloredImageUrl;
        coloredImage.src = coloredImageUrl;
        return coloredImage;
    }
}

namespace TextureManager {
    /** A texture image: an image with the <code>url</code> it was read from and whether it has a transparent pixel, which the loading adds (<code>HTMLCanvas3D</code> reads both). */
    export interface TextureImage extends HTMLImageElement {
        transparent?: boolean;
        url?: string;
        /** The catalogue id of the texture this image is the colour map of (<code>Object3DBranch.requestTexture</code>). */
        catalogId?: string;
    }

    /** What notifies a texture request: each method is optional. */
    export interface TextureObserver {
        textureUpdated?(textureImage: TextureImage): void;
        textureError?(error: unknown): void;
        progression?(part: string, info: string, percentage: number): void;
    }

    /** What the loading of one image notifies. */
    export interface LoadingObserver {
        textureLoaded(textureImage: TextureImage): void;
        textureError(error: string): void;
        progression(part: string, info: string, percentage: number): void;
    }
}
