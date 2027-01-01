import AdminGameTypeHome from '../components/AdminGameTypeHome';
import { MomOrDadIcon } from '../components/Icons';

export default function AdminMomOrDadList() {
  return <AdminGameTypeHome gameType="mom-or-dad" title="Guess Which Parent" route="/admin/mom-or-dad" noun="question" Icon={MomOrDadIcon} />;
}
