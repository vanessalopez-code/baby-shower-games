import AdminGameTypeHome from '../components/AdminGameTypeHome';
import { BabyFoodIcon } from '../components/Icons';

export default function AdminBabyFoodList() {
  return <AdminGameTypeHome gameType="baby-food" title="Baby Food" route="/admin/baby-food" noun="food" Icon={BabyFoodIcon} />;
}
