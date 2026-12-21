import { useParams } from 'react-router-dom';
import { useSesiArena } from '../../hooks/useSesiArena.js';
import KepalaArena from '../../components/arena/KepalaArena.jsx';
import PanelSoal from '../../components/arena/PanelSoal.jsx';
import PanelRealtime from '../../components/arena/PanelRealtime.jsx';
import PapanSawah from '../../components/arena/PapanSawah.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import { useArenaRealtime } from '../../hooks/useArenaRealtime.js';

export default function ArenaSawahPage() {
  const { kodeRoom } = useParams();
  const { data, memuat, error, ubahStatus } = useSesiArena(kodeRoom, true);
  const realtime = useArenaRealtime(data?.sesi.kodeRoom, data?.petak);

  if (memuat && !data) return <Memuat />;
  if (error) return <PesanError pesan={error} />;

  return (
    <>
      <KepalaArena sesi={data.sesi} onUbahStatus={ubahStatus} />
      <div className="arena-panggung dengan-papan">
        <PapanSawah
          petak={realtime.petak}
          hasilSawahTim={realtime.hasilSawahTim}
          timTerpilih={realtime.timTerpilih}
          timDiproses={realtime.timDiproses}
          onPilih={realtime.ubahPetak}
          disabled={!realtime.terhubung || data.sesi.status !== 'berlangsung'}
        />
        <PanelSoal
          soal={data.soal}
          sesiAktif={data.sesi.status === 'berlangsung' && realtime.terhubung}
          bolehNavigasi={!realtime.sawahMenunggu}
          soalDibukaId={realtime.soalDibukaId}
          onSoalTampil={realtime.tampilkanSoal}
          onBukaJawaban={realtime.bukaJawaban}
        />
      </div>
      <PanelRealtime
        {...realtime}
        perTim
        petak={realtime.petak}
        tampilkanKontrol
        onPilihTim={realtime.pilihTim}
      />
    </>
  );
}
