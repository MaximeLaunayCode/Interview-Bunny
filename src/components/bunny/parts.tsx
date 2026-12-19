import { ClipPath, Defs, Ellipse, G, Path } from 'react-native-svg';

/**
 * Interview Bunny — vector parts. Everything is drawn on a 200 × 232 canvas so the layers
 * can be stacked and animated independently (ears twitch, eyes blink, paw waves…).
 */
export const VIEWBOX = '0 0 200 232';
export const CANVAS = { w: 200, h: 232 };

export const BunnyColors = {
  line: '#3A2D55',
  fur: '#FFFFFF',
  furShade: '#F1ECF8',
  ear: '#FFB3C7',
  blush: '#FF9DB5',
  nose: '#FF7A9A',
  eye: '#2A2140',
  mouth: '#7A2E46',
  tongue: '#FF8FA8',
};

export type TieStyle = { main: string; stripe: string };
export const TIES = {
  carrot: { main: '#FF7A1A', stripe: '#E2600A' },
  indigo: { main: '#5B5FEF', stripe: '#3D3DC8' },
  cherry: { main: '#F0384B', stripe: '#C61E31' },
  mint: { main: '#2FBF71', stripe: '#1E9655' },
  sun: { main: '#FFB800', stripe: '#E09600' },
  ink: { main: '#2F2A4A', stripe: '#4B4570' },
} satisfies Record<string, TieStyle>;
export type TieName = keyof typeof TIES;

const SW = 3.2;
const stroke = {
  stroke: BunnyColors.line,
  strokeWidth: SW,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

export function LeftEar() {
  return (
    <G>
      <Path
        d="M78 74 C62 54 54 22 64 9 C74 -3 92 12 96 40 C98 54 97 66 95 74 Z"
        fill={BunnyColors.fur}
        {...stroke}
      />
      <Path d="M81 66 C71 50 66 28 71 19 C76 11 86 22 89 40 C90 50 89 60 88 66 Z" fill={BunnyColors.ear} />
    </G>
  );
}

export function RightEar() {
  return (
    <G>
      <Path
        d="M105 76 C102 60 104 42 111 31 C116 23 126 20 135 24 C148 30 160 44 163 58 C164 65 157 68 151 62 C145 56 139 49 133 45 C130 56 127 68 124 78 Z"
        fill={BunnyColors.fur}
        {...stroke}
      />
      <Path d="M111 68 C110 58 111 47 115 39 C118 34 124 33 128 38 C127 49 123 60 119 68 Z" fill={BunnyColors.ear} />
      <Path d="M114 31 C121 33 128 38 133 45" fill="none" stroke={BunnyColors.line} strokeWidth={2.4} strokeLinecap="round" />
    </G>
  );
}

export function Body({ tie, wave }: { tie: TieStyle; wave?: boolean }) {
  return (
    <G>
      <Path
        d="M60 172 C50 190 52 214 70 222 C88 228 112 228 130 222 C148 214 150 190 140 172 Z"
        fill={BunnyColors.fur}
        {...stroke}
      />
      <Ellipse cx={78} cy={210} rx={11} ry={9} fill={BunnyColors.fur} {...stroke} />
      {!wave && <Ellipse cx={122} cy={210} rx={11} ry={9} fill={BunnyColors.fur} {...stroke} />}
    </G>
  );
}

export function Head() {
  return (
    <Path
      d="M100 66 C142 66 168 92 168 126 C168 160 140 180 100 180 C60 180 32 160 32 126 C32 92 58 66 100 66 Z"
      fill={BunnyColors.fur}
      {...stroke}
    />
  );
}

export function Tie({ tie, id }: { tie: TieStyle; id: string }) {
  const blade = 'M95 191 L105 191 L112 215 L100 228 L88 215 Z';
  return (
    <G>
      <Path d="M78 168 L100 184 L88 197 Z" fill="#FFFFFF" {...stroke} />
      <Path d="M122 168 L100 184 L112 197 Z" fill="#FFFFFF" {...stroke} />
      <Defs>
        <ClipPath id={`tie-${id}`}>
          <Path d={blade} />
        </ClipPath>
      </Defs>
      <Path d={blade} fill={tie.main} />
      <G clipPath={`url(#tie-${id})`} stroke={tie.stripe} strokeWidth={3.2}>
        <Path d="M84 205 L116 191" />
        <Path d="M84 215 L116 201" />
        <Path d="M84 225 L116 211" />
      </G>
      <Path d={blade} fill="none" {...stroke} />
      <Path d="M92.5 179 L107.5 179 L106 192 L94 192 Z" fill={tie.main} {...stroke} />
    </G>
  );
}

export type EyeShape = 'open' | 'happy' | 'closed' | 'wide';
const EYES: [number, number][] = [
  [75, 128],
  [125, 128],
];

export function Eye({ shape, x, y, look = [0, 0] }: { shape: EyeShape; x: number; y: number; look?: [number, number] }) {
  const [lx, ly] = look;
  if (shape === 'happy')
    return (
      <Path
        d={`M${x - 9.5} ${y + 3} Q${x} ${y - 10} ${x + 9.5} ${y + 3}`}
        fill="none"
        stroke={BunnyColors.eye}
        strokeWidth={4.4}
        strokeLinecap="round"
      />
    );
  if (shape === 'closed')
    return (
      <Path
        d={`M${x - 9.5} ${y} Q${x} ${y + 6.5} ${x + 9.5} ${y}`}
        fill="none"
        stroke={BunnyColors.eye}
        strokeWidth={4.2}
        strokeLinecap="round"
      />
    );
  const rx = shape === 'wide' ? 11.5 : 10.5;
  const ry = shape === 'wide' ? 14 : 12.5;
  return (
    <G>
      <Ellipse cx={x} cy={y} rx={rx} ry={ry} fill={BunnyColors.eye} />
      <Ellipse cx={x + 3.4 + lx} cy={y - 5 + ly} rx={4} ry={4} fill="#FFFFFF" />
      <Ellipse cx={x - 3.2 + lx * 0.5} cy={y + 4.6 + ly * 0.5} rx={1.8} ry={1.8} fill="#FFFFFF" />
    </G>
  );
}

export function Eyes({ left, right, look }: { left: EyeShape; right: EyeShape; look?: [number, number] }) {
  return (
    <G>
      <Eye shape={left} x={EYES[0][0]} y={EYES[0][1]} look={look} />
      <Eye shape={right} x={EYES[1][0]} y={EYES[1][1]} look={look} />
    </G>
  );
}

export type BrowShape = 'none' | 'up' | 'worried' | 'focus';
export function Brows({ shape }: { shape: BrowShape }) {
  if (shape === 'none') return null;
  const p = { fill: 'none', stroke: BunnyColors.eye, strokeWidth: 3.4, strokeLinecap: 'round' as const };
  if (shape === 'up')
    return (
      <G>
        <Path d="M64 104 Q74 97 85 102" {...p} />
        <Path d="M115 102 Q126 97 136 104" {...p} />
      </G>
    );
  if (shape === 'worried')
    return (
      <G>
        <Path d="M65 108 Q74 106 84 101" {...p} />
        <Path d="M116 101 Q126 106 135 108" {...p} />
      </G>
    );
  return (
    <G>
      <Path d="M65 106 Q75 101 85 106" {...p} />
      <Path d="M115 103 Q125 97 135 101" {...p} />
    </G>
  );
}

export function Cheeks() {
  return (
    <G opacity={0.55}>
      <Ellipse cx={58} cy={146} rx={11} ry={6.5} fill={BunnyColors.blush} />
      <Ellipse cx={142} cy={146} rx={11} ry={6.5} fill={BunnyColors.blush} />
    </G>
  );
}

export function Nose() {
  return <Path d="M95 139 Q100 135 105 139 Q103 144 100 145 Q97 144 95 139 Z" fill={BunnyColors.nose} />;
}

export type MouthShape = 'smile' | 'open' | 'o' | 'flat' | 'grin';
export function Mouth({ shape }: { shape: MouthShape }) {
  const line = { stroke: BunnyColors.line, strokeWidth: 2.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (shape === 'smile')
    return <Path d="M100 145 L100 149 M91 148 Q95.5 154 100 149 Q104.5 154 109 148" fill="none" {...line} />;
  if (shape === 'flat')
    return <Path d="M100 145 L100 149 M93 152 Q100 149 107 152" fill="none" {...line} />;
  if (shape === 'o')
    return (
      <G>
        <Path d="M100 145 L100 148" {...line} />
        <Ellipse cx={100} cy={154} rx={4.6} ry={5.2} fill={BunnyColors.mouth} stroke={BunnyColors.line} strokeWidth={2.4} />
      </G>
    );
  if (shape === 'grin')
    return (
      <G>
        <Path d="M100 145 L100 148" {...line} />
        <Path d="M88 149 Q100 147 112 149 Q110 164 100 164 Q90 164 88 149 Z" fill={BunnyColors.mouth} stroke={BunnyColors.line} strokeWidth={2.6} strokeLinejoin="round" />
        <Path d="M92 158 Q100 153 108 158 Q105 163 100 163 Q95 163 92 158 Z" fill={BunnyColors.tongue} />
      </G>
    );
  return (
    <G>
      <Path d="M100 145 L100 148" {...line} />
      <Path d="M91 149 Q100 147 109 149 Q108 161 100 161 Q92 161 91 149 Z" fill={BunnyColors.mouth} stroke={BunnyColors.line} strokeWidth={2.6} strokeLinejoin="round" />
      <Path d="M94 157 Q100 153 106 157 Q104 160 100 160 Q96 160 94 157 Z" fill={BunnyColors.tongue} />
    </G>
  );
}

export function WavingPaw() {
  return <Ellipse cx={152} cy={176} rx={11} ry={12.5} fill={BunnyColors.fur} {...stroke} />;
}

export function Sparkle({ x, y, s = 1, color = '#FFB800' }: { x: number; y: number; s?: number; color?: string }) {
  const d = `M${x} ${y - 10 * s} Q${x + 2 * s} ${y - 2 * s} ${x + 10 * s} ${y} Q${x + 2 * s} ${y + 2 * s} ${x} ${y + 10 * s} Q${x - 2 * s} ${y + 2 * s} ${x - 10 * s} ${y} Q${x - 2 * s} ${y - 2 * s} ${x} ${y - 10 * s} Z`;
  return <Path d={d} fill={color} />;
}

export function ThinkDots() {
  return (
    <G fill="#B9B2D6">
      <Ellipse cx={170} cy={92} rx={4} ry={4} />
      <Ellipse cx={180} cy={76} rx={6} ry={6} />
      <Ellipse cx={186} cy={54} rx={9} ry={9} />
    </G>
  );
}

export function Heart({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <Path
      d={`M${x} ${y + 8 * s} C${x - 12 * s} ${y} ${x - 10 * s} ${y - 10 * s} ${x - 4 * s} ${y - 9 * s} C${x - 1 * s} ${y - 9 * s} ${x} ${y - 6 * s} ${x} ${y - 5 * s} C${x} ${y - 6 * s} ${x + 1 * s} ${y - 9 * s} ${x + 4 * s} ${y - 9 * s} C${x + 10 * s} ${y - 10 * s} ${x + 12 * s} ${y} ${x} ${y + 8 * s} Z`}
      fill="#FF5C8A"
    />
  );
}
