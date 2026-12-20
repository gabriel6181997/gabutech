// next/image は画像の最適化の設定が必要なので、ただの img にする
// 使い方: vi.mock("next/image", () => import("<相対パス>/helpers/mocks/nextImage"));
type Props = { src: string; alt: string; width?: number; height?: number };

const Image = (props: Props) => {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={props.src} alt={props.alt} width={props.width} height={props.height} />;
};

// next/image と同じく default export にする
// eslint-disable-next-line import/no-default-export
export default Image;
