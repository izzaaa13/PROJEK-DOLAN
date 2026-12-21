import { useParams } from 'react-router-dom';
import { useSesiArena } from '../../hooks/useSesiArena.js';
import KepalaArena from '../../components/arena/KepalaArena.jsx';
import PanelSoal from '../../components/arena/PanelSoal.jsx';
import PanelRealtime from '../../components/arena/PanelRealtime.jsx';
import Memuat from '../../components/ui/Memuat.jsx';
import PesanError from '../../components/ui/PesanError.jsx';
import { useArenaRealtime } from '../../hooks/useArenaRealtime.js';

export default function ArenaSpeedPage() {
  const { kodeRoom } = useParams();
  const { data, memuat, error, ubahStatus } = useSesiArena(kodeRoom);
  const realtime = useArenaRealtime(data?.sesi.kodeRoom);

  if (memuat && !data) return <Memuat />;
  if (error) return <PesanError pesan={error} />;

  return (
    <>
      <KepalaArena sesi={data.sesi} onUbahStatus={ubahStatus} />
      <div className="arena-panggung">
        <PanelSoal
          soal={data.soal}
          sesiAktif={data.sesi.status === 'berlangsung' && realtime.terhubung}
          soalDibukaId={realtime.soalDibukaId}
          onSoalTampil={realtime.tampilkanSoal}
          onBukaJawaban={realtime.bukaJawaban}
        />
        <PanelRealtime {...realtime} />
      </div>
    </>
  );
}
