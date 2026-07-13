import dynamic from 'next/dynamic';

const MediaConverter = dynamic(() =>
  import('@/components/media-converter').then((mod) => mod.MediaConverter)
);

export default function Page() {
  return <MediaConverter />;
}
