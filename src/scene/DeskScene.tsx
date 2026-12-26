import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Suspense, use, useEffect, useLayoutEffect } from 'react';
import { SRGBColorSpace, TextureLoader, VSMShadowMap, type PerspectiveCamera } from 'three';
import { assetUrl } from '../lib/assets';
import { ClosedBox } from './ClosedBox';
import { loadFonts } from './draw';
import { boxHeight, fov, shadowSoftness, type View } from './view';

const fonts = loadFonts();

/** Straight above the box, far away and with a narrow lens, so it looks almost flat. */
function TopDownCamera({ view }: { view: View }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    camera.up.set(0, 0, -1);
    camera.position.set(0, view.cameraY, 0);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, view, invalidate]);
  return null;
}

function Desk() {
  const map = useLoader(TextureLoader, assetUrl('assets/scene/desk.webp')!);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const { width, height } = useThree((state) => state.size);
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  // Cover the screen at desk level without stretching the 16:9 picture.
  const visible = 2 * camera.position.y * Math.tan((fov / 2) * (Math.PI / 180));
  const w = Math.max(visible * (width / height), visible * (16 / 9)) * 1.04;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, (w * 9) / 16]} />
      <meshLambertMaterial map={map} />
    </mesh>
  );
}

function Everything({ view, lifted, still, onReady }: Props) {
  use(fonts);
  useEffect(() => onReady(), [onReady]);
  return (
    <>
      <Desk />
      <ClosedBox view={view} lifted={lifted} still={still} />
    </>
  );
}

type Props = { view: View; lifted: boolean; still: boolean; onReady: () => void };

export default function DeskScene(props: Props) {
  const reach = Math.max(props.view.boxW, props.view.boxD) * 1.5;
  return (
    <Canvas aria-hidden flat frameloop="demand" shadows={{ type: VSMShadowMap }} dpr={[1, props.view.screen === 'phone' ? 1.5 : 2]} camera={{ fov, near: 20, far: 1200 }}>
      <TopDownCamera view={props.view} />
      {/* soft daylight from the top-left, plus a weak fill */}
      <ambientLight intensity={1.15} color="#F3E8DA" />
      <directionalLight name="daylight" position={[-42, 160 + boxHeight, -36]} intensity={2.15} castShadow
        shadow-mapSize={[800, 800]} shadow-radius={shadowSoftness} shadow-blurSamples={25} shadow-bias={-0.0004}
        shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach} shadow-camera-bottom={-reach} shadow-camera-near={60} shadow-camera-far={320} />
      <Suspense fallback={null}><Everything {...props} /></Suspense>
    </Canvas>
  );
}
