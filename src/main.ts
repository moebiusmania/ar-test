/**
 * Edit this object for your assets. NFT base = path without .fset / .fset3 / .iset
 * (see https://ar-js-org.github.io/AR.js-Docs/image-tracking/).
 */
const CONFIG = {
  nftDescriptorBaseUrl: "/nfts/chest",
  modelUrl: "/models/chest.glb",
  /** NFT space is ~mm; meter-scaled GLBs often need large scale (try 50–300). */
  modelScale: "150 150 150",
  /**
   * Wrapper position: keep X and Y at 0 to stay over the marker center; Z (mm) lifts
   * the model off the image plane toward the camera (tweak if it clips the print).
   */
  modelPosition: "0 0 50",
  /** Move the mesh so its bounding-box center is on the origin (fixes pivot/export offset). */
  centerBoundingBox: true,
  /** Full Y spin period in ms (lower = faster). */
  spinDurationMs: 12_000,
} as const;

function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;");
}

function buildSceneMarkup(): string {
  const url = escapeHtmlAttr(CONFIG.nftDescriptorBaseUrl);
  const model = escapeHtmlAttr(CONFIG.modelUrl);
  const pos = escapeHtmlAttr(CONFIG.modelPosition);
  const scale = escapeHtmlAttr(CONFIG.modelScale);
  const spin = escapeHtmlAttr(
    `property: rotation; from: 0 0 0; to: 0 360 0; loop: true; dur: ${CONFIG.spinDurationMs}; easing: linear`,
  );

  return `
<a-scene
  vr-mode-ui="enabled: false"
  renderer="logarithmicDepthBuffer: true"
  embedded
  arjs="trackingMethod: best; sourceType: webcam; debugUIEnabled: false;"
>
  <a-nft
    id="ar-nft"
    type="nft"
    url="${url}"
    smooth="true"
    smooth-count="10"
    smooth-tolerance="0.01"
    smooth-threshold="5"
  >
    <a-light type="ambient" color="#ffffff" intensity="0.7"></a-light>
    <a-light type="directional" position="200 200 100" intensity="0.9"></a-light>
    <a-entity
      id="ar-model-root"
      position="${pos}"
      scale="${scale}"
      animation="${spin}"
    >
      <a-entity id="ar-model-entity" gltf-model="${model}"></a-entity>
    </a-entity>
  </a-nft>
  <a-entity camera></a-entity>
</a-scene>
`.trim();
}

function hideLoader(): void {
  document.getElementById("arjs-loader")?.classList.add("hidden");
}

/** Align glTF geometry so the bbox center is at the parent origin (marker center). */
function centerLoadedGltfToPivot(ev: Event): void {
  if (!CONFIG.centerBoundingBox) return;
  // A-Frame bundles THREE on `window`.
  const T = (window as unknown as { THREE?: any }).THREE;
  const model = (
    ev as CustomEvent<{ model?: { position: { sub: (v: unknown) => void } } }>
  ).detail?.model;
  if (!T || !model) return;

  const box = new T.Box3().setFromObject(model);
  const center = new T.Vector3();
  box.getCenter(center);
  model.position.sub(center);
}

function init(): void {
  const root = document.getElementById("ar-root");
  if (!root) {
    console.error("[AR] Missing #ar-root");
    return;
  }

  root.innerHTML = buildSceneMarkup();

  const nft = root.querySelector("#ar-nft");
  nft?.addEventListener("arjs-nft-loaded", hideLoader);

  const modelEl = root.querySelector("#ar-model-entity");
  modelEl?.addEventListener("model-loaded", (e) => {
    centerLoadedGltfToPivot(e);
    console.info("[AR] glTF loaded (pivot centered to bbox)");
  });
  modelEl?.addEventListener("model-error", (e) => {
    const detail = (e as CustomEvent).detail;
    console.error(
      "[AR] glTF load failed — check path / Network tab:",
      CONFIG.modelUrl,
      detail,
    );
  });
}

init();
