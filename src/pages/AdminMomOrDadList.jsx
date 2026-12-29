import AdminGameTypeHome from '../components/AdminGameTypeHome';
import { MomOrDadIcon } from '../components/Icons';

export default function AdminMomOrDadList() {
  return <AdminGameTypeHome gameType="mom-or-dad" title="Mommy or Daddy?" route="/admin/mom-or-dad" noun="question" Icon={MomOrDadIcon} />;
}
