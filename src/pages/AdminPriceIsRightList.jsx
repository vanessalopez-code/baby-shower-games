import AdminGameTypeHome from '../components/AdminGameTypeHome';
import { PriceIsRightIcon } from '../components/Icons';

export default function AdminPriceIsRightList() {
  return <AdminGameTypeHome gameType="price-is-right" title="Price Is Right" route="/admin/price-is-right" noun="item" Icon={PriceIsRightIcon} legacyUntyped />;
}
