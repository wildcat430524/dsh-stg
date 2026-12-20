import { tr } from '../i18n.js';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { DiagramLightbox, ensureTeachingVisualsStyle } from './TeachingVisuals.jsx';
import { attachStagePan } from './visual-runtime.js';
import './local-image-viewer.css';

// Keep local SVGs in the browser's <img> context. Never inline document markup
// or resolve a second path outside the existing workspace asset handler.
const localImage = 'img[src^="./api/stg-learning/asset?"]';
function canExpand(img) {
  return img.matches?.(localImage) && !img.closest('a') &&
    img.naturalWidth >= 96 && img.naturalHeight >= 64;
}

export function LocalImageViewer({ surface, editable = false }) {
  const [image, setImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const stage = useRef(null);

  useLayoutEffect(() => {
    const root = surface.current;
    if (!root) return;
    const trigger = editable ? 'dblclick' : 'click';
    const prepare = img => {
      if (!canExpand(img)) return;
      img.dataset.stgvAsset = /\.svg$/i.test(new URL(img.src).searchParams.get('path')) ? 'svg' : 'image';
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-haspopup', 'dialog');
      img.setAttribute('aria-label', tr('放大查看', "Zoom in") + (img.alt || tr('插图', "Illustration")));
      if (!img.title || img.title === tr('双击放大查看', "Double-click to zoom") || img.title === tr('单击放大查看', "Click to zoom")) {
        img.title = editable ? tr('双击放大查看', "Double-click to zoom") : tr('单击放大查看', "Click to zoom");
      }
    };
    const loaded = event => prepare(event.target);
    const activate = event => {
      const img = event.target;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !canExpand(img)) return;
      if (event.type === 'keydown' && !['Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      ensureTeachingVisualsStyle(root.ownerDocument);
      setZoom(1);
      setImage({ src: img.src, title: img.alt || tr('插图', "Illustration"), aspect: img.naturalWidth / img.naturalHeight });
    };
    // Images can be lazy-loaded or inserted by the editor after mount. Capture
    // activation before ProseMirror handles Enter as a paragraph insertion.
    root.querySelectorAll(localImage).forEach(prepare);
    root.addEventListener('load', loaded, true);
    root.addEventListener(trigger, activate, true);
    root.addEventListener('keydown', activate, true);
    return () => {
      root.removeEventListener('load', loaded, true);
      root.removeEventListener(trigger, activate, true);
      root.removeEventListener('keydown', activate, true);
    };
  }, [surface, editable]);

  useLayoutEffect(() => image ? attachStagePan(stage.current) : undefined, [image]);

  if (!image) return null;
  const close = () => {
    // Native close restores the triggering element's focus before unmount.
    stage.current?.closest('dialog')?.close();
    setImage(null);
  };
  return <DiagramLightbox open title={image.title} onClose={close} zoom={zoom}
    onZoomChange={setZoom} onKeyDown={event => event.stopPropagation()}>
    <div ref={stage} className="stgv-stage stgv-stage-expanded stgv-asset-stage"
      tabIndex={0} role="region" aria-label={tr("插图查看区", "Image viewer")} data-zoomed={zoom > 1}>
      <img src={image.src} alt={image.title} draggable={false}
        style={{ width: `min(${100 * zoom}%, ${64 * image.aspect * zoom}vh, ${640 * image.aspect * zoom}px)` }}/>
    </div>
  </DiagramLightbox>;
}
