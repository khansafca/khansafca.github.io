import { Canvas, useLoader, useThree } from '@react-three/fiber';
import { Suspense, use, useCallback, useEffect, useRef, useState } from 'react';
import { SRGBColorSpace, TextureLoader, VSMShadowMap } from 'three';
import { assetUrl } from '../lib/assets';
import { Contents, type ContentsHandle } from './Contents';
import { loadFonts } from './draw';
import { ShippingBox } from './ShippingBox';
import type { Sound } from './sound';
import { boxHeight, fov, shadowSoftness, type View } from './view';

const fonts = loadFonts();

function Desk({ view }: { view: View }) {
  const map = useLoader(TextureLoader, assetUrl('assets/scene/desk.webp')!);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const { width, height } = useThree((state) => state.size);
  // Cover the screen at desk level without stretching the 16:9 picture.
  const visible = 2 * view.camera.y * Math.tan((fov / 2) * (Math.PI / 180));
  const w = Math.max(visible * (width / height), visible * (16 / 9)) * 1.06;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, (w * 9) / 16]} />
      <meshLambertMaterial map={map} />
    </mesh>
  );
}

type Props = {
  view: View; lifted: boolean; still: boolean; opening: boolean;
  onReady: () => void; onSound: (sound: Sound) => void; onOpened: () => void;
};

function Everything({ view, lifted, still, opening, onReady, onSound, onOpened }: Props) {
  use(fonts);
  const contents = useRef<ContentsHandle | null>(null);
  const [packed, setPacked] = useState(false);
  const onPacked = useCallback(() => setPacked(true), []);
  useEffect(() => onReady(), [onReady]);
  return (
    <>
      <Desk view={view} />
      {/* A very quick click waits until the contents have loaded, so the box never opens empty. */}
      <ShippingBox key={view.screen} view={view} lifted={lifted} still={still} opening={opening && packed} contents={contents} onSound={onSound} onOpened={onOpened} />
      <group rotation={[0, (-view.tilt * Math.PI) / 180, 0]}>
        <Suspense fallback={null}><Contents view={view} handle={contents} onReady={onPacked} /></Suspense>
      </group>
    </>
  );
}

export default function DeskScene(props: Props) {
  const reach = Math.max(props.view.boxW, props.view.boxD) * 1.5;
  return (
    <Canvas aria-hidden flat frameloop="demand" shadows={{ type: VSMShadowMap }} dpr={[1, props.view.screen === 'phone' ? 1.5 : 2]} camera={{ fov, near: 20, far: 1200 }}>
      {/* soft daylight from the top-left, plus a weak fill */}
      <ambientLight intensity={1.15} color="#F3E8DA" />
      <directionalLight name="daylight" position={[-42, 160 + boxHeight, -36]} intensity={2.15} castShadow
        shadow-mapSize={[800, 800]} shadow-radius={shadowSoftness} shadow-blurSamples={25} shadow-bias={-0.0004}
        shadow-camera-left={-reach} shadow-camera-right={reach} shadow-camera-top={reach} shadow-camera-bottom={-reach} shadow-camera-near={60} shadow-camera-far={320} />
      <Suspense fallback={null}><Everything {...props} /></Suspense>
    </Canvas>
  );
}
