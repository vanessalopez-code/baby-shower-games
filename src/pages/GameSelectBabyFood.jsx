import GameSelectRedirect from '../components/GameSelectRedirect';
import { BabyFoodIcon } from '../components/Icons';

export default function GameSelectBabyFood() {
  return <GameSelectRedirect gameType="baby-food" title="Baby Food" route="/game/baby-food" Icon={BabyFoodIcon} />;
}
