import { Ellipse, G, Path } from 'react-native-svg';

export const VIEWBOX = '0 0 200 232';
export const CANVAS = { w: 200, h: 232 };

export type TieStyle = { main: string; stripe: string };
export const TIES = {
  carrot: { main: '#FF7A1A', stripe: '#E2600A' },
  indigo: { main: '#9345BF', stripe: '#3D3DC8' },
  cherry: { main: '#F0384B', stripe: '#C61E31' },
  mint: { main: '#2FBF71', stripe: '#1E9655' },
  sun: { main: '#FFB800', stripe: '#E09600' },
  ink: { main: '#2F2A4A', stripe: '#4B4570' },
} satisfies Record<string, TieStyle>;
export type TieName = keyof typeof TIES;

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
