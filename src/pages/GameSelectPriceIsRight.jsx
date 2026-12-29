import GameSelectRedirect from '../components/GameSelectRedirect';
import { PriceIsRightIcon } from '../components/Icons';

export default function GameSelectPriceIsRight() {
  return <GameSelectRedirect gameType="price-is-right" title="Price Is Right" route="/game/price-is-right" Icon={PriceIsRightIcon} legacyUntyped />;
}
