import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export default function MapInvalidator() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // Invalidate size immediately
    map.invalidateSize();

    // Invalidate size via ResizeObserver on map container
    const container = map.getContainer();
    if (!container) return;

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });

    observer.observe(container);

    // Also on window resize / orientation change
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [map]);

  return null;
}
