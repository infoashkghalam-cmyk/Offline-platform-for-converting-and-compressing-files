import { ImageResponse } from 'next/og';
import { IconDesign } from './components/icon-design';

// Route segment config
export const runtime = 'edge';

// Image metadata
export const size = {
  width: 512,
  height: 512,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    <IconDesign />,
    {
      ...size,
    }
  );
}
