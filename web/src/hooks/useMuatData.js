import { useCallback, useEffect, useRef, useState } from 'react';

// Memanggil fungsi pengambil data saat komponen tampil (dan saat deps berubah).
// Kembalian: { data, setData, memuat, error, muatUlang }.
export function useMuatData(ambil, deps = []) {
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState('');
  const ambilRef = useRef(ambil);

  useEffect(() => {
    ambilRef.current = ambil;
  }, [ambil]);

  const muatUlang = useCallback(async () => {
    setMemuat(true);
    setError('');
    try {
      setData(await ambilRef.current());
    } catch (err) {
      setError(err.message);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatUlang();
  }, [muatUlang, ...deps]);

  return { data, setData, memuat, error, muatUlang };
}
