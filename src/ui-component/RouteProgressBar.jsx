import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Loader from './Loader';

export default function RouteProgressBar() {
  const { pathname } = useLocation();
  const [show, setShow] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    setShow(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    timeoutRef.current = setTimeout(() => {
      setShow(false);
    }, 600);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [pathname]);

  if (!show) return null;
  return <Loader />;
}
